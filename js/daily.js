/* moods, paper chains, sleep, coffee, sport, wishes */
const MD = [
  'Rough',
  'Low',
  'Okay',
  'Good',
  'Great',
  'Calm',
  'Loved',
  'Excited',
  'Tired',
  'Anxious',
  'Angry',
  'Bored',
  'Proud',
  'Silly',
  'Lonely',
  'Hopeful',
].map((x) => [x]);
const face = (i) => `<img src="img/f${MD[i] ? i : 2}.webp" alt="" draggable="false">`;
const moods = (k) => day(k).moods || (day(k).mood != null ? [{ m: day(k).mood }] : []),
  addMood = (m, k = msel) => {
    setDay({ moods: [...moods(k), { m, ...(k === key() ? { h: hm(nowH()) } : {}) }], mood: null }, k);
    msel = k;
    navigator.vibrate?.(10);
  };
function streak(id) {
  let n = 0,
    k = key(),
    miss = 0;
  if (!day(k).done?.[id]) k = add(k, -1);
  for (; ; k = add(k, -1)) {
    if (day(k).done?.[id]) n++;
    else if (++miss > Math.floor(n / 7)) break;
    if (n > 999) break;
  }
  return n;
}
const LINK = (i, o) =>
  o ? `<img src="img/l${i % 4}.webp" alt="" style="rotate:${i % 2 ? 16 : -12}deg">` : '<i class="e"></i>';
function dDay() {
  const t = key(),
    f = t.slice(0, 8) + '01',
    nd = new Date(D(t).getFullYear(), D(t).getMonth() + 1, 0).getDate(),
    ms = moods(msel);
  H(
    'b-mood',
    `<h2>How it feels</h2><div><div id="faces">${MD.map((x, i) => `<button class="face" data-d="f:${i}" data-grip data-a="mood" data-v="${i}">${face(i)}${x[0]}</button>`).join('')}</div></div><div><p class="mut" style="margin-top:8px">${msel === t ? 'Today so far. Add as many as you like.' : nice(msel, { weekday: 'long', day: 'numeric', month: 'long' })}</p><div id="strip">${ms.map((x, i) => `<div class="fc">${face(x.m)}<time>${x.h || ''}</time><button class="x" data-a="delmood" data-v="${i}" aria-label="Remove ${MD[x.m]?.[0]}">×</button></div>`).join('')}</div><div id="mon">${'<span></span>'.repeat((D(f).getDay() + 6) % 7)}${Array.from(
      { length: nd },
      (_, i) => {
        const k = add(f, i),
          m = moods(k);
        return `<button class="md${k === t ? ' now' : ''}${k === msel ? ' sel' : ''}" data-drop="md:${k}" data-a="msel" data-v="${k}" aria-label="${nice(k)}, ${m.map((x) => MD[x.m]?.[0]).join(', ') || 'no mood'}">${
          m.length
            ? m
                .slice(-3)
                .map((x) => `<span class="fc${m.length === 1 ? ' solo' : ''}">${face(x.m)}</span>`)
                .join('')
            : i + 1
        }</button>`;
      },
    ).join('')}</div></div>`,
  );
  const w0 = mon(t),
    ks = [0, 1, 2, 3, 4, 5, 6].map((i) => add(w0, i));
  H(
    'b-hab',
    `<h2>Don’t break the chain</h2>${all('h')
      .map((h) => {
        const s = streak(h.id);
        return `<div class="hb${ld(h.id)}" data-d="h:${h.id}" data-drop="hb:${h.id}"><div class="row"><button class="n" data-a="habit" data-v="${h.id}">${esc(h.t)}</button><span class="mut">${s ? s + (s > 1 ? ' links' : ' link') : ''}</span>${X(h.id, h.t)}</div><div class="ho">${ks
          .map((k, i) => {
            const o = !!day(k).done?.[h.id];
            return `<button data-nd data-a="punch" data-v="${h.id}|${k}" class="${o ? 'on' : ''}" ${k > t ? 'disabled' : ''} aria-pressed="${o}" aria-label="${esc(h.t)}, ${nice(k)}">${LINK(i, o, k > t)}${k === t ? 'now' : nice(k, { weekday: 'short' }).slice(0, 2)}</button>`;
          })
          .join('')}</div></div>`;
      })
      .join(
        '',
      )}<button class="txt" data-a="habit">+ start ${all('h').length ? 'another' : 'a'} chain</button>`,
  );
  const d = day(),
    z = d.sleepH || 0;
  H(
    'b-body',
    `<h2>Body</h2><div class="trio"><div><div class="ob" id="sky"><img src="img/moon.webp" alt="" style="transform:translateY(${(1 - Math.min(1, z / 9)) * 86}px)"></div><span class="num">${z ? z.toLocaleString('en-GB') + 'h' : '–'}</span><label>sleep<input type="range" id="slp" min="0" max="12" step="0.5" value="${z}" aria-label="Hours slept" style="border:0;padding:0;accent-color:var(--ink)"></label></div><div><button class="ob" data-a="inc" data-v="coffee|1" aria-label="Add a coffee"><img src="img/cup.webp" alt=""></button><span class="num">${d.coffee || 0}</span><span class="mut">coffee</span><button class="txt" data-a="inc" data-v="coffee|-1">one less</button></div><div><button class="ob" data-a="inc" data-v="sport|10" aria-label="Add ten minutes of sport"><img src="img/bell.webp" alt=""></button><span class="num">${d.sport || 0}m</span><span class="mut">sport</span><button class="txt" data-a="inc" data-v="sport|-10">10 less</button></div></div>`,
  );
  H(
    'cands',
    all('v')
      .map((v) => {
        const h = Math.max(96, 186 - Math.floor((Date.now() - (v.o || Date.now())) / 864e5) * 4);
        return `<div class="cd${ld(v.id)}" data-d="v:${v.id}"><button class="bd" data-a="wish" data-v="${v.id}" aria-label="${esc(v.t)}"><i class="fm" style="animation-delay:-${(v.t.length % 7) * 0.2}s"></i><img src="img/candle.webp" alt="" style="height:${h}px"></button><button class="nm" data-a="wish" data-v="${v.id}">${esc(v.t)}</button></div>`;
      })
      .join('') +
      '<div class="cd off"><button class="bd" data-a="wish" aria-label="Light a wish"><img src="img/candle.webp" alt="" style="height:186px"></button><button class="nm" data-a="wish">light a wish</button></div>',
  );
  $('where').textContent = local
    ? 'Saved in this browser only. Save a copy now and then.'
    : 'Saved privately to your account.';
}
