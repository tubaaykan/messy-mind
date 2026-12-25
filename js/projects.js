const psrc = (v) =>
    /^[\w-]+$/.test(v || '') ? '/_blob/' + v : /^data:image\/jpeg;base64,[\w+/=]+$/.test(v || '') ? v : '',
  pst = (p, i) =>
    `--s:url(img/s${[0, 1, 2].includes(p.sc) ? p.sc : i % 3}.webp);--tw:${hexOk(p.tw) || ['#a92e26', '#1f6f78', '#4d6b24', '#e3b23c'][i % 4]}`;
let pOpen = null;
function dProj() {
  const A = T(),
    ps = all('p');
  if (pOpen && S[pOpen]?.k !== 'p') pOpen = null;
  H(
    'projs',
    ps
      .map(
        (p, i) =>
          `<div class="pj${pOpen === p.id ? ' on' : ''}${ld(p.id)}" data-drop="g:${p.id}" style="${pst(p, i)}"><button class="roll" data-d="p:${p.id}" data-a="roll" data-v="${p.id}" aria-expanded="${pOpen === p.id}"><i></i><span class="tg">${esc(p.t)}</span></button></div>`,
      )
      .join('') +
      `<div class="pj mk" style="--s:url(img/s2.webp)"><button class="roll" data-a="newproj"><i></i><span class="tg">+ new scroll</span></button></div>`,
  );
  $('pgrid').classList.toggle('op', !!pOpen);
  const i = ps.findIndex((p) => p.id === pOpen),
    p = ps[i];
  if (!p) return H('unroll', '');
  const a = A.filter((t) => t.pid === p.id && inL(t)),
    d = a.filter((t) => t.done).length,
    src = psrc(p.img),
    lk = p.links || [];
  H(
    'unroll',
    `<div class="usheet" style="${pst(p, i)}" data-drop="g:${p.id}"><i class="ur"></i><button id="ucl" data-a="roll" data-v="${p.id}" aria-label="Roll it up">×</button><div class="ub"><div><div class="uc"><h3>${esc(p.t)}</h3><p class="mut" style="margin-top:8px">${a.length ? `${d} of ${a.length} done` : 'no steps yet'}${p.due ? ', due ' + nice(p.due) : ''}</p>${src ? `<button class="ph" data-a="zoom" aria-label="Look at the picture"><img src="${src}" alt=""></button>` : assets || local ? `<label class="ph" data-nd>add a picture<input type="file" accept="image/*" data-pic="${p.id}"></label>` : ''}${boxes(p.id, a, 'Drop a step here')}${lk.length ? `<div class="lks">${lk.map((l, j) => (/^https?:\/\//i.test(l.u) ? `<span class="lk"><a href="${esc(l.u)}" target="_blank" rel="noopener noreferrer">${esc(l.t)}</a><button class="x" data-a="unlink" data-v="${p.id}|${j}" aria-label="Remove link ${esc(l.t)}">×</button></span>` : '')).join('')}</div>` : ''}<div class="tools"><button class="txt" data-a="addstep" data-v="${p.id}">add steps</button><button class="txt" data-a="link" data-v="${p.id}">add a link</button><button class="txt" data-a="cell" data-v="${p.id}|">add a section</button><button class="txt" data-a="twine" data-v="${p.id}">twine and paper</button>${src ? `<label data-nd class="txt" style="position:relative;color:inherit;padding-top:12px;cursor:pointer">change picture<input type="file" accept="image/*" data-pic="${p.id}" style="position:absolute;inset:0;opacity:0;min-height:0"></label>` : ''}<button class="txt" data-a="proj" data-v="${p.id}">name or remove</button></div></div></div></div><i class="ur"></i></div>`,
  );
}
const shrink = async (f, mx) => {
  const b = await createImageBitmap(f),
    k = Math.min(1, mx / Math.max(b.width, b.height)),
    c = document.createElement('canvas');
  c.width = b.width * k;
  c.height = b.height * k;
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(b, 0, 0, c.width, c.height);
  if (local) return c.toDataURL('image/jpeg', 0.72);
  toast('Hanging the picture…');
  return (await assets.upload(await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85)))).id;
};
async function snap(f) {
  if (!f) return;
  try {
    const v = await shrink(f, local ? 420 : 1000),
      k = dsel;
    setDay(
      { st: [...(day(k).st || []), { k: '@' + v, x: 0.5, y: 0.45, r: Math.round(Math.random() * 12 - 6) }] },
      k,
    );
    $('toast').hidden = true;
    draw();
  } catch (e) {
    toast(e?.code === 'unsupported_type' ? e.message : 'That picture didn’t work. Try a JPG or PNG.');
  }
}
async function picture(id, f) {
  if (!f || !S[id]) return;
  try {
    const b = await createImageBitmap(f),
      k = Math.min(1, (local ? 480 : 1200) / Math.max(b.width, b.height)),
      c = document.createElement('canvas');
    c.width = b.width * k;
    c.height = b.height * k;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(b, 0, 0, c.width, c.height);
    const old = S[id].img;
    if (local) put(id, { img: c.toDataURL('image/jpeg', 0.75) });
    else {
      toast('Hanging the picture…');
      const r = await assets.upload(await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85)));
      put(id, { img: r.id });
      if (old) assets.delete(old).catch(() => {});
    }
    landed = id;
    $('toast').hidden = true;
    draw();
  } catch (e) {
    toast(e?.code === 'unsupported_type' ? e.message : 'That picture didn’t work. Try a JPG or PNG.');
  }
}
