/* one drag engine for everything */
const isTask = (i) => i.startsWith('t:'),
  can = (id, t) => {
    const [a] = id.split(':'),
      [b] = t.split(':');
    if (t === 'hole') return !['f', 'n'].includes(a) && !(a === 'w' && GN[id.slice(2)]);
    return (
      {
        t: ['g', 'c', 'cal', 'ad'],
        e: ['cal', 'ad'],
        v: ['g', 'c'],
        p: ['g'],
        w: ['g'],
        h: ['hb'],
        f: ['md'],
        s: ['page'],
        n: ['page'],
      }[a]?.includes(b) &&
      !(a === 'w' && S[t.slice(2)]?.k === 'p') &&
      !(a === 'p' && !S[t.slice(2)])
    );
  };
function under(x, y, id) {
  let e = document.elementFromPoint(x, y);
  while ((e = e?.closest('[data-drop]'))) {
    if (can(id, e.dataset.drop)) return e;
    e = e.parentElement;
  }
  return null;
}
function lift() {
  document.activeElement?.blur();
  const d = dr,
    r = d.el.getBoundingClientRect();
  d.on = true;
  d.oy = d.y - r.top;
  d.ox = d.x - r.left;
  const c = d.el.cloneNode(true);
  c.classList.add('src');
  c.removeAttribute('data-d');
  c.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
  d.el.replaceWith(c);
  d.src = c;
  const big = r.height > 70 || r.width > 210,
    fr = d.el.matches('.front,.roll'),
    gw = Math.min(r.width, fr ? 300 : 210),
    gh = big && !fr ? Math.min(r.height, 58) : r.height;
  d.ox = (d.ox / r.width) * gw;
  d.oy = (d.oy / r.height) * gh;
  Object.assign(d.el.style, {
    width: gw + 'px',
    height: gh + 'px',
    overflow: 'hidden',
    animation: 'none',
    rotate: 'none',
  });
  d.el.classList.remove('land');
  $('ghostbox').append(d.el);
  document.body.classList.add('drag');
  navigator.vibrate?.(14);
  getSelection()?.removeAllRanges();
  move();
  loop();
}
function when(d) {
  const g = $('grid').getBoundingClientRect(),
    n = wn(),
    i = Math.max(0, Math.min(n - 1, Math.floor((d.x - g.left) / (g.width / n))));
  let h = 6 + Math.round(((d.y - Math.min(d.oy, 40) - g.top) / 44) * 4) / 4;
  const o = item(d.id),
    l = o?.dur || 0.5;
  h = Math.max(6, Math.min(24 - Math.min(l, 18), h));
  return { date: add(ws(), i), h, i, n, l };
}
const item = (id) =>
  isTask(id) ? S[id.slice(2)] : id.startsWith('e:') ? G.find((e) => e.id === id.slice(2)) : null;
