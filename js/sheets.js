/* sheets */
let pt = null;
let onOk,
  addRow = null;
function sheet(t, b, ok, rm, label = 'Save') {
  document.body.append($('toast'));
  addRow = null;
  $('dlg').classList.remove('wide');
  $('dlg').innerHTML =
    `<form><h3>${t}</h3>${b}${dict && b.includes('class="say"') ? '<p id="dlive" aria-live="polite">Tap a microphone and talk.</p>' : ''}<button class="go">${label}</button><div class="row"><button type="button" class="g" data-a="close">Cancel</button>${rm ? '<button type="button" class="g" data-a="rm">Let go</button>' : ''}</div></form>`;
  onOk = ok;
  $('dlg')._rm = rm;
  $('dlg').showModal();
  if (!calm && pt) {
    const q = $('dlg').getBoundingClientRect();
    $('dlg').style.transformOrigin = `${pt[0] - q.left}px ${pt[1] - q.top}px`;
    $('dlg').animate(
      [
        { transform: 'scale(.05) rotate(-20deg)' },
        { transform: 'scale(1.03) rotate(1deg)', offset: 0.75 },
        { transform: 'none' },
      ],
      { duration: 420, easing: 'ease-out' },
    );
  }
}
$('dlg').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = onOk;
  if (f.stay) return void f();
  document.body.append($('toast'));
  $('dlg').close();
  f();
  draw();
});
$('dlg').addEventListener('click', (e) => {
  if (e.target === $('dlg') && !unsaved()) $('dlg').close();
});
$('dlg').addEventListener('cancel', (e) => {
  if (unsaved()) {
    e.preventDefault();
    toast('Nothing is lost yet. Save it, or press Cancel.');
  }
});
$('dlg').addEventListener('close', () => document.body.append($('toast')));
const unsaved = () =>
  [...$('dlg').querySelectorAll('input:not([type]),input[maxlength],textarea')].some(
    (e) => e.value.trim() && e.value !== e.defaultValue,
  );
const MIC = (i, l) =>
    dict
      ? `<button type="button" class="say" data-a="say" data-v="${i}" aria-label="Speak: ${l}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11q0 7 7 7t7-7M12 18v4"/></svg></button>`
      : '',
  F = (i, l, v = '', a = '') =>
    /type=/.test(a) || /decimal/.test(a)
      ? `<label>${l}<input id="${i}" value="${esc(v)}" ${a}></label>`
      : `<div class="sf"><label for="${i}">${l}<input id="${i}" value="${esc(v)}" ${a}></label>${MIC(i, l)}</div>`,
  V = (i) => $(i).value.trim(),
  num = (i, d = 0) => {
    const n = parseFloat(V(i).replace(',', '.'));
    return Number.isFinite(n) && n >= 0 ? n : d;
  };
