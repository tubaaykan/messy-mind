const STK = ['apple', 'cup', 'moon', 'flame', 'brain', 'tape', 'cass', 'l0', 'l2', 'f4', 'f6', 'f13'],
  page = () => day(dsel).st || [];
let turn = 0;
function dBook() {
  $('book').classList.toggle('open', book);
  $('pages').inert = !book;
  if (document.activeElement?.id === 'note' && !force) return;
  const w = mon(dsel),
    ks = [0, 1, 2, 3, 4, 5, 6].map((i) => add(w, i));
  H(
    'pages',
    `<div class="pg0 pgL"><div class="row"><button class="arr" data-a="bk" data-v="-7" aria-label="Previous week"><svg viewBox="0 0 40 30"><path d="M37 16Q22 11 4 15M14 5L3 15l12 10"/></svg></button><h3 class="g" style="text-align:center;font-family:var(--type);font-weight:700">${nice(w, { day: 'numeric', month: 'short' })} – ${nice(ks[6], { day: 'numeric', month: 'short' })}</h3><button class="arr" data-a="bk" data-v="7" aria-label="Next week"><svg viewBox="0 0 40 30"><path d="M3 14q15 5 33 1M26 5l11 10-12 10"/></svg></button></div><div class="wl">${ks
      .map(
        (k) =>
          `<button class="dl" data-a="bday" data-v="${k}" aria-pressed="${k === dsel}"><b>${nice(k, { weekday: 'short', day: 'numeric' })}</b><span>${esc((day(k).note || '').replace(/^(sevgili günlük|dear diary|liebes tagebuch|querido diario|cher journal|caro diario|querido diário|lief dagboek)[,:]?\s*/i, '').slice(0, 60))}</span><i>${moods(
            k,
          )
            .slice(-3)
            .map((x) => `<span class="fc0">${face(x.m)}</span>`)
            .join('')}</i></button>`,
      )
      .join(
        '',
      )}</div><div class="tools" style="color:#231a14;padding:6px 4px"><button class="txt" data-a="shut">close the book</button></div></div><div class="pg0 pgR${turn ? ' turn' : ''}" data-drop="page" id="pgr"><div class="row"><h3 class="g">${nice(dsel, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>${MIC('note', 'diary')}</div><p id="nlive" aria-live="polite"></p><div class="wr"><textarea id="note" aria-label="Diary page" placeholder="…">${esc(day(dsel).note)}</textarea></div>${page()
      .map((k, i) => {
        const ph = k.k[0] === '@',
          u = ph ? psrc(k.k.slice(1)) : STK.includes(k.k) ? `img/${k.k}.webp` : '';
        return u
          ? `<button class="sk${ph ? ' po' : ''}" data-d="s:${i}" data-grip data-a="turnsk" data-v="${i}" aria-label="Sticker, tap to turn" style="left:${(+k.x || 0) * 100}%;top:${(+k.y || 0) * 100}%;rotate:${+k.r || 0}deg"><img src="${u}" alt="" draggable="false"></button>`
          : '';
      })
      .join(
        '',
      )}<div class="tray">${assets || local ? '<label>+ photo<input type="file" accept="image/*" data-snap="1"></label>' : ''}${STK.map((k) => `<button class="n0" data-d="n:${k}" data-grip data-a="stick" data-v="${k}" aria-label="Add sticker ${k}"><img src="img/${k}.webp" alt="" draggable="false"></button>`).join('')}</div></div>`,
  );
  turn = 0;
}
const mark = () =>
  document
    .querySelectorAll('#nav button')
    .forEach((b) =>
      b.dataset.v === tab ? b.setAttribute('aria-current', 'location') : b.removeAttribute('aria-current'),
    );
function draw() {
  dress();
  dMind();
  dProj();
  dWeek();
  dDay();
  dBook();
  accUI();
  landed = null;
}