function flip(box, fn) {
  const E = [...box.children],
    b = E.map((e) => e.getBoundingClientRect());
  fn();
  if (calm) return;
  E.forEach((e, i) => {
    if (e === dr?.src) return;
    const n = e.getBoundingClientRect(),
      x = b[i].left - n.left,
      y = b[i].top - n.top;
    if (x || y)
      e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], {
        duration: 220,
        easing: 'cubic-bezier(.2,1.2,.4,1)',
      });
  });
}
function gapAt(d, t) {
  if (d.id.startsWith('w:')) {
    const me = d.src.closest('.dr');
    if (t.classList.contains('dr') && t !== me) {
      const q = t.getBoundingClientRect(),
        af = d.y > q.top + q.height / 2;
      if ((af ? t.nextElementSibling : t) !== me && (af ? t : t.previousElementSibling) !== me)
        flip($('cab'), () => $('cab').insertBefore(me, af ? t.nextSibling : t));
    }
    return;
  }
  const task =
    isTask(d.id) &&
    d.src?.classList.contains('task') &&
    t.dataset.drop.startsWith('g:') &&
    t.closest('#s-mind,#s-proj');
  if (!task) return;
  const L = t.classList.contains('list') ? t : t.querySelector('.list');
  if (!L) return;
  const n =
    [...L.querySelectorAll('.task:not(.src)')].find(
      (e) => d.y < e.offsetTop - L.offsetTop + L.getBoundingClientRect().top + e.offsetHeight / 2,
    ) || null;
  if (d.src.parentElement !== L || (n ? n.previousElementSibling !== d.src : L.lastElementChild !== d.src)) {
    flip(L, () => L.insertBefore(d.src, n));
    navigator.vibrate?.(5);
  }
}
function move() {
  const d = dr;
  if (!d?.on) return;
  const vx = d.x - (d.px ?? d.x);
  d.px = d.x;
  d.tl = (d.tl || -4) * 0.8 + Math.max(-26, Math.min(26, vx * 1.6)) * 0.2;
  d.el.style.setProperty('--tilt', d.tl.toFixed(1) + 'deg');
  d.el.style.left = d.x - d.ox + 'px';
  d.el.style.top = d.y - d.oy + 'px';
  const t = under(d.x, d.y, d.id);
  if (t !== d.t) {
    d.t?.classList.remove('hot');
    t?.dataset.drop !== 'cal' && t?.classList.add('hot');
    d.t = t;
    if (t) {
      navigator.vibrate?.(6);
      if (d.id[0] !== 'w' && d.id[0] !== 'p' && t.matches('.dr')) {
        t.classList.add('open');
        op[t.dataset.drop.slice(2)] = 1;
      }
    }
  }
  if (t) gapAt(d, t);
  $('slot')?.remove();
  if (t?.dataset.drop === 'cal') {
    const w = when(d);
    $('grid').insertAdjacentHTML(
      'beforeend',
      `<div id="slot" style="top:${(w.h - 6) * 44}px;height:${w.l * 44}px;left:${(w.i / w.n) * 100}%;width:${100 / w.n}%">${hm(w.h)}</div>`,
    );
  }
  const dw = document.elementFromPoint(d.x, d.y)?.closest('[data-dwell]');
  if (dw !== d.dw) {
    d.dw = dw;
    clearTimeout(d.dt);
    if (dw && (isTask(d.id) || /^[ev]:/.test(d.id)))
      d.dt = setTimeout(function f() {
        if (dr !== d) return;
        act(dw);
        d.t = null;
        move();
        if (dw.dataset.a === 'wk') d.dt = setTimeout(f, 900);
      }, 550);
  }
}
function loop() {
  const d = dr;
  if (!d?.on) return;
  const H = innerHeight,
    v = d.y < 125 && d.y > 54 ? -(125 - d.y) / 6 : d.y > H - 70 ? (d.y - H + 76) / 7 : 0;
  if (v && !(d.t?.dataset.drop === 'hole')) {
    scrollBy(0, v);
    move();
  }
  requestAnimationFrame(loop);
}
function finish(ok) {
  const d = dr;
  dr = null;
  if (!d) return;
  clearTimeout(d.hold);
  clearTimeout(d.dt);
  if (!d.on) return;
  document.body.classList.remove('drag');
  $('slot')?.remove();
  d.t?.classList.remove('hot');
  const go = ok && d.t;
  if (go && d.t.dataset.drop === 'hole') {
    const r = $('hole').getBoundingClientRect();
    d.el.style.transition = 'left .35s,top .35s';
    d.el.style.left = r.left + r.width / 2 - d.el.offsetWidth / 2 + 'px';
    d.el.style.top = r.top + r.height / 2 - d.el.offsetHeight / 2 + 'px';
    d.el.classList.add('gone');
    setTimeout(() => {
      d.el.remove();
      shred(r.left + r.width / 2, r.top + r.height / 2);
    }, 330);
  } else d.el.remove();
  if (go) dropOn(d, d.t.dataset.drop);
  force = true;
  draw();
  force = false;
}
function dropOn(d, t) {
  const [a, ...r] = d.id.split(':'),
    id = r.join(':'),
    i = t.indexOf(':');
  let b = i < 0 ? t : t.slice(0, i),
    v = t.slice(i + 1),
    cp = null;
  landed = id || null;
  if (t === 'page') {
    const q = $('pgr').getBoundingClientRect(),
      x = Math.max(0, Math.min(0.86, (d.x - d.ox - q.left) / q.width)),
      y = Math.max(0, Math.min(0.9, (d.y - d.oy - 34 - q.top) / q.height)),
      l = [...page()];
    if (a === 'n') l.push({ k: id, x, y, r: Math.round(Math.random() * 24 - 12) });
    else l[+id] = { ...l[+id], x, y };
    return setDay({ st: l }, dsel);
  }
  if (t === 'hole' && a === 's') {
    const l = page(),
      k = dsel;
    setDay({ st: l.filter((_, i) => i !== +id) }, k);
    return toast('Peeled off', () => {
      setDay({ st: l }, k);
      draw();
    });
  }
  if (t === 'hole') return a === 'e' ? dropG(id) : a === 'w' ? A.dropDrawer(id) : kill(id);
  if (b === 'c') {
    [v, cp] = v.split('|');
    b = 'g';
  }
  if (a === 't') {
    const n = S[id];
    if (!n) return;
    const fresh = n.g === 'new';
    if (n.type) return void keep(id).then(draw);
    if (b === 'g') {
      if (fresh) return void keep(id, v, cp).then(draw);
      const box = d.t.classList.contains('list') ? d.t : d.t.querySelector('.list'),
        Q = [...box.querySelectorAll('.task:not(.src)')]
          .map((e) => [e.getBoundingClientRect(), e.dataset.d?.slice(2)])
          .filter((x) => S[x[1]]),
        nb = d.src.parentElement === box ? d.src.nextElementSibling?.dataset.d?.slice(2) || '' : null,
        j =
          nb === null
            ? Q.findIndex((x) => d.y < x[0].top + x[0].height / 2)
            : Q.findIndex((x) => x[1] === nb),
        nx = j < 0 ? null : S[Q[j][1]].o,
        pv = j < 0 ? (Q.length ? S[Q.at(-1)[1]].o : null) : j ? S[Q[j - 1][1]].o : null,
        o =
          nx != null && pv != null
            ? (nx + pv) / 2
            : nx != null
              ? nx - 1000
              : pv != null
                ? pv + 1000
                : Date.now(),
        old = { ...n };
      moveTo(id, v, o, cp);
      gsync(id);
      if (grp(old) !== v)
        toast('Moved to ' + nm(v), () => {
          put(id, { pid: null, dw: null, cp: null, date: null, h: null, C: null, L: null, ...old });
          gsync(id);
          draw();
        });
      return;
    }
    const w = b === 'cal' ? when(d) : null,
      old = { date: n.date || null, h: n.h ?? null, g: n.g, C: n.C ?? null, L: n.L ?? null };
    put(id, { date: w ? w.date : v, h: w ? w.h : null, g: fresh ? 'week' : n.g, C: 1, raw: null });
    gsync(id);
    toast(nice(S[id].date) + (w ? ', ' + hm(w.h) : ''), () => {
      put(id, old);
      gsync(id);
      draw();
    });
    return;
  }
  if (a === 'e') {
    const w = b === 'cal' ? when(d) : null;
    return void moveG(
      id,
      w ? { date: w.date, h: w.h, dur: G.find((e) => e.id === id).dur || 0.5 } : { date: v, h: null },
    );
  }
  if (a === 'v') {
    const s = S[id];
    return void keep(mk('t', { t: s.s || s.t, g: 'new' }), v, cp).then(draw);
  }
  if (a === 'w') return setSet({ dord: [...document.querySelectorAll('#cab .dr')].map((e) => e.dataset.g) });
  if (a === 'p') {
    if (v === id) return;
    const ps = all('p').filter((p) => p.id !== id),
      j = ps.findIndex((p) => p.id === v),
      q = d.t.getBoundingClientRect(),
      af = d.y > q.top + q.height / 2;
    ps.splice(j + (af ? 1 : 0), 0, { id });
    return ps.forEach((p, i) => put(p.id, { o: i + 1 }));
  }
  if (a === 'h') {
    if (v === id) return;
    const x = S[id].o,
      y = S[v].o;
    put(id, { o: y });
    return put(v, { o: x === y ? x + 1 : x });
  }
  if (a === 'f') return addMood(+id, v);
}

