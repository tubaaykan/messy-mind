/* the last page: tip the cup, get sent off for a real coffee */
let wet = false,
  ck;
const BREAK = 300;
async function coffeeBreak() {
  if (wet) return;
  wet = true;
  const c = $('cof'),
    cup = $('cup').firstElementChild;
  if (!calm) {
    await an(
      cup,
      [
        { transform: 'none' },
        { transform: 'rotate(9deg)', offset: 0.2 },
        { transform: 'rotate(-14deg)', offset: 0.45 },
        { transform: 'translate(8%,-6%) rotate(-78deg)' },
      ],
      { duration: 1100 },
    );
    const r = cup.getBoundingClientRect();
    for (let i = 0; i < 14; i++) {
      const d = document.createElement('i');
      d.className = 'drop';
      d.style.left = r.left + r.width * 0.12 + 'px';
      d.style.top = r.top + r.height * 0.45 + 'px';
      document.body.append(d);
      d.animate(
        [
          { transform: 'scale(.4)' },
          { transform: `translate(${-30 - Math.random() * 70}px,${innerHeight * 0.8}px) scale(1.6)` },
        ],
        { duration: 650, delay: i * 45, easing: 'ease-in', fill: 'both' },
      ).onfinish = () => d.remove();
    }
  }
  c.hidden = false;
  await an(
    $('liq'),
    [
      { transform: 'translateY(110%)' },
      { transform: 'translateY(52%)', offset: 0.4 },
      { transform: 'translateY(62%)', offset: 0.55 },
      { transform: 'translateY(0)' },
    ],
    { duration: calm ? 1 : 2300 },
  );
  $('sign').hidden = false;
  if (!calm)
    $('sign').animate(
      [
        { transform: 'translateY(-120vh) rotate(-14deg)' },
        { transform: 'translateY(18px) rotate(5deg)', offset: 0.6 },
        { transform: 'translateY(-8px) rotate(-3deg)', offset: 0.8 },
        { transform: 'none' },
      ],
      { duration: 900, easing: 'ease-out' },
    );
  const end = Date.now() + BREAK * 1000,
    f = () => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      $('left').textContent = s
        ? `Back in ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}. Or sooner, nobody’s counting.`
        : 'Good coffee? Come on in.';
    };
  f();
  ck = setInterval(f, 1000);
  $('sign').querySelector('button').focus({ preventScroll: true });
}
async function drain() {
  if (!wet) return;
  if (pOpen) {
    pOpen = null;
    draw();
  }
  clearInterval(ck);
  if (!calm)
    $('sign').animate([{ transform: 'none' }, { transform: 'translateY(-120vh) rotate(10deg)' }], {
      duration: 450,
      easing: 'ease-in',
      fill: 'forwards',
    }).onfinish = (e) => {
      $('sign').hidden = true;
      e.target.cancel();
    };
  else $('sign').hidden = true;
  scrollTo(0, $('s-mind').offsetTop - 50);
  await an($('liq'), [{ transform: 'translateY(0)' }, { transform: 'translateY(115%)' }], {
    duration: calm ? 1 : 1200,
    easing: 'ease-in',
  });
  $('cof').hidden = true;
  wet = false;
  for (const e of [$('cup').firstElementChild, $('liq')]) e.getAnimations().forEach((a) => a.cancel());
}
