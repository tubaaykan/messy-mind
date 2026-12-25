/* colours the person can change */
const PALC = [
    '#a92e26',
    '#7a2c22',
    '#c98a2b',
    '#e3b23c',
    '#4d6b24',
    '#7fae3a',
    '#1f6f78',
    '#234f8a',
    '#5a3b6e',
    '#6b4327',
    '#efdcb2',
    '#2a1d14',
  ],
  hexOk = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : null),
  lum = (c) => {
    const n = parseInt(c.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  },
  PICK = (id, v) =>
    `<div class="pick" id="${id}" data-c="${v}">${[...new Set([...PALC])].map((c) => `<button type="button" class="sw" data-a="sw" data-v="${c}" style="--c:${c}" aria-label="Colour ${c}" aria-pressed="${c === v}"></button>`).join('')}<label class="sw cu" aria-label="Any colour" ${PALC.includes(v) ? '' : 'aria-pressed="true"'}><input type="color" value="${v}"></label></div>`;
const DC = { today: '#a92e26', week: '#1f6f78', later: '#e3b23c' },
  HND = { ring: 'ring', knob: 'knob', cup: 'cup' },
  dst = (g) => {
    const o = set().dst?.[g] || {},
      w = S[g];
    return {
      c:
        hexOk(o.c) ||
        DC[g] ||
        hexOk(w?.col) ||
        ['#4d6b24', '#234f8a', '#5a3b6e', '#7a2c22', '#1f6f78', '#6b4327'][w?.c || 0],
      h: HND[o.h] || 'ring',
    };
  },
  fst = (g) => {
    const d = dst(g);
    return `--c:${d.c};--cf:${lum(d.c) > 0.55 ? '#231a14' : '#fbf5e6'};--h:url(img/h_${d.h}.webp)`;
  };
$('mini').innerHTML = ['Today', 'This week', 'Later']
  .map(
    (n, i) =>
      `<div class="front" style="${fst(['today', 'week', 'later'][i])}"><span class="lab">${n}</span><i class="knob"></i></div>`,
  )
  .join('');
const GR = {
    mind: ['Record', '#efe3c8'],
    proj: ['Projects', '#cdb68a'],
    week: ['Week', '#dcc797'],
    diary: ['Diary', '#8a6a45'],
    day: ['Daily', '#e6d3a8'],
    wish: ['Wishes', '#17100b'],
  },
  FNT = {
    slab: ['Old print', '"Abril Fatface",Georgia,serif'],
    type: ['Typewriter', '"Courier Prime","Courier New",monospace'],
    hand: ['Handwriting', 'Caveat,"Segoe Print",cursive'],
  };
function dress() {
  const th = set().th || {};
  for (const g in GR) {
    const e = $('s-' + g),
      c = hexOk(th[g]);
    if (c) {
      const d = lum(c) < 0.5;
      e.style.setProperty('--g', c);
      e.style.setProperty('--ink', d ? '#f3e7cd' : '#231a14');
      e.style.setProperty('--mut', d ? '#d9c79f' : '#5a4936');
      e.style.color = d ? '#f3e7cd' : '#231a14';
    } else {
      for (const k of ['--g', '--ink', '--mut', 'color']) e.style.removeProperty(k);
    }
  }
  const R = document.documentElement.style;
  R.setProperty('--slab', FNT[set().hf]?.[1] || FNT.slab[1]);
  R.setProperty('--bf', FNT[set().bf]?.[1] || FNT.type[1]);
  $('cover').style.setProperty('--bk', hexOk(th.cover) || '#7a3a24');
}
