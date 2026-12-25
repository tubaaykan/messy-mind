/* drawing */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
  ink = '#231a14';
const LT = [
  ['#231a14', '#fbf5e6', 'Abril Fatface', -5],
  ['#fbf5e6', '#231a14', 'Courier Prime', 4],
  ['#a92e26', '#fff', 'Alfa Slab One', -3],
  ['#4d6b24', '#fff', 'Bowlby One', 6],
  ['#1f6f78', '#fff', 'Abril Fatface', -4],
];
$('ttl').innerHTML = [...'Messy Mind']
  .map((c, i) =>
    c === ' '
      ? '&nbsp;'
      : `<span aria-hidden="true" style="--p:url(img/p${[1, 0, 4, 6, 3][i % 5]}.webp);color:${['#231a14', '#231a14', '#fbf5e6', '#fbf5e6', '#fbf5e6'][i % 5]};font-family:'${LT[i % 5][2]}',serif;rotate:${LT[i % 5][3]}deg">${c}</span>`,
  )
  .join('');
const tear = (o, h) => {
  let d = 'M0 26';
  for (let x = 0; x <= 400; x += 5)
    d += 'L' + x + ' ' + (o + Math.abs(Math.sin(x * 1.3) * h + Math.sin(x * 0.37) * h * 0.8)).toFixed(1);
  return d + 'L400 26Z';
};
const an = (e, k, o) => e.animate(k, { fill: 'forwards', easing: 'ease-in-out', ...o }).finished,
  ctr = (e) => {
    const q = e.getBoundingClientRect();
    return [q.left + q.width / 2, q.top + q.height / 2, q];
  };
function rip(el) {
  if (calm || !el) return;
  const q = el.getBoundingClientRect();
  if (!q.width) return;
  let z = '';
  for (let i = 0; i <= 10; i++) z += `${50 + (i % 2 ? 4 : -4)}% ${i * 10}%,`;
  for (const l of [1, 0]) {
    const c = el.cloneNode(true);
    c.removeAttribute('data-d');
    Object.assign(c.style, {
      position: 'fixed',
      zIndex: 89,
      margin: 0,
      left: q.left + 'px',
      top: q.top + 'px',
      width: q.width + 'px',
      height: q.height + 'px',
      pointerEvents: 'none',
      rotate: 'none',
      animation: 'none',
      clipPath: `polygon(${z}${l ? '0 100%,0 0' : '100% 100%,100% 0'})`,
    });
    document.body.append(c);
    c.animate(
      [
        { transform: 'none' },
        { transform: `translate(${l ? -26 : 26}px,-14px) rotate(${l ? -7 : 7}deg)`, offset: 0.3 },
        { transform: `translate(${l ? -130 : 130}px,90vh) rotate(${l ? -70 : 70}deg)` },
      ],
      { duration: 1100, easing: 'ease-in' },
    ).onfinish = () => c.remove();
  }
}
function zoom(el) {
  const o = document.createElement('div'),
    [x, y, q] = ctr(el),
    W = Math.min(innerWidth * 0.7, 440);
  o.id = 'zoom';
  o.innerHTML = '<i></i><div>' + el.innerHTML + '</div>';
  document.body.append(o);
  const k = [
      { transform: `translate(${x - innerWidth / 2}px,${y - innerHeight / 2}px) scale(${q.width / W})` },
      { transform: 'rotate(372deg)' },
      { transform: 'rotate(360deg)' },
    ],
    t = { duration: calm ? 1 : 750, easing: 'cubic-bezier(.3,1.2,.4,1)' };
  an(o.children[1], k, t);
  an(o.firstChild, [{ transform: 'scale(0)' }, { transform: 'scale(1) rotate(40deg)' }], {
    duration: calm ? 1 : 700,
  });
  o.onclick = () => {
    o.onclick = null;
    an(o.children[1], [...k].reverse(), { ...t, duration: calm ? 1 : 500 });
    an(o.firstChild, [{ transform: 'scale(1) rotate(40deg)' }, { transform: 'scale(0)' }], {
      duration: calm ? 1 : 480,
    }).then(() => o.remove());
  };
}
function fly(el, to, d = 0) {
  if (calm || !el || !to) return;
  const [x, y, q] = ctr(el),
    [a, b] = ctr(to),
    c = el.cloneNode(true);
  c.removeAttribute('data-d');
  Object.assign(c.style, {
    position: 'fixed',
    zIndex: 91,
    margin: 0,
    left: q.left + 'px',
    top: q.top + 'px',
    width: q.width + 'px',
    height: q.height + 'px',
    overflow: 'hidden',
    pointerEvents: 'none',
    rotate: 'none',
  });
  document.body.append(c);
  c.animate(
    [
      { transform: 'none' },
      {
        transform: `translate(${(a - x) * 0.4}px,${(b - y) * 0.3 - 90}px) rotate(-14deg) scale(.6)`,
        offset: 0.5,
      },
      { transform: `translate(${a - x}px,${b - y}px) rotate(8deg) scale(.12)` },
    ],
    { duration: 800, delay: d, easing: 'ease-in-out', fill: 'backwards' },
  ).onfinish = () => c.remove();
}
function shred(x, y) {
  if (calm) return;
  for (let i = 0; i < 18; i++) {
    const e = document.createElement('i');
    e.style.cssText = `position:fixed;z-index:95;pointer-events:none;left:${x}px;top:${y}px;width:${6 + Math.random() * 9}px;height:${8 + Math.random() * 14}px;background:${['#efdcb2', '#c9a06a', '#e3b23c', '#1f6f78', '#a92e26'][i % 5]}`;
    document.body.append(e);
    const a = Math.random() * 6.3,
      r = 60 + Math.random() * 110;
    e.animate(
      [
        { transform: 'none' },
        {
          transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 90}px) rotate(${Math.random() * 500}deg)`,
          offset: 0.5,
        },
        {
          transform: `translate(${Math.cos(a) * r * 1.2}px,${Math.sin(a) * r + 70}px) rotate(${Math.random() * 900}deg)`,
          opacity: 0,
        },
      ],
      { duration: 900, easing: 'ease-out' },
    ).onfinish = () => e.remove();
  }
}
