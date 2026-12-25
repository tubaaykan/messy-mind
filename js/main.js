const secs = [...document.querySelectorAll('main>section:not(#intro)')];
secs.forEach((e, i) =>
  e.insertAdjacentHTML(
    'afterbegin',
    i
      ? `<svg class="rip" viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--g)" d="${tear(4, 6)}"/></svg>`
      : '',
  ),
);
const seen2 = new Set(),
  io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting && !seen2.has(e.target)) {
          seen2.add(e.target);
          if (!calm)
            e.target
              .querySelectorAll('.dr,.pj,.blk,.cd,#say')
              .forEach((x, i) =>
                x.animate(
                  [
                    { transform: `translateY(${90 + i * 20}px) rotate(${i % 2 ? 3 : -3}deg)` },
                    { transform: 'none' },
                  ],
                  { duration: 600, delay: i * 80, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'backwards' },
                ),
              );
        }
      }),
    { threshold: 0.05 },
  );
secs.forEach((e) => io.observe(e));
let sq = false,
  lastN = wn();
const onScroll = () => {
  sq = false;
  intro();
  let t = '';
  for (const n of NV) if ($('s-' + n[0]).getBoundingClientRect().top < innerHeight * 0.45) t = n[0];
  if (t !== tab) {
    tab = t;
    mark();
  }
};
addEventListener(
  'scroll',
  () => {
    if (!sq) {
      sq = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true },
);
addEventListener('resize', () => {
  measure();
  onScroll();
  if (ready && !dr && wn() !== lastN) {
    lastN = wn();
    dWeek();
  }
});
document.fonts?.ready.then(() => {
  measure();
  onScroll();
});
const typing = () =>
  ls1 !== 'idle' ||
  pol.size ||
  (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && document.activeElement.id !== 'dump');
const tick = () => {
  if (key() !== last) {
    if (cur === last) cur = key();
    last = key();
  }
  if (!dr && !rz && !typing() && !$('dlg').open) draw();
};
setInterval(tick, 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    tick();
    if (on() && ready) range(cur, true);
  }
});
function goLocal() {
  if (ready) return;
  local = true;
  ready = true;
  S = ls('messy') || {};
  draw();
  openAccount();
}
async function boot() {
  if (!window.claude?.use) {
    const e = browserEar();
    goLocal();
    if (e) wire(e);
    return;
  }
  claude
    .use('dictation')
    .then((d) => d && wire(d))
    .catch(() => {});
  claude
    .use('assets')
    .then((a) => {
      assets = a;
      if (a && !dr) draw();
    })
    .catch(() => {});
  claude
    .use('sample')
    .then((s) => (sample = s))
    .catch(() => {});
  claude
    .use('downloads')
    .then((d) => (saver = d))
    .catch(() => {});
  claude
    .use('mcp')
    .then((m) => {
      mcp = m;
      if (m) {
        catchUp();
        if (!dr) draw();
      }
    })
    .catch(() => {});
  const t = setTimeout(goLocal, 12000);
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]),
      id = user && (await user.id());
    if (!db || !id) {
      clearTimeout(t);
      return goLocal();
    }
    const base = 'data/users/' + id;
    db.collection(base).onSnapshot(
      (s) => {
        if (local || s.metadata?.fromCache) return;
        clearTimeout(t);
        cloud = { db, base };
        const n = {};
        s.docs.forEach((d) => (n[d.id] = JSON.parse(JSON.stringify(d.data()))));
        for (const k of new Set([...dirty, ...busy])) {
          if (S[k]) n[k] = S[k];
          else delete n[k];
        }
        const cn = (o) =>
            JSON.stringify(
              Object.keys(o)
                .sort()
                .map((k) => [
                  k,
                  Object.entries(o[k])
                    .filter((e) => e[1] !== undefined)
                    .sort((a, b) => (a[0] < b[0] ? -1 : 1)),
                ]),
            ),
          same = ready && cn(S) === cn(n);
        if (same) return;
        S = n;
        const f = !ready;
        ready = true;
        if (f) {
          catchUp();
          draw();
        } else if (!dr && !rz && !typing() && !$('dlg').open) draw();
      },
      () => {
        clearTimeout(t);
        goLocal();
      },
    );
  } catch {
    clearTimeout(t);
    goLocal();
  }
}
const hot = window.claude?.hot;
hot?.snapshot(() => ({ tab, cur, one, cap: $('dump').value }));
const start = (d) => {
  if (d?.cur) {
    cur = d.cur;
    one = d.one;
  }
  if (d?.cap) $('dump').value = d.cap;
  draw();
  mark();
  onScroll();
  boot();
};
hot?.ready ? hot.ready(start) : start(hot?.data);
