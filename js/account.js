/* accounts: the browser stays the first home, the account is the copy that follows you around */
const canJoin = () => !!(CLOUD.url && CLOUD.key) && !window.claude?.use,
  forget = (k) => {
    try {
      localStorage.removeItem(k);
    } catch {}
  };
let me = null,
  unsent = new Set(),
  sending = null,
  pulling = null,
  later = 0,
  doorOpen = false;
const SAY = {
  invalid_credentials: 'That name and password don’t match.',
  user_already_exists: 'That name is taken. If it’s yours, log in instead.',
  bad_name: 'Use 3 to 24 letters, numbers, dots or dashes. No spaces, no ğ, ş or ı.',
  bad_code: 'That name and code don’t match.',
  weak_password: 'Pick a longer password, at least 8 characters.',
  over_request_rate_limit: 'Too many tries. Wait a minute.',
  same_password: 'That’s the password you already have.',
  signup_disabled: 'New accounts are closed right now.',
  offline: 'No connection. Your things are safe in this browser.',
};
const say2 = (e) => SAY[e?.code] || 'That didn’t work. Try again in a moment.';

async function ask2(path, { method = 'GET', body, token, prefer } = {}) {
  let r;
  try {
    r = await fetch(CLOUD.url.replace(/\/$/, '') + path, {
      method,
      headers: {
        apikey: CLOUD.key,
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(prefer ? { Prefer: prefer } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout?.(20000),
    });
  } catch {
    throw { code: 'offline' };
  }
  const t = await r.text();
  let j = null;
  try {
    j = t ? JSON.parse(t) : null;
  } catch {}
  if (!r.ok) throw { code: j?.error_code || j?.code || j?.error || 'http', status: r.status };
  return j;
}
const remember = (j) => {
  me = {
    id: j.user.id,
    name: (j.user.email || '').split('@')[0],
    access: j.access_token,
    refresh: j.refresh_token,
    until: Date.now() + (j.expires_in || 3600) * 1000,
  };
  ls('messy-me', me);
};
/* a fresh ticket; two open tabs must not both spend the same refresh token */
async function ticket() {
  if (!me) throw { code: 'out' };
  if (me.until - Date.now() > 60000) return me.access;
  const renew = async () => {
    const kept = ls('messy-me');
    if (kept?.id === me?.id && kept.until - Date.now() > 60000) return (me = kept).access;
    try {
      remember(
        await ask2('/auth/v1/token?grant_type=refresh_token', {
          method: 'POST',
          body: { refresh_token: kept?.refresh || me.refresh },
        }),
      );
      return me.access;
    } catch (e) {
      if (e.status >= 400 && e.status < 500 && e.status !== 429) {
        me = null;
        forget('messy-me');
        accUI();
        toast('Log in again to keep your devices in step. Nothing is lost.');
      }
      throw e;
    }
  };
  return navigator.locks ? navigator.locks.request('messy-ticket', renew) : renew();
}

/* sending: only what changed, and it stays on the list until it has arrived */
function queue(id) {
  if (!me) return;
  unsent.add(id);
  ls('messy-unsent', [...unsent]);
  clearTimeout(later);
  later = setTimeout(() => send().catch(() => {}), 900);
}
function send() {
  return (sending ||= (async () => {
    await null; // finishing before the assignment above would block every later send
    try {
      while (me && unsent.size) {
        const ids = [...unsent].slice(0, 100),
          was = ids.map((id) => JSON.stringify(S[id] ?? null)),
          token = await ticket();
        await ask2('/rest/v1/things?on_conflict=user_id,id', {
          method: 'POST',
          token,
          prefer: 'resolution=merge-duplicates,return=minimal',
          body: ids.map((id) => ({ user_id: me.id, id, data: S[id] ?? null, gone: !S[id] })),
        });
        ids.forEach((id, i) => JSON.stringify(S[id] ?? null) === was[i] && unsent.delete(id));
        ls('messy-unsent', [...unsent]);
      }
    } catch (e) {
      clearTimeout(later);
      if (me) later = setTimeout(() => send().catch(() => {}), 20000);
      throw e;
    } finally {
      sending = null;
      accUI();
    }
  })());
}
/* fetching: everything newer than last time, a little overlap so nothing slips between */
async function rows(since) {
  const out = [];
  for (let i = 0; i < 200; i++) {
    const token = await ticket(),
      last = out.at(-1)?.at || since,
      r = await ask2(
        `/rest/v1/things?select=id,data,gone,at&order=at.asc&limit=500${last ? '&at=gt.' + encodeURIComponent(last) : ''}`,
        { token },
      );
    out.push(...r);
    if (r.length < 500) break;
  }
  return out;
}
const same2 = (a, b) => {
  const o = (v) =>
    Array.isArray(v)
      ? v.map(o)
      : v && typeof v === 'object'
        ? Object.keys(v)
            .sort()
            .map((k) => [k, o(v[k])])
        : v;
  return JSON.stringify(o(a)) === JSON.stringify(o(b));
};
const fine = (r) => /^(set|d-\d{4}-\d\d-\d\d|[tpwhv]-[a-z0-9]{4,40})$/.test(r.id),
  busy2 = () => dr || rz || typing() || $('dlg').open;
function pull() {
  if (!me) return Promise.resolve();
  return (pulling ||= (async () => {
    await null;
    try {
      const since = ls('messy-since'),
        r = await rows(since && new Date(new Date(since) - 15000).toISOString());
      let n = 0;
      for (const x of r) {
        if (!fine(x) || unsent.has(x.id)) continue;
        const v = x.gone || !x.data ? undefined : wash(x.data, '');
        if (same2(v, S[x.id])) continue;
        if (v) S[x.id] = v;
        else delete S[x.id];
        n++;
      }
      if (r.length) ls('messy-since', r.at(-1).at);
      if (n) {
        ls('messy', S);
        if (!busy2()) draw();
      }
    } finally {
      pulling = null;
    }
  })());
}
const step2 = () =>
  me &&
  send()
    .then(pull, () => {})
    .catch(() => {});

/* first login on a browser that already holds things: nobody's notes get lost */
const both = (a, b) => {
  const o = { ...b, ...a };
  if (a.note && b.note && a.note !== b.note)
    o.note = b.note.includes(a.note)
      ? b.note
      : a.note.includes(b.note)
        ? a.note
        : b.note.trimEnd() + '\n\n' + a.note;
  o.done = { ...b.done, ...a.done };
  const m = [...(b.moods || []), ...(a.moods || [])],
    s = [...(b.st || []), ...(a.st || [])],
    one1 = (l) => [...new Map(l.map((x) => [JSON.stringify(x), x])).values()];
  if (m.length) o.moods = one1(m);
  if (s.length) o.st = one1(s);
  for (const k of ['coffee', 'sport', 'sleepH']) if (a[k] || b[k]) o[k] = Math.max(a[k] || 0, b[k] || 0);
  return o;
};
async function moveIn(j) {
  remember(j);
  const owner = ls('messy-owner'),
    same = owner === me.id;
  if (owner && !same) {
    S = {};
    unsent.clear();
  }
  if (!same) {
    const mine = { ...S },
      r = await rows();
    for (const x of r) {
      if (!fine(x) || x.gone || !x.data) continue;
      const v = wash(x.data, '');
      S[x.id] = mine[x.id] && x.id.startsWith('d-') ? both(mine[x.id], v) : v;
      if (!x.id.startsWith('d-') || !mine[x.id]) delete mine[x.id];
    }
    Object.keys(mine).forEach((id) => unsent.add(id));
    ls('messy', S);
    ls('messy-owner', me.id);
    ls('messy-unsent', [...unsent]);
    if (r.length) ls('messy-since', r.at(-1).at);
    else forget('messy-since');
  }
  force = true;
  draw();
  force = false;
  accUI();
  await step2();
}
function moveOut() {
  me = null;
  unsent.clear();
  clearTimeout(later);
  ['messy-me', 'messy-owner', 'messy-unsent', 'messy-since', 'messy'].forEach(forget);
  S = {};
  pOpen = null;
  force = true;
  draw();
  force = false;
  accUI();
}

const accUI = () => {
  for (const i of ['acc', 'acc2']) {
    $(i).hidden = !canJoin() || !(me || doorOpen);
    $(i).textContent = me ? (unsent.size ? 'saving…' : 'your account') : 'log in';
  }
  if ($('where') && local && canJoin() && (me || doorOpen))
    $('where').textContent = me
      ? 'Saved to your account, ' + me.name + '.'
      : 'Saved in this browser only. Log in to have it on every device.';
};
const FIELD = (i, l, a) =>
  `<label for="${i}">${l}<input id="${i}" ${a} required autocapitalize="off" spellcheck="false"></label>`;
/* a sheet that stays open until the server says yes */
function asking(title, body, label, work, after) {
  let going = false;
  const ok = async () => {
    if (going) return;
    going = true;
    const b = $('dlg').querySelector('.go'),
      e = $('dlg').querySelector('.err');
    e.textContent = '';
    b.textContent = 'one moment…';
    try {
      const done = await work();
      document.body.append($('toast'));
      $('dlg').close();
      after?.(done);
    } catch (x) {
      if (e.isConnected) {
        e.textContent = say2(x);
        b.textContent = label;
      }
    }
    going = false;
  };
  ok.stay = true;
  sheet(title, body + '<p class="err" role="alert"></p>', ok, null, label);
}
/* people have a name here, not an email address; the server wants the shape of one */
const door = (body) => ask2('/functions/v1/door', { method: 'POST', body }),
  nameOf = () => $('m1').value.trim().toLowerCase(),
  goIn = async (name, password) =>
    moveIn(
      await ask2('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: { email: name + '@messy-mind.invalid', password },
      }),
    ),
  NAME = () => FIELD('m1', 'Name', 'autocomplete="username" minlength="3" maxlength="24"'),
  PASS = (l, fresh) =>
    FIELD(
      'm2',
      l,
      `type="password" minlength="8" maxlength="72" autocomplete="${fresh ? 'new' : 'current'}-password"`,
    );
/* shown once: the only way back in without the password */
function keepCode(code, title) {
  sheet(
    title,
    `<p>If you ever forget your password, this code lets you choose a new one. We can’t show it again.</p><p id="code" style="font-weight:700;user-select:all;text-align:center">${esc(code)}</p><button type="button" class="tape gr" data-a="codefile">save it as a file</button><p class="mut">A photo or a note works too.</p>`,
    () => {},
    null,
    'I kept it',
  );
}
function comeIn(fresh) {
  asking(
    fresh ? 'New here' : 'Come in',
    `<p class="mut">${fresh ? 'Pick a name and a password. No email needed. What you’ve already written comes along.' : 'Your things, on every device.'}</p>` +
      NAME() +
      PASS('Password', fresh) +
      (fresh ? '<p class="mut">At least 8 characters.</p>' : '') +
      `<div class="row"><button type="button" class="txt" data-a="${fresh ? 'login' : 'join'}">${fresh ? 'I have an account' : 'make an account'}</button>${fresh ? '' : '<button type="button" class="txt" data-a="lost">forgot it?</button>'}</div>`,
    fresh ? 'make my account' : 'log in',
    async () => {
      const name = nameOf(),
        password = $('m2').value,
        made = fresh ? await door({ do: 'join', name, password }) : null;
      try {
        await goIn(name, password);
      } catch (e) {
        if (!made) throw e; // the account exists; the code must still be shown
      }
      return made?.code;
    },
    (code) => (code ? keepCode(code, me ? 'Welcome in' : 'Your account is ready') : toast('Welcome back')),
  );
}
Object.assign((window.ACC = {}), {
  account: () =>
    me
      ? sheet(
          'Your account',
          `<p>${esc(me.name)}</p><p class="mut">${unsent.size ? unsent.size + ' things are still on their way.' : 'Everything is saved to your account.'}</p><button type="button" class="tape" data-a="logout">log out</button><button type="button" class="txt" data-a="newpass">change password</button><button type="button" class="txt" data-a="leave">delete my account</button>`,
          () => {},
          null,
          'done',
        )
      : comeIn(false),
  login: () => comeIn(false),
  join: () => comeIn(true),
  logout: async () => {
    try {
      await send();
    } catch {}
    if (unsent.size)
      return sheet(
        'Not everything is saved',
        `<p>${unsent.size} things haven’t reached your account yet. Logging out now loses them.</p>`,
        ACC.goodbye,
        null,
        'log out anyway',
      );
    ACC.goodbye();
  },
  goodbye: () => {
    const t = me?.access;
    if ($('dlg').open) $('dlg').close();
    moveOut();
    if (t) ask2('/auth/v1/logout?scope=local', { method: 'POST', token: t }).catch(() => {});
    toast('Logged out. This browser is empty again.');
  },
  lost: () =>
    asking(
      'New password',
      '<p class="mut">Use the code you got when you made your account.</p>' +
        NAME() +
        FIELD('m3', 'Your code', 'autocomplete="off" maxlength="24" placeholder="xxxx-xxxx-xxxx-xxxx"') +
        PASS('New password', true),
      'change it',
      async () => {
        const name = nameOf(),
          password = $('m2').value,
          { code } = await door({ do: 'reset', name, password, code: $('m3').value });
        try {
          await goIn(name, password);
        } catch {}
        return code;
      },
      (code) => keepCode(code, 'Password changed. Here’s a new code'),
    ),
  codefile: () =>
    save('messy-mind-code.txt', 'Messy Mind recovery code: ' + $('code').textContent + '\n', 'text/plain'),
  newpass: () =>
    asking(
      'New password',
      FIELD('m2', 'New password', 'type="password" minlength="8" maxlength="72" autocomplete="new-password"'),
      'change it',
      async () =>
        ask2('/auth/v1/user', { method: 'PUT', token: await ticket(), body: { password: $('m2').value } }),
      () => toast('Password changed'),
    ),
  leave: () =>
    asking(
      'Delete your account?',
      '<p>Your login and everything in it, on every device. This can’t be undone. Save a copy first if you want to keep it.</p><button type="button" class="tape" data-a="copy">save a copy</button>',
      'delete it all',
      async () => ask2('/rest/v1/rpc/delete_me', { method: 'POST', token: await ticket(), body: {} }),
      () => {
        moveOut();
        toast('Your account is gone');
      },
    ),
});

function openAccount() {
  if (!canJoin()) return;
  me = ls('messy-me');
  unsent = new Set(ls('messy-unsent') || []);
  accUI();
  /* the login only shows once the door answers */
  const knock = () =>
    doorOpen ||
    ask2('/functions/v1/door')
      .then((s) => {
        doorOpen = !!s?.open;
        accUI();
      })
      .catch(() => {});
  knock();
  addEventListener('online', knock);
  step2();
  setInterval(() => !document.hidden && step2(), 45000);
  addEventListener('online', step2);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) send().catch(() => {});
    else step2();
  });
}
/* the same browser with two tabs open */
addEventListener('storage', (e) => {
  if (!local) return;
  if (e.key === 'messy') {
    S = ls('messy') || {};
    if (!busy2()) draw();
  }
  if (e.key === 'messy-me') {
    me = ls('messy-me');
    accUI();
  }
  if (e.key === 'messy-unsent') unsent = new Set(ls('messy-unsent') || []);
});
