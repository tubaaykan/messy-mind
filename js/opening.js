/* opening: a brain bursts into notes, the notes fall into drawers, an apple lands */
const L = (a, b, t) => a + (b - a) * t,
  C = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a))),
  E = (t) => t * t * (3 - 2 * t);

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
    [0.932, 0.992, 'Oh.'],
  ];
let from = [],
  LAY = null;
/* every scene gets its own space: words on top, the brain below them, the drawers at the bottom */
function measure() {
  const H = innerHeight,
    W = $('st0').clientWidth,
    top = $('st0').getBoundingClientRect().top,
    low = (e) => e.offsetTop + e.offsetHeight;
  $('ttl').style.top = Math.max(54, H * 0.13) + 'px';
  $('tag').style.top = low($('ttl')) + Math.min(18, H * 0.02) + 'px';
  $('hintd').style.top = low($('tag')) + 4 + 'px';
  const cp = $('cap'),
    now = cp.textContent;
  cp.style.top = Math.max(54, H * 0.1) + 'px';
  const capB = Math.max(...CP.map((c) => ((cp.textContent = c[2]), low(cp))));
  cp.textContent = now;
  const words = low($('hintd')),
    D = H - $('mini').offsetHeight,
    foot = H < 560 ? 12 : W < 700 ? 84 : 20,
    b0 = Math.max(60, Math.min(620, W * 0.84, (H - words - 18 - foot) / RB)),
    bE = Math.min(b0, W / 1.44, (H - capB - foot - 12) / (RB * 1.44)),
    ap = Math.max(40, Math.min(92, (D - capB) * 0.26)),
    room = D - 14 - (capB + ap * 1.04 + 8),
    bF = Math.max(46, Math.min(b0 * 0.62, room / RB)),
    cols = W > 700 ? 6 : W > 520 ? 4 : 3,
    c2 = W > 700 ? 4 : 3,
    rows = 12 / cols,
    yF = capB + ap * 1.04 + 8 + room / 2,
    g0 = yF + (bF * RB) / 2 + 10,
    gap = Math.min(66, (H - foot + 6 - g0) / rows),
    r2 = 12 / c2,
    gap2 = (H - foot + 6 - capB - 26) / r2;
  LAY = {
    H,
    W,
    D,
    capB,
    b0,
    bE,
    bF,
    ap,
    yF,
    y0: (words + 18 + H - foot) / 2,
    yE: (capB + 12 + H - foot) / 2,
    cols,
    c2,
    g0,
    gap,
    gap2,
    nF: Math.min(1, Math.min(W, 1100) / cols / 150, gap / 60),
    nE: Math.min(1, W / c2 / 170, gap2 / 78),
  };
  $('brn').style.width = b0 + 'px';
  $('brn').style.height = b0 * RB + 'px';
  $('app').style.width = ap + 'px';
  from = [...$('ttl').querySelectorAll('span')].map((e) => {
    const t = e.style.transform;
    e.style.transform = 'none';
    const r = ctr(e);
    e.style.transform = t;
    return [r[0] - $('st0').getBoundingClientRect().left, r[1] - top];
  });
}
const RB = 1140 / 1400;
function intro() {
  const r = $('intro').getBoundingClientRect(),
    H = innerHeight,
    W = $('st0').clientWidth;
  document.body.classList.toggle('past-intro', r.bottom < H * 0.55);
  if (r.bottom < H * 0.55 && $('nav').firstChild.style.color)
    document.querySelectorAll('#nav button').forEach((b) => (b.style.color = ''));
  if (r.bottom < -50) return;
  const p = C(-r.top, 0, r.height - H);
  if (!LAY || LAY.W !== W || Math.abs(LAY.H - H) > 1) measure();
  const go = E(C(p, 0.14, 0.27)),
    up = E(C(p, 0.47, 0.6)),
    size = L(L(LAY.b0, LAY.bE, go), LAY.bF, up),
    sc = size / LAY.b0,
    bw = LAY.b0,
    bh = bw * RB,
    cx = W / 2,
    cy = L(L(LAY.y0, LAY.yE, go), LAY.yF, up);
  [...$('ttl').querySelectorAll('span')].forEach((e, i) => {
    const o = [4, 1, 7, 2, 8, 0, 5, 3, 6][i],
      t = E(C(p, 0.05 + o * 0.012, 0.13 + o * 0.012)),
      [x, y] = from[i];
    e.style.transform = t
      ? `translate(${(cx - x) * t}px,${(cy - y) * t * t - 90 * Math.sin(t * 3.14)}px) rotate(${t * (i % 2 ? 300 : -260)}deg) scale(${1 - t * 0.8})`
      : '';
    e.style.opacity = t > 0.97 ? 0 : 1;
  });
  const ex = E(C(p, 0.2, 0.3)) * (1 - E(C(p, 0.46, 0.57))),
    a = C(p, 0.86, 0.925),
    hit = a >= 0.62,
    sq = hit ? Math.sin(((a - 0.62) / 0.38) * 3.14) : 0,
    wob = calm ? 0 : Math.sin(p * 170) * ex * 0.02;
  $('brn').style.transform =
    `translate(${cx - bw / 2}px,${cy - bh / 2 + sq * 8}px) scale(${sc * (1 + sq * 0.05)},${sc * (1 - sq * 0.09)}) rotate(${wob * 60}deg)`;
  [...$('brn').children].forEach(
    (e, i) =>
      (e.style.transform = ex
        ? `translate(${LOBE[i][0] * ex * bw * 0.34}px,${LOBE[i][1] * ex * bh * 0.38}px) rotate(${LOBE[i][0] * ex * 24}deg)`
        : ''),
  );
  [...$('nts').children].forEach((e, i) => {
    const o = E(C(p, 0.2 + i * 0.006, 0.31 + i * 0.006)),
      so = E(C(p, 0.48 + i * 0.007, 0.58 + i * 0.007)),
      dn = C(p, 0.74 + i * 0.007, 0.83 + i * 0.007),
      k = (i * 5) % 12,
      X = ((k % LAY.c2) + 0.5) * (W / LAY.c2) + Math.sin(i * 7) * W * 0.01,
      Y = LAY.capB + 22 + (Math.floor(k / LAY.c2) + 0.5) * LAY.gap2 + Math.cos(i * 5) * LAY.gap2 * 0.1,
      wide = Math.min(W, 1100),
      col = i % LAY.cols,
      tx = (W - wide) / 2 + (col + 0.5) * (wide / LAY.cols),
      ty = LAY.g0 + (Math.floor(i / LAY.cols) + 0.5) * LAY.gap,
      fl = calm ? 0 : Math.sin(p * 60 + i) * 5 * (1 - so),
      x = L(L(cx, X, o), tx, so),
      y = L(L(cy, Y, o), ty, so) + fl,
      q = dn * dn;
    e.style.transform = `translate(${L(x, cx + (((i % 3) - 1) * W) / 9, q)}px,${L(y, LAY.D + 60, q)}px) rotate(${L((i % 2 ? 1 : -1) * (4 + (i % 5) * 2), i % 2 ? 2 : -2, so) + dn * 40}deg) scale(${L(LAY.nE, LAY.nF, so) * Math.max(0.01, o) * (1 - q * 0.35)})`;
    e.style.opacity = o && dn < 1 ? 1 : 0;
  });
  $('mini').style.transform = `translateY(${(1 - E(C(p, 0.68, 0.77))) * 112}%)`;
  const b = a < 0.62 ? (a / 0.62) ** 2 : 1 - Math.sin(((a - 0.62) / 0.38) * 3.14) * 0.12,
    ap = $('app');
  ap.style.opacity = a ? 1 : 0;
  ap.style.transform = `translate(${cx - LAY.ap / 2}px,${L(-160, cy - (bh * sc) / 2 - LAY.ap * 0.84, b)}px) rotate(${(1 - a) * -200 + 6}deg)`;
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
