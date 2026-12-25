/* the last page: tip the cup, get sent off for a real coffee */
let wet = false,
  ck;
const BREAK = 300;
/* the pour: the mug lifts off its saucer, tips, and does not know when to stop */
const POUR = { on: false };
function pourScene(done) {
  const cv = $('liq'),
    g = cv.getContext('2d'),
    mug = $('mug'),
    q = mug.getBoundingClientRect(),
    fly = mug.cloneNode();
  fly.id = 'fly';
  fly.removeAttribute('style');
  $('cof').append(fly);
  mug.style.visibility = 'hidden';
  let W,
    H,
    N,
    col = [],
    vel = [],
    drops = [],
    foam = [],
    t = 0,
    last = performance.now(),
    level = 0,
    mode = 'pour',
    flow = 0,
    over = false,
    raf;
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    if (W === innerWidth && H === innerHeight) return;
    W = innerWidth;
    H = innerHeight;
    cv.width = W * d;
    cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    N = Math.ceil(W / 9) + 2;
    col = Array(N).fill(0);
    vel = Array(N).fill(0);
  };
  fit();
  level = H + 30;
  const mw = Math.min(q.width, W * 0.62, H * 0.62),
    mh = (mw * 210) / 260,
    A = { x: q.left + q.width / 2, y: q.top + q.height / 2, s: q.width / mw },
    B = { x: Math.min(W * 0.66, W - mw * 0.42), y: Math.max(mh * 0.62, H * 0.24) },
    ease = (a, b) => E(C(t, a, b)),
    push = (x, f, r = 3) => {
      const c = Math.round(x / 9);
      for (let i = -r; i <= r; i++) if (vel[c + i] != null) vel[c + i] += f * (1 - Math.abs(i) / (r + 1));
    };
  const step = (dt) => {
    t += dt;
    const target = mode === 'pour' ? -40 : H + 60;
    flow = mode === 'pour' ? ease(1.45, 2.5) * (1 - ease(4.7, 5.1)) : 0;
    if (mode === 'pour') {
      if (t > 1.95) level += (target - level) * dt * 0.16 * (1 + (t - 1.95) * 1.35);
      if (level < 4 && !over) {
        over = true;
        done();
      }
    } else level += (H + 60 - level + 90) * dt * 3.1;
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < N; i++) {
        const l = col[i - 1] ?? col[i],
          r = col[i + 1] ?? col[i];
        vel[i] += ((l + r - 2 * col[i]) * 90 - col[i] * 9) * (dt / 2) * 3;
        vel[i] *= 1 - 1.5 * (dt / 2);
      }
      for (let i = 0; i < N; i++) col[i] = Math.max(-70, Math.min(70, col[i] + vel[i] * (dt / 2)));
    }
    for (const d of drops) {
      d.vy += 1700 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.vy > 0 && d.y > level + (col[Math.round(d.x / 9)] || 0)) {
        push(d.x, d.r * 5, 1);
        d.dead = 1;
      }
    }
    drops = drops.filter((d) => !d.dead && d.y < H + 40);
    for (const f of foam) {
      f.x += f.vx * dt;
      f.vx *= 1 - 0.6 * dt;
      f.a -= dt * f.k;
    }
    foam = foam.filter((f) => f.a > 0);
  };
  const draw1 = () => {
    g.clearRect(0, 0, W, H);
    // the mug
    const up = ease(0, 0.95),
      tip = ease(0.75, 1.75) * 78 + ease(1.75, 3.2) * 26,
      sway = Math.sin(t * 7) * 1.1 * ease(1.4, 1.8);
    let x = L(A.x, B.x, up),
      y = L(A.y, B.y, up) - Math.sin(up * 3.14) * 26,
      rot = -(tip + sway) + Math.sin(C(t, 0, 0.75) * 6.28) * 5;
    const s = L(A.s, 1, up);
    if (mode === 'pour' && level < y + mh * 0.3) {
      y = level - mh * 0.3;
      rot += ease(3, 5) * 30;
    }
    if (mode !== 'pour') y = -mh * 2;
    fly.style.width = mw + 'px';
    fly.style.transform = `translate(${x - mw / 2}px,${y - mh / 2}px) rotate(${rot}deg) scale(${s})`;
    const ra = (rot * Math.PI) / 180,
      lx0 = (44 / 260 - 0.5) * mw * s,
      ly0 = (60 / 210 - 0.5) * mh * s,
      lx = x + lx0 * Math.cos(ra) - ly0 * Math.sin(ra),
      ly = y + lx0 * Math.sin(ra) + ly0 * Math.cos(ra);
    // the stream
    if (flow > 0.01 && mode === 'pour') {
      const head = C(t, 1.45, 2.0) * 1.2,
        w0 = mw * (0.05 + 0.13 * flow),
        L1 = [],
        R1 = [];
      let hitX = null;
      for (let k = 0; k <= 34; k++) {
        const u = (k / 34) * Math.min(head, 1.1),
          sx = lx - 95 * u - 6,
          sy = ly + 40 * u + 820 * u * u,
          w =
            (w0 / Math.sqrt(1 + 3.2 * u)) *
            (1 + 0.1 * Math.sin(u * 21 - t * 26) + 0.06 * Math.sin(u * 47 - t * 41));
        const top = level + (col[Math.round(sx / 9)] || 0);
        L1.push([sx - w * 0.62, Math.min(sy, top + 14)]);
        R1.push([sx + w * 0.5, Math.min(sy, top + 14)]);
        if (sy > top) {
          hitX = sx;
          break;
        }
      }
      const gr = g.createLinearGradient(lx - w0, 0, lx + w0 * 0.4, 0);
      gr.addColorStop(0, '#8a5630');
      gr.addColorStop(0.35, '#4a2a16');
      gr.addColorStop(1, '#2a160b');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(...L1[0]);
      L1.forEach((p) => g.lineTo(...p));
      R1.reverse().forEach((p) => g.lineTo(...p));
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(232,190,140,.45)';
      g.lineWidth = Math.max(1.5, w0 * 0.07);
      g.beginPath();
      L1.forEach((p, i) => (i ? g.lineTo(p[0] + w0 * 0.24, p[1]) : g.moveTo(p[0] + w0 * 0.24, p[1])));
      g.stroke();
      if (hitX != null && level < H + 20) {
        push(hitX, 26 + 34 * flow + Math.sin(t * 23) * 12, 6);
        push(hitX - 74, -13 * flow, 5);
        push(hitX + 74, -13 * flow, 5);
        if (drops.length < 70)
          for (let k = 0; k < 2; k++)
            drops.push({
              x: hitX + (Math.random() - 0.5) * 40,
              y: level - 6,
              vx: (Math.random() - 0.5) * 460,
              vy: -160 - Math.random() * 480 * flow,
              r: 2 + Math.random() * 6,
            });
        if (foam.length < 90)
          foam.push({
            x: hitX + (Math.random() - 0.5) * 60,
            vx: (Math.random() - 0.5) * 190,
            r: 3 + Math.random() * 8,
            a: 1,
            k: 0.25 + Math.random() * 0.5,
          });
      }
    }
    // the rising coffee
    if (level < H + 40) {
      const top = (i) => level + col[i],
        path = () => {
          g.beginPath();
          g.moveTo(-10, top(0));
          for (let i = 0; i < N - 1; i++)
            g.quadraticCurveTo(i * 9, top(i), i * 9 + 4.5, (top(i) + top(i + 1)) / 2);
          g.lineTo(W + 10, top(N - 1));
        };
      const gr = g.createLinearGradient(0, level - 20, 0, level + Math.max(260, H * 0.7));
      gr.addColorStop(0, '#7a4a28');
      gr.addColorStop(0.08, '#56321b');
      gr.addColorStop(0.35, '#3d2415');
      gr.addColorStop(1, '#26140a');
      path();
      g.lineTo(W + 10, H + 10);
      g.lineTo(-10, H + 10);
      g.closePath();
      g.fillStyle = gr;
      g.fill();
      path();
      g.strokeStyle = '#c08a55';
      g.lineWidth = 7;
      g.stroke();
      path();
      g.strokeStyle = 'rgba(255,232,200,.55)';
      g.lineWidth = 1.6;
      g.stroke();
      for (const f of foam) {
        const y1 = level + (col[Math.round(f.x / 9)] || 0);
        g.globalAlpha = Math.min(1, f.a * 1.4);
        g.fillStyle = '#d6a36c';
        g.beginPath();
        g.ellipse(f.x, y1 + 1, f.r, f.r * 0.62, 0, 0, 7);
        g.fill();
        g.fillStyle = 'rgba(255,240,215,.7)';
        g.beginPath();
        g.ellipse(f.x - f.r * 0.3, y1 - f.r * 0.15, f.r * 0.25, f.r * 0.16, 0, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    for (const d of drops) {
      g.fillStyle = '#4a2a16';
      g.beginPath();
      g.ellipse(d.x, d.y, d.r * 0.8, d.r * (1 + Math.min(0.8, Math.abs(d.vy) / 900)), d.vx / 1400, 0, 7);
      g.fill();
      g.fillStyle = 'rgba(240,205,160,.65)';
      g.fillRect(d.x - d.r * 0.35, d.y - d.r * 0.5, d.r * 0.3, d.r * 0.4);
    }
  };
  const tick1 = (now) => {
    fit();
    let dt = Math.min(0.2, (now - last) / 1000);
    last = now;
    while (dt > 0) {
      step(Math.min(dt, 0.016));
      dt -= 0.016;
    }
    draw1();
    if (mode === 'drain' && level > H + 50) return POUR.end();
    raf = requestAnimationFrame(tick1);
  };
  raf = requestAnimationFrame(tick1);
  POUR.on = true;
  return new Promise((end) => {
    POUR.end = () => {
      cancelAnimationFrame(raf);
      g.clearRect(0, 0, W, H);
      fly.remove();
      mug.style.visibility = '';
      POUR.on = false;
      end();
    };
    POUR.drain = () => {
      mode = 'drain';
      for (let i = 0; i < N; i++) vel[i] += Math.sin(i / 5) * 160;
    };
  });
}
async function coffeeBreak() {
  if (wet) return;
  wet = true;
  $('cof').hidden = false;
  document.documentElement.style.overflow = 'hidden';
  if (calm) $('cof').classList.add('full');
  else
    await new Promise((full) => {
      POUR.done = pourScene(full);
    });
  closed();
}
function closed() {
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
  clearInterval(ck);
  document.documentElement.style.overflow = '';
  if (pOpen) {
    pOpen = null;
    draw();
  }
  if (!calm)
    await an($('sign'), [{ transform: 'none' }, { transform: 'translateY(-120vh) rotate(10deg)' }], {
      duration: 420,
      easing: 'ease-in',
    });
  $('sign').hidden = true;
  $('sign')
    .getAnimations()
    .forEach((a) => a.cancel());
  scrollTo({ top: $('s-mind').offsetTop - 50, behavior: 'instant' });
  if (POUR.on) {
    POUR.drain();
    await POUR.done;
  }
  $('cof').classList.remove('full');
  $('cof').hidden = true;
  wet = false;
}