let supp = 0,
  rz = null;
document.addEventListener('pointerdown', (e) => {
  if (e.button || dr || rz || !ready) return;
  const z = e.target.closest('[data-rz]'),
    s = e.target.closest('[data-sl]');
  if (z || s) {
    rz = z
      ? { id: z.dataset.rz, y: e.clientY, l: len(S[z.dataset.rz]), el: z.parentElement }
      : { sl: s.dataset.sl, el: s };
    e.preventDefault();
    return;
  }
  const el = e.target.closest('[data-d]');
  if (!el || e.target.closest('[data-nd],input,textarea,summary')) return;
  const m = e.pointerType === 'mouse',
    im = !!e.target.closest('[data-grip]');
  dr = {
    el,
    id: el.dataset.d,
    x: e.clientX,
    y: e.clientY,
    sx: e.clientX,
    sy: e.clientY,
    free: m || im,
    pid: e.pointerId,
  };
  if (!dr.free) dr.hold = setTimeout(() => dr && !dr.on && lift(), 260);
});
addEventListener('pointermove', (e) => {
  if (rz) {
    if (rz.sl) {
      const r = $('sl').getBoundingClientRect(),
        h = Math.round((20 + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 16) * 4) / 4,
        t = hm(h % 24);
      rz.v = t;
      rz.el.style.left = (slx(t) % 101) + '%';
      rz.el.textContent = t;
    } else {
      rz.n = Math.max(0.25, Math.round((rz.l + (e.clientY - rz.y) / 44) * 4) / 4);
      rz.el.style.height = rz.n * 44 - 2 + 'px';
    }
    return;
  }
  if (!dr || e.pointerId !== dr.pid) return;
  dr.x = e.clientX;
  dr.y = e.clientY;
  if (dr.on) return move();
  const q = Math.hypot(dr.x - dr.sx, dr.y - dr.sy);
  if (dr.free && q > 5) lift();
  else if (!dr.free && q > 10) {
    clearTimeout(dr.hold);
    dr = null;
  }
});
const up = (ok) => (e) => {
  if (rz) {
    const z = rz;
    rz = null;
    supp = Date.now();
    if (z.sl && z.v) {
      const d = day(),
        o = { bed: d.bed || '23:30', wake: d.wake || '07:30', [z.sl]: z.v };
      setDay(o);
    } else if (z.n) {
      put(z.id, { dur: z.n });
      gsync(z.id);
    }
    force = true;
    draw();
    force = false;
    return;
  }
  if (!dr || e.pointerId !== dr.pid) return;
  if (dr.on) supp = Date.now();
  finish(ok);
};
addEventListener('pointerup', up(true));
addEventListener('pointercancel', up(false));
document.addEventListener(
  'touchmove',
  (e) => {
    if (dr?.on || rz) e.preventDefault();
  },
  { passive: false },
);
document.addEventListener('contextmenu', (e) => {
  if (e.target.closest('[data-d]')) e.preventDefault();
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && dr) finish(false);
  const s = e.target.dataset?.sl;
  if (s && /Arrow(Left|Right)/.test(e.key)) {
    const d = day(),
      o = { bed: d.bed || '23:30', wake: d.wake || '07:30' };
    o[s] = hm((un(o[s]) + (e.key === 'ArrowLeft' ? 23.75 : 0.25)) % 24);
    setDay(o);
    draw();
    document.querySelector(`[data-sl=${s}]`).focus();
  }
});
