const $ = (i) => document.getElementById(i),
  esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
  uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const key = (d = new Date()) =>
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0'),
  D = (k) => {
    const [a, b, c] = k.split('-').map(Number);
    return new Date(a, b - 1, c, 12);
  },
  add = (k, n) => {
    const d = D(k);
    d.setDate(d.getDate() + n);
    return key(d);
  },
  mon = (k) => add(k, -((D(k).getDay() + 6) % 7));
const nice = (k, o = { weekday: 'short', day: 'numeric', month: 'short' }) =>
    D(k).toLocaleDateString('en-GB', o),
  hm = (h) => {
    const m = Math.round(h * 60);
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  },
  un = (t) => {
    if (!t) return null;
    const [a, b] = t.split(':').map(Number);
    return a + b / 60;
  },
  eur = (n) =>
    '€' + n.toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const nowH = () => {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  },
  okDate = (s) => (/^\d{4}-\d\d-\d\d$/.test(s || '') && !isNaN(D(s)) ? s : null);

/* store: one private document per thing */
let S = {},
  ready = false,
  cloud = null,
  local = false;
const dirty = new Set(),
  busy = new Set(),
  tm = {};
const ls = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem(k));
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return null;
  }
};
let full = 0;
function touch(id) {
  if (local) {
    queue(id);
    if (!ls('messy', S) && Date.now() - full > 8000) {
      full = Date.now();
      setTimeout(
        () => toast('This browser has no room left to save. Take out some photos, or save a copy.'),
        50,
      );
    }
    return;
  }
  dirty.add(id);
  clearTimeout(tm[id]);
  tm[id] = setTimeout(() => push(id), 300);
}
async function push(id) {
  if (!cloud || busy.has(id)) return;
  busy.add(id);
  dirty.delete(id);
  const ref = cloud.db.doc(cloud.base + '/' + id);
  try {
    S[id] ? await ref.set(JSON.parse(JSON.stringify(S[id]))) : await ref.delete();
  } catch (e) {
    busy.delete(id);
    if (/denied|forbidden|permission|not_granted|read_only/i.test(e?.code || '')) {
      local = true;
      cloud = null;
      ls('messy', S);
      draw();
      return toast('You’re a guest here, so this is saved in your browser.');
    }
    dirty.add(id);
    toast('Not saved yet. Trying again.');
    setTimeout(() => push(id), 5000);
    return;
  }
  busy.delete(id);
  if (dirty.has(id)) push(id);
}
const put = (id, o) => {
    S[id] = { ...S[id], ...o };
    touch(id);
    return id;
  },
  all = (k) =>
    Object.entries(S)
      .filter((e) => e[1].k === k)
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => (a.o || 0) - (b.o || 0)),
  mk = (k, o) => put(k + '-' + uid(), { k, o: Date.now(), ...o });
const set = () => S.set || {},
  setSet = (o) => put('set', { k: 'set', ...o }),
  day = (k = key()) => S['d-' + k] || {},
  setDay = (o, k = key()) => put('d-' + k, { k: 'd', ...o });
function kill(id, msg = 'Let go') {
  const old = S[id];
  if (!old) return;
  delete S[id];
  touch(id);
  if (old.gid) ((born[old.gid] = Date.now()), setSet({ trash: [...(set().trash || []), old.gid] }));
  draw();
  toast(msg, () => {
    S[id] = old;
    touch(id);
    if (old.gid) setSet({ trash: (set().trash || []).filter((x) => x !== old.gid) });
    draw();
  });
  if (old.gid) setTimeout(empty, 7000);
}
let tt;
function toast(m, undo) {
  const t = $('toast');
  ($('dlg').open ? $('dlg') : document.body).append(t);
  t.innerHTML = '<span>' + esc(m) + '</span>' + (undo ? '<button>Undo</button>' : '');
  t.hidden = false;
  if (undo)
    t.lastChild.onclick = () => {
      t.hidden = true;
      undo();
    };
  clearTimeout(tt);
  tt = setTimeout(() => (t.hidden = true), undo ? 6000 : 3500);
}

/* speaking languages, and capitals that respect them */
const LANGS = {
  tr: ['Türkçe', 'tr-TR', 'Sevgili günlük,'],
  en: ['English', 'en-US', 'Dear Diary,'],
  de: ['Deutsch', 'de-DE', 'Liebes Tagebuch,'],
  es: ['Español', 'es-ES', 'Querido diario:'],
  fr: ['Français', 'fr-FR', 'Cher journal,'],
  it: ['Italiano', 'it-IT', 'Caro diario,'],
  pt: ['Português', 'pt-PT', 'Querido diário,'],
  nl: ['Nederlands', 'nl-NL', 'Lief dagboek,'],
};
const lang = () => {
    const l = set().lang || (navigator.language || 'en').slice(0, 2);
    return LANGS[l] ? l : 'en';
  },
  turkish = (s) =>
    /[ğşıİ]/.test(s) ||
    (lang() === 'tr' &&
      !/^(i|i['’]\w+|in|it|is|invite|install|idea|import|interview|inbox|insurance|ironing)\b/i.test(s)),
  up1 = (s) => (s ? s[0].toLocaleUpperCase(turkish(s) ? 'tr' : 'en') + s.slice(1) : s);
