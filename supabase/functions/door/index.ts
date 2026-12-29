// The door: makes an account from a name and a password, and swaps a recovery code for a new password.
// No email address is asked for or kept. Deploy with JWT checking off: people knock before they have one.
const env = (k: string) => Deno.env.get(k) ?? '';
const URL_ = env('SUPABASE_URL');
const KEY = env('SUPABASE_SERVICE_ROLE_KEY') || (JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}').default ?? '');
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const say = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const no = (status: number, error_code: string) => say(status, { error_code });

const call = (path: string, method: string, body?: unknown, extra = {}) =>
  fetch(URL_ + path, {
    method,
    headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', ...extra },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const hex = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
const mayKnock = async (who: string, most: number) => {
  const r = await call('/rest/v1/rpc/may_knock', 'POST', { who_: await hex(who + KEY), most });
  if (!r.ok) throw new Error('knock ' + r.status);
  return (await r.json()) === true;
};
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789x';
const newCode = () =>
  [...crypto.getRandomValues(new Uint8Array(16))].map((b, i) => (i && i % 4 === 0 ? '-' : '') + ABC[b & 31]).join('');
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  if (req.method === 'GET') return say(200, { open: !!KEY });
  if (req.method !== 'POST') return no(405, 'http');
  try {
    const text = await req.text();
    if (text.length > 2000) return no(413, 'http');
    let j;
    try {
      j = JSON.parse(text);
    } catch {
      return no(400, 'http');
    }
    const name = String(j?.name ?? '').trim().toLowerCase(),
      password = String(j?.password ?? '');
    if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(name)) return no(400, 'bad_name');
    if (password.length < 8 || new TextEncoder().encode(password).length > 72) return no(400, 'weak_password');
    const ip = req.headers.get('cf-connecting-ip') || (req.headers.get('x-forwarded-for') ?? '?').split(',')[0].trim();

    if (j.do === 'join') {
      if (!(await mayKnock('join ' + ip, 20)) || !(await mayKnock('join all', 300))) return no(429, 'over_request_rate_limit');
      const made = await call('/auth/v1/admin/users', 'POST', {
        email: name + '@messy-mind.invalid',
        password,
        email_confirm: true,
      });
      const user = await made.json();
      if (!made.ok) {
        const c = user.error_code ?? user.code;
        return no(422, c === 'email_exists' || c === 'user_already_exists' ? 'user_already_exists' : c === 'weak_password' ? c : 'http');
      }
      const code = newCode();
      const kept = await call('/rest/v1/names', 'POST', { name, user_id: user.id, code_hash: await hex(plain(code)) });
      if (!kept.ok) {
        await call('/auth/v1/admin/users/' + user.id, 'DELETE');
        return no(500, 'http');
      }
      return say(200, { code });
    }

    if (j.do === 'reset') {
      if (!(await mayKnock('reset ' + ip, 20)) || !(await mayKnock('reset name ' + name, 8))) return no(429, 'over_request_rate_limit');
      const [row] = await (await call('/rest/v1/names?select=user_id,code_hash&name=eq.' + encodeURIComponent(name), 'GET')).json();
      if (!row || row.code_hash !== (await hex(plain(String(j.code ?? ''))))) return no(400, 'bad_code');
      const done = await call('/auth/v1/admin/users/' + row.user_id, 'PUT', { password });
      if (!done.ok) return no(422, (await done.json()).error_code === 'weak_password' ? 'weak_password' : 'http');
      // a code works once
      const code = newCode();
      const kept = await call('/rest/v1/names?name=eq.' + encodeURIComponent(name), 'PATCH', { code_hash: await hex(plain(code)) });
      return say(200, { code: kept.ok ? code : String(j.code) });
    }
    return no(400, 'http');
  } catch (e) {
    console.error(String(e));
    return no(500, 'http');
  }
});