function writeTasks() {
  const where = [];
  for (const g of [...drawers(), ...all('p').map((p) => p.id)]) {
    const n = GN[g] || S[g]?.k === 'w' ? nm(g) : 'Project: ' + nm(g);
    where.push([g, n]);
    cells(g).forEach((c) => where.push([g + '|' + c.id, n + ' / ' + c.t]));
  }
  let n = 0;
  const row = () => {
    const i = n++;
    return `<div class="tr"><div class="row"><input class="ti" id="w${i}" aria-label="Task" maxlength="140" placeholder="${i ? 'and…' : 'What needs doing?'}" autocomplete="off">${MIC('w' + i, 'task')}</div><div class="op"><select aria-label="Where">${where.map((x) => `<option value="${x[0]}">${esc(x[1])}</option>`).join('')}</select><input type="date" aria-label="Day"><input type="time" aria-label="Time"><label><input type="checkbox">calendar</label></div></div>`;
  };
  sheet(
    'To do',
    `<div id="rows">${row()}${row()}${row()}</div><button type="button" class="txt" id="more" style="justify-self:start">another line</button>`,
    () => {
      let c = 0;
      document.querySelectorAll('#rows .tr').forEach((e, i) => {
        const t = e.querySelector('.ti').value.trim();
        if (!t) return;
        const [g, cp] = e.querySelector('select').value.split('|'),
          h = un(e.querySelector('[type=time]').value),
          C0 = e.querySelector('[type=checkbox]').checked ? 1 : 0,
          d = okDate(e.querySelector('[type=date]').value) || (h != null || C0 ? key() : null),
          id = mk('t', { t, g: 'week', o: Date.now() + i });
        moveTo(id, g, Date.now() + i, cp || null);
        put(id, { C: C0, L: 1, ...(d ? { date: d, h } : {}) });
        op[grp({ id, ...S[id] })] = 1;
        landed = id;
        gsync(id);
        c++;
      });
      if (c) toast(c + (c > 1 ? ' tasks' : ' task') + ' put away');
    },
    null,
    'put them away',
  );
  $('dlg').classList.add('wide');
  const more = () => {
    $('rows').insertAdjacentHTML('beforeend', row());
    return $('w' + (n - 1));
  };
  addRow = more;
  $('more').onclick = () => more().focus();
  $('rows').onkeydown = (e) => {
    if (e.key === 'Enter' && e.target.matches('.ti')) {
      e.preventDefault();
      const a = [...document.querySelectorAll('.ti')],
        i = a.indexOf(e.target);
      (a[i + 1] || more()).focus();
    }
  };
  $('rows').onchange = (e) => {
    if (e.target.matches('[type=time]') && e.target.value)
      e.target.parentElement.querySelector('[type=checkbox]').checked = true;
  };
  $('w0').focus();
}
function editTask(id, seed = {}) {
  const t = S[id] || { g: 'week', L: 1, C: 0, ...seed },
    nw = t.g === 'new',
    g = nw
      ? t.dw && S[t.dw]
        ? t.dw
        : t.g2 === 'project'
          ? all('p').find((p) => p.t === t.pn)?.id || 'new'
          : t.g2 || 'week'
      : grp({ id, ...t });
  if (t.type)
    return sheet(
      'Fix it',
      F('f1', 'What', t.t, 'required'),
      () => put(id, { t: V('f1') }),
      () => kill(id),
    );
  const opt = [];
  for (const x of [...drawers().map((x) => [x, nm(x)]), ...all('p').map((p) => [p.id, 'Project: ' + p.t])]) {
    opt.push([x[0], x[1]]);
    cells(x[0]).forEach((c) => opt.push([x[0] + '|' + c.id, x[1] + ' / ' + c.t]));
  }
  opt.push(['new', 'New project…']);
  const sel = cells(g).some((c) => c.id === t.cp) ? g + '|' + t.cp : g,
    CK = (i, l, v) =>
      `<label style="display:flex;gap:10px;align-items:center;flex:1"><input type="checkbox" id="${i}" ${v ? 'checked' : ''} style="width:24px;min-height:24px;margin:0;accent-color:var(--ink)">${l}</label>`;
  sheet(
    id ? 'Edit' : 'Write a task',
    F('f1', 'What', t.t, 'required maxlength="140"') +
      `<label>Which drawer<select id="fg">${opt.map((x) => `<option value="${x[0]}" ${x[0] === sel ? 'selected' : ''}>${esc(x[1])}</option>`).join('')}</select></label><label id="fpl" ${g === 'new' ? '' : 'hidden'}>Project name<input id="fp" value="${esc(t.pn)}"></label><div class="row"><div class="g">${F('f2', 'Day', t.date, 'type="date"')}</div><div class="g">${F('f3', 'Time', t.h != null ? hm(t.h) : '', 'type="time"')}</div></div><div class="row"><div class="g">${F('f4', 'Minutes, if you know', t.dur ? Math.round(t.dur * 60) : '', 'type="number" min="5" max="1080"')}</div><label class="g">Priority<select id="f5"><option value="0">Normal</option><option value="3" ${t.pr >= 3 ? 'selected' : ''}>Important</option></select></label></div><div class="row">${CK('fL', 'in the drawer', inL(t))}${CK('fC', 'in the calendar', nw ? t.C : inC(t))}</div>`,
    () => {
      const [gg, cc] = $('fg').value.split('|'),
        h = un(V('f3')),
        m = num('f4'),
        C = $('fC').checked ? 1 : 0,
        Lx = $('fL').checked || !C ? 1 : 0,
        o = {
          t: V('f1'),
          date: okDate(V('f2')) || (h != null || C ? key() : null),
          h,
          dur: m ? m / 60 : null,
          pr: +$('f5').value,
          C,
          L: Lx,
          cp: cc || null,
        };
      if (nw)
        return put(id, {
          ...o,
          dw: S[gg]?.k === 'w' ? gg : null,
          g2: gg === 'new' || S[gg]?.k === 'p' ? 'project' : GN[gg] ? gg : 'week',
          pn: gg === 'new' ? V('fp') || o.t : S[gg]?.k === 'p' ? S[gg].t : null,
        });
      const pid = gg === 'new' ? mk('p', { t: V('fp') || o.t }) : S[gg]?.k === 'p' ? gg : null,
        dw = S[gg]?.k === 'w' ? gg : null,
        was = grp({ id, ...t }),
        n = { ...o, pid, dw, g: pid || dw ? 'week' : gg };
      if (GN[gg] && gg !== was && o.date === (t.date || null) && !C) {
        if (gg === 'today') n.date = key();
        else n.date = n.h = null;
      }
      const i = id || mk('t', {});
      put(i, n);
      op[grp({ id: i, ...S[i] })] = 1;
      landed = i;
      gsync(i);
    },
    id && (() => kill(id)),
  );
  $('fg').onchange = () => ($('fpl').hidden = $('fg').value !== 'new');
}
