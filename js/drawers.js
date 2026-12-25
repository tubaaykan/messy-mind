const boxes = (g, ts, e) => {
  const cs = cells(g),
    has = (t) => cs.some((c) => c.id === t.cp);
  return `<div class="list" data-e="${e}">${ts
    .filter((t) => !has(t))
    .map(card)
    .join('')}</div>${
    cs.length
      ? `<div class="cps">${cs
          .map(
            (c) =>
              `<div class="cp" data-drop="c:${g}|${c.id}"><button class="cpt" data-nd data-a="cell" data-v="${g}|${c.id}">${esc(c.t)}</button><div class="list" data-e="">${ts
                .filter((t) => t.cp === c.id)
                .map(card)
                .join('')}</div></div>`,
          )
          .join('')}</div>`
      : ''
  }`;
};
function dMind() {
  const n = all('t').filter((t) => t.g === 'new'),
    A = T().filter(inL),
    raw = n.find((t) => t.raw)?.raw;
  $('lang').value = lang();
  $('try').hidden = !!Object.keys(S).some((k) => /^[tpw]-/.test(k)) || !!$('dump').value;
  H(
    'scraps',
    n.length
      ? `<div class="row" style="margin-top:54px"><h2 class="g">${n.length} on the desk</h2><button class="tape" data-a="keepall">keep all</button></div><p class="mut" style="margin-top:6px">Tap drawer or calendar to choose. A card can live in both.</p>${raw ? `<details class="mut" style="margin-top:8px"><summary>what you said</summary>${esc(raw)}</details>` : ''}<div id="desk">${n.map((t) => `<div class="scrap${ld(t.id)}" data-d="t:${t.id}"><div class="row"><button class="n" data-a="edit" data-v="${t.id}">${esc(t.t)}</button>${X(t.id, t.t)}</div><div class="wrap">${tags(t)}</div><div class="row" style="margin-top:8px;flex-wrap:wrap">${t.type ? '' : `<button class="fl" data-nd data-a="flag" data-v="${t.id}|L" aria-pressed="${inL(t)}">drawer</button><button class="fl" data-nd data-a="flag" data-v="${t.id}|C" aria-pressed="${!!t.C}">calendar</button>`}<span class="g"></span><button class="tape gr" data-nd data-a="keep" data-v="${t.id}">keep</button></div></div>`).join('')}</div>`
      : '',
  );
  H(
    'cab',
    drawers()
      .map((g) => {
        const T0 = A.filter((t) => grp(t) === g && (!t.done || t.done === key())),
          o = T0.filter((t) => !t.done);
        return `<div class="dr${op[g] ? ' open' : ''}" data-g="${g}" data-drop="g:${g}" style="${fst(g)}"><div class="in"><div>${boxes(g, T0, 'Empty. Drop something in.')}<div class="tools"><button class="txt" data-a="cell" data-v="${g}|">add a divider</button><button class="txt" data-a="drawered" data-v="${g}">paint, handle${GN[g] ? '' : ', name'}</button></div></div></div>${o
          .slice(0, 2)
          .map((t) => `<i class="slip" aria-hidden="true">${esc(t.t)}</i>`)
          .join(
            '',
          )}<button class="front" data-d="w:${g}" data-a="drawer" data-v="${g}" aria-expanded="${!!op[g]}"><span class="lab">${esc(nm(g))}</span><i class="knob"></i><span class="num">${o.length}</span></button></div>`;
      })
      .join('') + '<button class="slot" data-a="drawered">+ build another drawer</button>',
  );
}
