let force = false;
const H = (i, h) => {
  const e = $(i);
  if (e._h === h && !force) return false;
  e._h = h;
  e.innerHTML = h;
  return true;
};
let tab = '',
  cur = key(),
  one = false,
  landed = null,
  dr = null,
  last = key(),
  assets = null,
  msel = key(),
  dsel = key(),
  book = false;
const op = { today: 1 };
const X = (id, l) =>
    `<button class="x" data-nd data-a="kill" data-v="${esc(id)}" aria-label="Remove ${esc(l)}">×</button>`,
  ld = (id) => (landed === id ? ' land' : '');
const tags = (t) =>
  [
    t.type === 'project' ? 'New project' : t.type ? 'Diary' : null,
    !t.type &&
      inL(t) &&
      (t.g2 === 'project' ? 'Project: ' + (t.pn || t.t) : t.dw && S[t.dw] ? S[t.dw].t : GN[t.g2]),
    t.date && nice(t.date),
    t.h != null && hm(t.h),
    t.dur && Math.round(t.dur * 60) + ' min',
  ]
    .filter(Boolean)
    .map((x) => `<span class="tag">${esc(x)}</span>`)
    .join('') + (t.pr >= 3 ? '<span class="tag hi">Important</span>' : '');
const card = (t) =>
  `<div class="task${t.done ? ' done' : ''}${t.pr >= 3 ? ' p3' : ''}${ld(t.id)}" data-d="t:${t.id}"><button class="tick" data-nd data-a="tick" data-v="${t.id}" aria-pressed="${!!t.done}" aria-label="${esc(t.t)} done"><i></i></button><button class="n" data-a="edit" data-v="${t.id}">${esc(t.t)}${t.date || t.dur ? `<small>${[t.date && (t.date === key() ? 'Today' : t.date < key() ? 'Left from ' + nice(t.date) : nice(t.date)), t.h != null && hm(t.h), t.dur && Math.round(t.dur * 60) + ' min', inC(t) && 'also in the calendar'].filter(Boolean).join(', ')}</small>` : ''}</button>${X(t.id, t.t)}</div>`;
