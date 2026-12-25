const wn = () => (one ? 1 : innerWidth < 620 ? 3 : 7),
  ws = () => (wn() === 7 ? mon(cur) : cur);
function dWeek() {
  const n = wn(),
    s = ws(),
    ks = Array.from({ length: n }, (_, i) => add(s, i)),
    hide = set().hide || [],
    E = [
      ...T()
        .filter(inC)
        .map((t) => ({ ...t, did: 't:' + t.id, dur: len(t) })),
      ...(set().gcal ? G : [])
        .filter((e) => !hide.includes(e.id))
        .map((e) => ({ ...e, goo: 1, did: 'e:' + e.id })),
    ];
  for (const i of ['hd', 'ad', 'grid']) $(i).style.setProperty('--n', n);
  $('s-week').classList.toggle('one', one);
  $('wt').textContent = one
    ? nice(cur, { weekday: 'long', day: 'numeric', month: 'long' })
    : (D(s).getMonth() === D(ks.at(-1)).getMonth()
        ? D(s).getDate()
        : nice(s, { day: 'numeric', month: 'short' })) +
      '–' +
      nice(ks.at(-1), { day: 'numeric', month: 'short' });
  $('gc').hidden = !mcp;
  $('gc').textContent = set().gcal ? 'Google Calendar is on' : 'connect Google Calendar';
  $('gs').textContent =
    gerr ||
    (!mcp
      ? 'Use “calendar file” at the bottom of the page to bring these into Google, Apple or Outlook.'
      : set().gcal
        ? 'Tap it to disconnect. Tap a day’s number to zoom in.'
        : 'Connect it to see your events and send kept cards there.');
  const tr = T().filter((t) => inL(t) && !inC(t) && !t.done);
  H(
    'tray',
    tr.length
      ? tr
          .map(
            (t) =>
              `<button class="tape" data-d="t:${t.id}" data-a="edit" data-v="${t.id}">${esc(t.t)}</button>`,
          )
          .join('')
      : '',
  );
  H(
    'hd',
    ks
      .map(
        (k) =>
          `<button data-a="dayv" data-v="${k}" class="${k === key() ? 'now' : k < key() ? 'old' : ''}">${nice(k, { weekday: 'short' })}<span class="num">${D(k).getDate()}</span></button>`,
      )
      .join(''),
  );
  const box = (e, st = '') =>
    `<div class="ev${e.goo ? ' goo' : ''}${e.done ? ' done' : ''}${ld(e.id)}" ${e.goo && !e.own ? '' : `data-d="${esc(e.did)}"`} style="${st}"><button class="t" data-a="${e.goo ? 'gev' : 'edit'}" data-v="${esc(e.id)}">${one && e.h != null ? hm(e.h) + ' ' : ''}${esc(e.t)}</button><button class="x" data-nd data-a="${e.goo ? 'gdel' : 'kill'}" data-v="${esc(e.id)}" aria-label="Remove ${esc(e.t)}">×</button>${!e.goo && e.h != null ? `<span class="rz" data-rz="${e.id}"></span>` : ''}</div>`;
  H(
    'ad',
    ks
      .map(
        (k) =>
          `<div data-drop="ad:${k}">${E.filter((e) => e.h == null && e.date <= k && (e.to || e.date) >= k)
            .map((e) => box(e))
            .join('')}</div>`,
      )
      .join(''),
  );
  let Z = '';
  for (let h = 6; h < 24; h++)
    Z += `<span class="hr" style="top:${(h - 6) * 44}px">${h > 6 && h % 2 === 0 ? h : ''}</span>`;
  ks.forEach((k, i) => {
    Z += `<div class="c" style="left:${(i / n) * 100}%"></div>`;
    const L = E.filter((e) => e.date === k && e.h != null).sort((a, b) => a.h - b.h || b.dur - a.dur);
    let cl = [],
      end = -1;
    const flush = () => {
      const ln = [];
      cl.forEach((e) => {
        let j = ln.findIndex((x) => x <= e.h);
        if (j < 0) j = ln.length;
        ln[j] = e.h + e.dur;
        e.j = j;
      });
      cl.forEach((e) => {
        const a = Math.min(Math.max(0, e.h - 6), 17.5),
          b = Math.min(18, Math.max(a + 0.5, e.h + e.dur - 6));
        Z += box(
          e,
          `top:${a * 44 + 1}px;height:${(b - a) * 44 - 2}px;left:calc(${((i + e.j / ln.length) / n) * 100}% + 1px);width:calc(${100 / n / ln.length}% - 2px)`,
        );
      });
      cl = [];
    };
    L.forEach((e) => {
      if (e.h >= end) flush();
      cl.push(e);
      end = Math.max(end, e.h + e.dur);
    });
    flush();
    if (k === key() && nowH() > 6)
      Z += `<div id="nowl" style="top:${(nowH() - 6) * 44}px;left:${(i / n) * 100}%;width:${100 / n}%"></div>`;
  });
  H('grid', Z);
}
