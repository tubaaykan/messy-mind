/* tasks */
const T = () => all('t').filter((t) => t.g !== 'new'),
  inC = (t) => !!t.date && (t.C == null || !!t.C),
  inL = (t) => t.L == null || !!t.L,
  grp = (t) =>
    t.pid && S[t.pid]
      ? t.pid
      : t.dw && S[t.dw]
        ? t.dw
        : t.date
          ? t.date <= key()
            ? 'today'
            : t.date <= add(key(), 6)
              ? 'week'
              : 'later'
          : t.g || 'week',
  len = (t) => t.dur || 0.5;
const GN = { today: 'Today', week: 'This week', later: 'Later' },
  nm = (g) => GN[g] || S[g]?.t || '',
  drawers = () => {
    const a = [...Object.keys(GN), ...all('w').map((w) => w.id)],
      o = (set().dord || []).filter((x) => a.includes(x));
    return [...o, ...a.filter((x) => !o.includes(x))];
  },
  cells = (g) => set().div?.[g] || [];
function moveTo(id, g, o, cp = null) {
  const t = S[id],
    n = { g, pid: null, dw: null, cp, L: 1 };
  if (S[g]?.k === 'p') {
    n.pid = g;
    n.g = 'week';
  } else if (S[g]?.k === 'w') {
    n.dw = g;
    n.g = 'week';
  } else if (g === 'today') {
    if (t.date !== key()) {
      n.C = t.date && inC(t) ? 1 : 0;
      n.date = key();
    }
  } else if (g === 'week') {
    if (t.date && (t.date <= key() || t.date > add(key(), 6))) {
      n.date = null;
      n.h = null;
    }
  } else if (!t.date || t.date <= add(key(), 6)) {
    n.date = null;
    n.h = null;
  }
  if (o != null) n.o = o;
  put(id, n);
}
function busyOn(k) {
  return [
    ...T()
      .filter((t) => inC(t) && t.date === k && t.h != null && !t.done)
      .map((t) => [t.h, t.h + len(t)]),
    ...G.filter((e) => e.date === k && e.h != null).map((e) => [e.h, e.h + e.dur]),
  ].sort((a, b) => a[0] - b[0]);
}
function slot(k, dur) {
  for (let i = 0; i < 7; i++, k = add(k, 1)) {
    let h = k === key() ? Math.max(9, Math.ceil(nowH() * 4) / 4) : 9;
    for (const [a, b] of busyOn(k)) {
      if (a - h >= dur) break;
      h = Math.max(h, b);
    }
    h = Math.ceil(h * 4) / 4;
    if (h + dur <= 22) return { date: k, h };
  }
  return {};
}
async function keep(id, to, cp = null) {
  const t = S[id];
  if (!t) return;
  if (t.type === 'project') {
    const e = all('p').find((p) => fold(p.t) === fold(t.t));
    delete S[id];
    touch(id);
    if (e) {
      if (t.date && !e.due) put(e.id, { due: t.date });
    } else {
      landed = mk('p', { t: t.t, due: t.date || null });
    }
    return;
  }
  if (t.type === 'water') {
    delete S[id];
    touch(id);
    return;
  }
  if (t.type === 'diary') {
    delete S[id];
    touch(id);
    setDay({ note: [day().note, t.t].filter(Boolean).join('\n\n') });
    return;
  }
  let g = to || (t.dw && S[t.dw] ? t.dw : t.g2 || 'week');
  if (g === 'project') {
    const n = (t.pn || t.t).trim(),
      p = all('p').find((p) => fold(p.t) === fold(n));
    g = p ? p.id : mk('p', { t: n });
  }
  const C = t.C == null ? 0 : t.C,
    L = to ? 1 : t.L == null ? 1 : t.L,
    date = t.date,
    h = t.h;
  if (to || !date) moveTo(id, g, null, cp || t.cp || null);
  else
    put(id, {
      g: GN[g] ? g : 'week',
      pid: S[g]?.k === 'p' ? g : null,
      dw: S[g]?.k === 'w' ? g : null,
      cp: cp || t.cp || null,
    });
  const n = { C, L, raw: null };
  if (C || h != null) n.date = S[id].date || date || key();
  if (h != null) n.h = h;
  put(id, n);
  if (C && S[id].h == null && S[id].dur) {
    await range(S[id].date);
    put(id, slot(S[id].date > key() ? S[id].date : key(), S[id].dur));
  }
  if (L) {
    op[grp({ id, ...S[id] })] = 1;
  }
  landed = id;
  gsync(id);
}
