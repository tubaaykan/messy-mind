/* opening: a brain bursts into notes, the notes fall into drawers, an apple lands */
const L = (a, b, t) => a + (b - a) * t,
  C = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a))),
  E = (t) => t * t * (3 - 2 * t),
  N = 300,
  SPX = [110, 300, 490],
  SPC = ['#a92e26', '#1f6f78', '#4d6b24'],
  SPN = ['Today', 'This week', 'Later'];
const WB = '#fbf5e6',
  NTS = [
    ['süt al', 5, '#231a14'],
    ['dentist', 2, '#231a14'],
    ['call mom', 4, WB],
    ['yoga', 3, WB],
    ['ödev', 1, '#231a14'],
    ['portfolio', 6, WB],
    ['rent?', 0, '#231a14'],
    ['gift idea', 5, '#231a14'],
    ['CA slides', 4, WB],
    ['passport', 2, '#231a14'],
    ['dance', 3, WB],
    ['that song', 1, '#231a14'],
  ],
  LOBE = [
    [0.1, 0.55],
    [0.42, 0.45],
    [0.6, 0.02],
    [-0.2, 0.42],
    [0.26, -0.5],
    [-0.5, -0.24],
  ];
$('nts').innerHTML = NTS.map(
  (n) => `<div class="nt" style="--p:url(img/p${n[1]}.webp);--t:${n[2]}">${n[0]}</div>`,
).join('');
const BG = [
    [0, 227, 178, 60],
    [0.2, 227, 178, 60],
    [0.3, 31, 111, 120],
    [0.46, 31, 111, 120],
    [0.6, 169, 46, 38],
    [0.7, 169, 46, 38],
    [0.76, 107, 67, 39],
    [0.84, 214, 196, 150],
    [1, 239, 227, 200],
  ],
  CP = [
    [0.31, 0.45, 'Everything at once.'],
    [0.52, 0.68, 'One thing at a time.'],
    [0.915, 0.985, 'Oh.'],
  ];
