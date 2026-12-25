/* your data: a copy to keep, a calendar file, a clean start */
let saver = null;
const save = async (name, text, type) => {
    if (saver)
      try {
        await saver.save({ filename: name, data: new Blob([text], { type }) });
        return true;
      } catch {
        return false;
      }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return true;
  },
  canSave = () => !!saver || !window.claude?.use;
const ICS = (s) =>
    String(s)
      .replace(/[\\;,]/g, '\\$&')
      .replace(/\n/g, '\\n'),
  z2 = (k) => k.replace(/-/g, ''),
  t2 = (k, h) =>
    h >= 24
      ? z2(add(k, 1)) + 'T' + hm(h - 24).replace(':', '') + '00'
      : z2(k) + 'T' + hm(h).replace(':', '') + '00';
const calendarFile = () => {
  const now = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Messy Mind//EN',
      ...T()
        .filter((t) => inC(t) && !t.done)
        .flatMap((t) => [
          'BEGIN:VEVENT',
          'UID:' + t.id + '@messy-mind',
          'DTSTAMP:' + now,
          ...(t.h == null
            ? ['DTSTART;VALUE=DATE:' + z2(t.date), 'DTEND;VALUE=DATE:' + z2(add(t.date, 1))]
            : ['DTSTART:' + t2(t.date, t.h), 'DTEND:' + t2(t.date, t.h + len(t))]),
          'SUMMARY:' + ICS(t.t),
          'END:VEVENT',
        ]),
      'END:VCALENDAR',
    ].join('\r\n') + '\r\n'
  );
};
/* a copy can come from anywhere, so only known shapes and harmless characters get in */
const FREE = new Set(['t', 's', 'note', 'rawnote', 'raw', 'pn', 'u']),
  wash = (v, k, d = 0) => {
    if (d > 8) return null;
    if (typeof v === 'string')
      return FREE.has(k) ? v.slice(0, 40000) : v.length < 8e5 && /^[\w:.,#@\-/+=; ]*$/.test(v) ? v : null;
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    if (typeof v === 'boolean' || v === null) return v;
    if (Array.isArray(v))
      return v
        .slice(0, 2000)
        .map((x) => wash(x, k, d + 1))
        .filter((x) => x != null);
    if (typeof v === 'object') {
      const o = {};
      for (const [a, b] of Object.entries(v))
        if (/^[\w-]{1,60}$/.test(a) && !['__proto__', 'constructor', 'prototype'].includes(a))
          o[a] = wash(b, a, d + 1);
      return o;
    }
    return null;
  };
function readCopy(text) {
  const j = JSON.parse(text);
  if (j?.app !== 'messy-mind' || typeof j.data !== 'object' || !j.data) throw 0;
  const out = {};
  for (const [id, v] of Object.entries(j.data)) {
    if (!/^(set|d-\d{4}-\d\d-\d\d|[tpwhv]-[a-z0-9]{4,40})$/.test(id) || !v || typeof v !== 'object') continue;
    const o = wash(v, '');
    if (typeof o.t !== 'string' && /^[tpwhv]-/.test(id)) continue;
    delete o.gid;
    delete o.gs;
    delete o.tried;
    out[id] = o;
  }
  if (!Object.keys(out).length) throw 0;
  return out;
}
async function openCopy(f) {
  if (!f) return;
  try {
    const n = readCopy(await f.text()),
      c = Object.keys(n).length,
      old = { ...S };
    $('dlg').close();
    for (const id in n)
      if (id === 'set') setSet({ ...n.set, gcal: set().gcal || false, trash: set().trash || [] });
      else {
        S[id] = n[id];
        touch(id);
      }
    force = true;
    draw();
    force = false;
    toast(c + ' things brought back', () => {
      for (const id in n) {
        if (old[id]) S[id] = old[id];
        else delete S[id];
        touch(id);
      }
      force = true;
      draw();
      force = false;
    });
  } catch {
    toast('That isn’t a Messy Mind copy.');
  }
}
const wipe = () => {
  const old = { ...S };
  for (const id of Object.keys(S)) {
    delete S[id];
    touch(id);
  }
  pOpen = null;
  force = true;
  draw();
  force = false;
  toast('Everything is gone', () => {
    for (const id in old) {
      S[id] = old[id];
      touch(id);
    }
    force = true;
    draw();
    force = false;
  });
};