let from = [];
function measure() {
  from = [...$('ttl').querySelectorAll('span')].map((e) => {
    const t = e.style.transform;
    e.style.transform = 'none';
    const r = ctr(e);
    e.style.transform = t;
    const s = $('st0').getBoundingClientRect();
    return [r[0] - s.left, r[1] - s.top];
  });
}
function intro() {
  const r = $('intro').getBoundingClientRect(),
    H = innerHeight,
    W = $('st0').clientWidth;
  document.body.classList.toggle('past-intro', r.bottom < H * 0.55);
  if (r.bottom < H * 0.55 && $('nav').firstChild.style.color)
    document.querySelectorAll('#nav button').forEach((b) => (b.style.color = ''));
  if (r.bottom < -50) return;
  const p = C(-r.top, 0, r.height - H);
  if (!from.length) measure();
  const bw = Math.min(W * 0.8, H * 0.62, 620),
    bh = (bw * 570) / 700,
    up = E(C(p, 0.7, 0.82)),
    sc = L(1, W > 900 ? 0.5 : 0.56, up),
    cx = W / 2,
    cy = L(H * 0.63, H * (W > 900 ? 0.45 : 0.43), up);
  [...$('ttl').querySelectorAll('span')].forEach((e, i) => {
    const o = [4, 1, 7, 2, 8, 0, 5, 3, 6][i],
      t = E(C(p, 0.05 + o * 0.012, 0.13 + o * 0.012)),
      [x, y] = from[i];
    e.style.transform = t
      ? `translate(${(cx - x) * t}px,${(cy - y) * t * t - 90 * Math.sin(t * 3.14)}px) rotate(${t * (i % 2 ? 300 : -260)}deg) scale(${1 - t * 0.8})`
      : '';
    e.style.opacity = t > 0.97 ? 0 : 1;
  });
  const ex = E(C(p, 0.2, 0.3)) * (1 - E(C(p, 0.5, 0.62))),
    a = C(p, 0.86, 0.925),
    hit = a >= 0.62,
    sq = hit ? Math.sin(((a - 0.62) / 0.38) * 3.14) : 0,
    wob = calm ? 0 : Math.sin(p * 170) * ex * 0.02;
  $('brn').style.width = bw + 'px';
  $('brn').style.height = bh + 'px';
  $('brn').style.transform =
    `translate(${cx - bw / 2}px,${cy - bh / 2 + sq * 12}px) scale(${sc * (1 + sq * 0.05)},${sc * (1 - sq * 0.09)}) rotate(${wob * 60}deg)`;
  [...$('brn').children].forEach(
    (e, i) =>
      (e.style.transform = ex
        ? `translate(${LOBE[i][0] * ex * bw * 0.34}px,${LOBE[i][1] * ex * bh * 0.38}px) rotate(${LOBE[i][0] * ex * 24}deg)`
        : ''),
  );
  const ns = W < 600 ? 0.8 : 1;
  [...$('nts').children].forEach((e, i) => {
    const o = E(C(p, 0.2 + i * 0.006, 0.31 + i * 0.006)),
      so = E(C(p, 0.48 + i * 0.009, 0.6 + i * 0.009)),
      dn = C(p, 0.74 + i * 0.007, 0.83 + i * 0.007),
      an = i * 2.4 + 0.6,
      rad = 0.24 + (0.2 * (i % 3)) / 2,
      X = cx + Math.cos(an) * W * Math.min(0.42, rad + 0.12),
      Y = H * 0.45 + Math.sin(an) * H * (rad - 0.02),
      col = i % 3,
      row = Math.floor(i / 3),
      tx = W * [0.2, 0.5, 0.8][col] + (W > 900 ? (1 - col) * W * 0.12 : 0),
      ty = H * (0.3 + row * 0.105),
      fl = calm ? 0 : Math.sin(p * 60 + i) * 7 * (1 - so),
      x = L(L(cx, X, o), tx, so),
      y = L(L(cy, Y, o), ty, so) + fl,
      q = dn * dn;
    e.style.transform = `translate(${L(x, cx + (col - 1) * 60, q)}px,${L(y, H - 70, q)}px) rotate(${L((i % 2 ? 1 : -1) * (6 + i * 2.2), i % 2 ? 2 : -2, so) + dn * 40}deg) scale(${ns * Math.max(0.01, o) * (1 - q * 0.35)})`;
    e.style.opacity = o && dn < 1 ? 1 : 0;
  });
  $('mini').style.transform = `translateY(${(1 - E(C(p, 0.68, 0.77))) * 112}%)`;
  const b = a < 0.62 ? (a / 0.62) ** 2 : 1 - Math.sin(((a - 0.62) / 0.38) * 3.14) * 0.12,
    ap = $('app');
  ap.style.opacity = a ? 1 : 0;
  ap.style.transform = `translate(${cx - 46}px,${L(-160, cy - (bh * sc) / 2 - 74, b)}px) rotate(${(1 - a) * -200 + 6}deg)`;
  let m = BG[0],
    z = BG[1];
  for (let i = 1; i < BG.length; i++)
    if (p >= BG[i - 1][0]) {
      m = BG[i - 1];
      z = BG[i];
    }
  const t = C(p, m[0], z[0]);
  $('st0').style.background = `rgb(${[1, 2, 3].map((i) => Math.round(L(m[i], z[i], t)))})`;
  const w = CP.find((x) => p > x[0] && p < x[1]),
    cp = $('cap');
  if (w) {
    cp.textContent = w[2];
    cp.style.color = p > 0.27 && p < 0.76 ? WB : '#231a14';
    const t = Math.min(C(p, w[0], w[0] + 0.02), 1 - C(p, w[1] - 0.02, w[1]));
    cp.style.opacity = t;
    cp.style.transform = `translateY(${(1 - t) * 26}px)`;
  } else cp.style.opacity = 0;
  $('hintd').style.opacity = $('tag').style.opacity = 1 - C(p, 0, 0.05);
  $('skip').style.visibility = p > 0.66 ? 'hidden' : '';
  document.querySelectorAll('#nav button').forEach((b) => (b.style.color = p > 0.25 && p < 0.8 ? WB : ''));
}

const NV = [
  ['mind', 'Record'],
  ['proj', 'Projects'],
  ['week', 'Week'],
  ['diary', 'Diary'],
  ['day', 'Daily'],
  ['wish', 'Wishes'],
];
$('nav').innerHTML =
  NV.map((n) => `<button data-a="tab" data-v="${n[0]}" data-dwell>${n[1]}</button>`).join('') +
  '<button data-a="paint">Paint</button>';
