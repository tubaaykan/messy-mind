const simple = (k, id, t, fs) =>
  sheet(
    id ? 'Edit' : t,
    fs.map((f, i) => F('f' + i, f[1], S[id]?.[f[0]] ?? f[3] ?? '', f[2] || '')).join(''),
    () => {
      const o = {};
      fs.forEach((f, i) => (o[f[0]] = /number/.test(f[2]) ? num('f' + i) : V('f' + i)));
      if (k === 'b') {
        o.n = Math.max(1, o.n);
        o.p = Math.min(o.n, o.p);
      }
      if (k === 'p') o.due = okDate(o.due);
      id ? put(id, o) : (landed = mk(k, o));
    },
    id && (() => A.kill(id)),
  );
const toOf = (t) =>
  t.type === 'project' || t.g2 === 'project'
    ? document.querySelector('#nav [data-v=proj]')
    : t.C && !t.L
      ? document.querySelector('#nav [data-v=week]')
      : document.querySelector(
          `.dr[data-g="${t.dw && S[t.dw] ? t.dw : t.date ? grp(t) : t.g2 || 'week'}"] .front`,
        );
const byD = (v) =>
    [...document.querySelectorAll('[data-d]')].find(
      (e) => e.dataset.d.slice(2) === v && e.getClientRects().length,
    ),
  setCells = (g, l) => setSet({ div: { ...(set().div || {}), [g]: l } });
const A = {
  ...ACC,
  skip: () => $('s-mind').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }),
  tab: (v) => {
    if (pOpen && v !== 'proj' && innerWidth < 900) {
      pOpen = null;
      draw();
    }
    $('s-' + v).scrollIntoView({ behavior: dr || calm ? 'auto' : 'smooth' });
    if (v === 'week') range(cur);
  },
  mic: () => mic(),
  say: (v) => mic(v),
  mode: (v, b) => void run(v, b),
  break: () => void coffeeBreak(),
  drain: () => void drain(),
  zoom: (v, b) => zoom(b),
  data: () =>
    sheet(
      'Your things',
      `<p>${me ? 'Everything you write is kept in your account, with a copy in this browser.' : local ? 'Everything you write is kept in this browser, on this device. Clearing the browser’s data clears it too, so save a copy now and then.' : 'Everything you write is kept privately in your Claude account. The person who made this page can’t read it.'}</p>${canSave() ? '<button type="button" class="tape" data-a="copy">save a copy</button><button type="button" class="tape" data-a="ics">calendar file</button><p class="mut">The calendar file opens in Google, Apple and Outlook calendars.</p>' : ''}<label class="tape gr" style="position:relative;cursor:pointer;color:#231a14">open a copy<input type="file" accept=".json,application/json" data-copy="1" style="position:absolute;inset:0;opacity:0"></label><button type="button" class="txt" data-a="wipe">erase everything</button>`,
      () => {},
      null,
      'done',
    ),
  copy: async () => {
    if (
      await save(
        'messy-mind-' + key() + '.json',
        JSON.stringify({ app: 'messy-mind', v: 1, data: S }),
        'application/json',
      )
    )
      toast('Copy saved');
  },
  ics: async () => {
    if (!T().some((t) => inC(t) && !t.done)) return toast('Nothing in the calendar yet');
    if (await save('messy-mind.ics', calendarFile(), 'text/calendar')) toast('Calendar file saved');
  },
  wipe: () =>
    sheet(
      'Erase everything?',
      '<p>Tasks, projects, diary, moods, chains and wishes. You get a few seconds to undo it.</p>',
      wipe,
      null,
      'erase it all',
    ),
  about: () =>
    sheet(
      'Good to know',
      `<h4>What is this?</h4><p>Messy Mind is a planner for heads that are too full. Talk or type, and your thoughts become tasks, calendar days or a diary page.</p><h4>Where is my stuff?</h4><p>${me ? `In your account, in ${CLOUD.place}, with a copy in this browser. Other visitors can’t see it. Whoever runs this site could open the database, so don’t keep passwords here.` : local ? 'In this browser only. No tracking, no cookies.' : 'In your own Claude account, privately. No tracking.'}</p><h4>What happens to my voice?</h4><p>${window.claude?.use ? 'Claude turns it into text. Recordings aren’t kept by this page. To tidy up what you said, the text is sent to Claude.' : 'Your browser turns it into text. Chrome and Safari may use Google’s or Apple’s speech service for that. This page never keeps a recording.'}</p>${window.claude?.use ? '' : `<h4>Who else is involved?</h4><p>GitHub hosts this page and sees your IP address, as any host does. ${canJoin() ? 'If you make an account, Supabase keeps your name, a scrambled password and what you write, in Frankfurt. To stop abuse, a scrambled form of your IP address is kept for a day or so. No email address is asked for. “Delete my account” removes all of it at once.' : ''}</p>`}<h4>How do I move things?</h4><p>With a mouse, drag. On a phone, hold for a moment, then drag. Drop anything on the basket to let it go.</p>`,
      () => {},
      null,
      'got it',
    ),
  example: () => {
    $('dump').value =
      lang() === 'tr'
        ? 'Yarın 15:00’te Elif’le kahve, ödevi bitir, süt al, cuma dişçi'
        : 'Coffee with Sam tomorrow at 15:00, finish the essay, buy milk, dentist on Friday';
    $('try').hidden = true;
    $('dump').focus();
  },
  drawer: (v, b) => {
    op[v] = op[v] ? 0 : 1;
    b.parentElement.classList.toggle('open', !!op[v]);
    b.setAttribute('aria-expanded', !!op[v]);
    $('cab')._h = null;
    navigator.vibrate?.(8);
  },
  roll: (v) => {
    const o = pOpen === v;
    pOpen = o ? null : v;
    draw();
    if (!o && !calm) {
      const u = document.querySelector('.ub');
      if (u) {
        u.animate([{ gridTemplateRows: '0fr' }, { gridTemplateRows: '1fr' }], {
          duration: 900,
          easing: 'cubic-bezier(.3,.9,.3,1)',
        });
        $('unroll').firstChild.animate(
          [
            { transform: 'translateX(-60px) rotate(-5deg)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 350 },
        );
      }
    }
  },
  sw: (v, b) => {
    const p = b.closest('.pick');
    p.dataset.c = v;
    p.querySelectorAll('.sw').forEach((x) => x.setAttribute('aria-pressed', x === b));
  },
  hs: (v, b) => {
    b.parentElement.dataset.h = v;
    [...b.parentElement.children].forEach((x) => x.setAttribute('aria-pressed', x === b));
  },
  drawered: (v) => {
    const d = v ? dst(v) : { c: PALC[(all('w').length * 2 + 4) % 10], h: 'ring' };
    sheet(
      v ? nm(v) : 'Build a drawer',
      (GN[v]
        ? ''
        : F(
            'f1',
            'What goes on the label',
            v ? S[v].t : '',
            'required maxlength="22" placeholder="Urgent, Timeless…"',
          )) +
        `<div><p class="mut" style="margin-bottom:8px">Paint</p>${PICK('pc', d.c)}</div><div><p class="mut" style="margin-bottom:8px">Handle</p><div class="hs" id="ph" data-h="${d.h}">${Object.keys(
          HND,
        )
          .map(
            (h) =>
              `<button type="button" data-a="hs" data-v="${h}" aria-label="${h}" aria-pressed="${h === d.h}" style="background-image:url(img/h_${h}.webp)"></button>`,
          )
          .join('')}</div></div>`,
      () => {
        const c = $('pc').dataset.c,
          h = $('ph').dataset.h;
        let i = v;
        if (!v) {
          i = mk('w', { t: V('f1') });
          op[i] = 1;
          landed = i;
        } else if (!GN[v]) put(v, { t: V('f1') });
        setSet({ dst: { ...(set().dst || {}), [i]: { c, h } } });
      },
      v && !GN[v] && (() => A.dropDrawer(v)),
    );
  },
  twine: (v) => {
    const i = all('p').findIndex((p) => p.id === v),
      p = S[v];
    sheet(
      'Twine and paper',
      `<div><p class="mut" style="margin-bottom:8px">Twine</p>${PICK('pc', hexOk(p.tw) || ['#a92e26', '#1f6f78', '#4d6b24', '#e3b23c'][i % 4])}</div><div><p class="mut" style="margin-bottom:8px">Paper</p><div class="hs" id="ph" data-h="${p.sc ?? i % 3}">${[0, 1, 2].map((h) => `<button type="button" data-a="hs" data-v="${h}" aria-label="Paper ${h + 1}" aria-pressed="${h === (p.sc ?? i % 3)}" style="background-image:url(img/s${h}.webp);width:30%"></button>`).join('')}</div></div>`,
      () => put(v, { tw: $('pc').dataset.c, sc: +$('ph').dataset.h }),
    );
  },
  link: (v) =>
    sheet(
      'Add a link',
      F('f1', 'Link', '', 'required inputmode="url" placeholder="claude.ai/…"').replace(
        /<button type="button" class="say".*?<\/button>/s,
        '',
      ) + F('f2', 'What to call it', '', 'maxlength="40"'),
      () => {
        let u = V('f1');
        if (!/^[a-z]+:/i.test(u)) u = 'https://' + u;
        try {
          u = new URL(u);
          if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) throw 0;
        } catch {
          return toast('That doesn’t look like a web link');
        }
        put(v, {
          links: [...(S[v].links || []), { u: u.href, t: V('f2') || u.hostname.replace(/^www\./, '') }],
        });
      },
    ),
  unlink: (v) => {
    const [p, i] = v.split('|'),
      l = S[p].links;
    put(p, { links: l.filter((_, j) => j !== +i) });
    toast('Link removed', () => {
      put(p, { links: l });
      draw();
    });
  },
  paint: () => {
    const th = set().th || {},
      sel = (id, l, v) =>
        `<label>${l}<select id="${id}">${Object.entries(FNT)
          .map(([k, f]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${f[0]}</option>`)
          .join('')}</select></label>`;
    sheet(
      'Paint box',
      [...Object.entries(GR).map(([k, g]) => [k, g[0] + ' page', g[1]]), ['cover', 'Diary cover', '#7a3a24']]
        .map(
          (x) =>
            `<details><summary style="padding:9px 0;cursor:pointer;font-weight:700"><i style="display:inline-block;width:24px;height:24px;vertical-align:-6px;margin:0 10px 0 6px;background:${hexOk(th[x[0]]) || x[2]};border:2px solid #231a14"></i>${x[1]}</summary>${PICK('c-' + x[0], hexOk(th[x[0]]) || x[2])}</details>`,
        )
        .join('') +
        sel('f1', 'Headlines', set().hf || 'slab') +
        sel('f2', 'Everything else', set().bf || 'type') +
        '<p class="mut">Drawers and scrolls have their own colours: open one and look for “paint” or “twine”.</p><button type="button" class="txt" data-a="unpaint">put the first colours back</button>',
      () => {
        const o = {};
        for (const k of [...Object.keys(GR), 'cover']) {
          const c = $('c-' + k).dataset.c,
            d = k === 'cover' ? '#7a3a24' : GR[k][1];
          if (c !== d) o[k] = c;
        }
        setSet({ th: o, hf: $('f1').value, bf: $('f2').value });
      },
    );
  },
  unpaint: () => {
    const o = { th: set().th || {}, hf: set().hf || null, bf: set().bf || null };
    setSet({ th: {}, hf: null, bf: null });
    $('dlg').close();
    toast('First colours are back', () => {
      setSet(o);
      draw();
    });
  },
  stick: (v) =>
    setDay(
      {
        st: [
          ...page(),
          {
            k: v,
            x: 0.15 + Math.random() * 0.6,
            y: 0.35 + Math.random() * 0.35,
            r: Math.round(Math.random() * 24 - 12),
          },
        ],
      },
      dsel,
    ),
  turnsk: (v) =>
    setDay({ st: page().map((k, i) => (i === +v ? { ...k, r: ((+k.r || 0) + 15) % 360 } : k)) }, dsel),
  shut: () => {
    book = false;
  },
  dropDrawer: (v) => {
    kill(v, 'Drawer taken out. Its cards went back to the first three.');
  },
  cell: (v) => {
    const [g, c] = v.split('|'),
      l = cells(g),
      x = l.find((x) => x.id === c);
    sheet(
      x ? 'This section' : 'Divide ' + nm(g),
      F('f1', 'Section name', x?.t, 'required maxlength="22" placeholder="Health, Academy…"'),
      () => {
        setCells(
          g,
          x ? l.map((y) => (y.id === c ? { ...y, t: V('f1') } : y)) : [...l, { id: uid(), t: V('f1') }],
        );
        op[g] = 1;
      },
      x &&
        (() => {
          setCells(
            g,
            l.filter((y) => y.id !== c),
          );
          draw();
          toast('Divider out', () => {
            setCells(g, l);
            draw();
          });
        }),
    );
  },
  flag: (v) => {
    const [id, f] = v.split('|'),
      t = S[id],
      n = { L: inL(t) ? 1 : 0, C: t.C ? 1 : 0 };
    n[f] = n[f] ? 0 : 1;
    if (!n.L && !n.C) n[f === 'L' ? 'C' : 'L'] = 1;
    if (n.C && !t.date) n.date = key();
    put(id, n);
  },
  kill: (v, b) => {
    const t = S[v];
    if (t?.k === 't' && t.g !== 'new' && b) {
      const wk = !!b.closest('#s-week');
      if (inC(t) && inL(t)) {
        const o = { C: t.C ?? null, L: t.L ?? null };
        if (!wk) rip(b.closest('.task'));
        put(v, wk ? { C: 0 } : { L: 0, C: 1 });
        gsync(v);
        draw();
        return toast(
          wk ? 'Off the calendar. Still in the drawer.' : 'Out of the drawer. Still in the calendar.',
          () => {
            put(v, o);
            gsync(v);
            draw();
          },
        );
      }
    }
    if (t?.k === 'p')
      T()
        .filter((x) => x.pid === v)
        .forEach((x) => put(x.id, { pid: null }));
    rip(b?.closest('.task,.scrap,.hb') || byD(v));
    kill(v);
  },
  keep: (v, b) => {
    fly(b.closest('.scrap'), toOf(S[v]));
    return keep(v).then(draw);
  },
  keepall: async () => {
    const n = all('t').filter((t) => t.g === 'new');
    n.forEach((t, i) => fly(byD(t.id), toOf(t), i * 110));
    for (const t of n) await keep(t.id);
    draw();
    toast(`${n.length} put away`);
  },
  edit: (v) => editTask(v),
  newtask: () => writeTasks(),
  newproj: () => A.proj(),
  proj: (v) =>
    v
      ? simple('p', v, 'New project', [
          ['t', 'Name', 'required maxlength="60"'],
          ['due', 'Deadline, if there is one', 'type="date"'],
        ])
      : sheet(
          'New project',
          F('f0', 'Name', '', 'required maxlength="60"') +
            `<div class="sf"><label for="f2">First steps, separated by commas<textarea id="f2" rows="3"></textarea></label>${MIC('f2', 'first steps')}</div>` +
            F('f1', 'Deadline, if there is one', '', 'type="date"'),
          () => {
            const id = mk('p', { t: V('f0'), due: okDate(V('f1')) });
            steps(id, V('f2'));
            pOpen = id;
            landed = id;
          },
        ),
  addstep: (v) =>
    sheet(
      'Add steps',
      `<div class="sf"><label for="f1">One or more, separated by commas<textarea id="f1" rows="3" required></textarea></label>${MIC('f1', 'steps')}</div>`,
      () => steps(v, V('f1')),
    ),
  tick: (v) => {
    const t = S[v];
    put(v, { done: t.done ? null : key() });
    landed = v;
    navigator.vibrate?.(12);
  },
  wk: (v) => {
    cur = +v ? add(cur, +v * wn()) : key();
    range(cur);
    if (wn() === 3) range(add(cur, 2));
  },
  dayv: (v) => {
    one = !(one && cur === v);
    cur = v;
  },
  gcal: () => {
    const n = !set().gcal;
    setSet({ gcal: n });
    gerr = '';
    if (n) {
      seen = {};
      catchUp();
    } else G = [];
  },
  gdel: (v) => dropG(v),
  gev: (v) => {
    const e = G.find((e) => e.id === v);
    sheet(
      esc(e.t),
      `<p>${nice(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}${e.h != null ? ', ' + hm(e.h) + ' to ' + hm(e.h + e.dur) : ''}</p><p class="mut">${e.own ? 'Hold and drag it to move it in Google Calendar.' : 'This one has guests, spans days or isn’t yours, so it stays where it is.'}</p>`,
      () => {},
      () => dropG(v),
      'ok',
    );
  },
  habit: (v) => simple('h', v || null, 'Start a chain', [['t', 'Habit', 'required maxlength="30"']]),
  punch: (v, b) => {
    const [h, k] = v.split('|'),
      o = day(k).done?.[h];
    if (o && !calm) {
      const s = b.querySelector('img'),
        q = s.getBoundingClientRect(),
        e = s.cloneNode(true);
      e.style.cssText = `position:fixed;z-index:60;left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px;pointer-events:none;overflow:visible`;
      document.body.append(e);
      e.animate([{ transform: 'none' }, { transform: 'translateY(80vh) rotate(300deg)' }], {
        duration: 900,
        easing: 'ease-in',
      }).onfinish = () => e.remove();
    }
    setDay({ done: { ...day(k).done, [h]: o ? 0 : 1 } }, k);
    if (!o) landed = h;
    navigator.vibrate?.(15);
  },
  inc: (v, b) => {
    const [k, n] = v.split('|');
    setDay({ [k]: Math.max(0, (day()[k] || 0) + +n) });
    if (+n > 0 && !calm)
      setTimeout(() =>
        document
          .querySelector(`[data-v="${v}"] img`)
          ?.animate(
            k === 'coffee'
              ? [
                  { transform: 'none' },
                  { transform: 'rotate(-24deg) translateY(-12px)' },
                  { transform: 'none' },
                ]
              : [{ transform: 'none' }, { transform: 'translateY(-34px)' }, { transform: 'none' }],
            { duration: 450, easing: 'ease-out' },
          ),
      );
  },
  mood: (v) => addMood(+v),
  msel: (v) => {
    msel = v;
  },
  delmood: (v) => {
    const o = moods(msel),
      k = msel;
    setDay({ moods: o.filter((_, i) => i !== +v), mood: null }, k);
    toast('Taken down', () => {
      setDay({ moods: o }, k);
      draw();
    });
  },
  book: () => {
    book = true;
  },
  bk: (v) => {
    dsel = add(dsel, +v);
    turn = 1;
  },
  bday: (v) => {
    dsel = v;
    turn = 1;
  },
  wish: (v) =>
    v
      ? sheet(
          'This wish',
          F('f1', 'Wish', S[v].t, 'required maxlength="70"') +
            F('f2', 'Next small step', S[v].s, 'maxlength="90"') +
            `<button type="button" class="txt" data-a="step" data-v="${v}">put the step in Today</button>`,
          () => put(v, { t: V('f1'), s: V('f2') }),
          () => A.blow(v),
          'Save',
        )
      : simple('v', null, 'Light a wish', [
          ['t', 'Wish', 'required maxlength="70"'],
          ['s', 'Next small step, if you know it', 'maxlength="90"'],
        ]),
  blow: (v) => {
    const e = byD(v)?.querySelector('.fm');
    if (e && !calm) {
      const [x, y] = ctr(e);
      for (let i = 0; i < 9; i++) {
        const s = document.createElement('i');
        s.className = 'smk';
        s.style.left = x - 6 + 'px';
        s.style.top = y + 'px';
        document.body.append(s);
        s.animate(
          [
            { transform: 'none', opacity: 0.8 },
            { transform: `translate(${Math.sin(i * 2) * 34}px,-150px) scale(3.5)`, opacity: 0 },
          ],
          { duration: 1500, delay: i * 90, easing: 'ease-out', fill: 'backwards' },
        ).onfinish = () => s.remove();
      }
    }
    kill(v, 'Blown out');
  },
  step: (v) => {
    const s = V('f2') || S[v].s || S[v].t;
    $('dlg').close();
    return keep(mk('t', { t: s, g: 'new' }), 'today').then(() => {
      draw();
      toast('It’s in the Today drawer');
    });
  },
  close: () => $('dlg').close(),
  rm: () => {
    const f = $('dlg')._rm;
    $('dlg').close();
    f();
  },
};
const steps = (id, s) =>
  s
    .split(/\n|,|;|\.\s|\.$|\s(?:sonra|ardından|and then|then)\s/i)
    .map((x) => x.trim().replace(/^(?:ve |sonra |and then |then |and )+/i, ''))
    .filter(Boolean)
    .slice(0, 30)
    .forEach((x, i) => mk('t', { t: up1(x), g: 'week', pid: id, L: 1, C: 0, o: Date.now() + i }));
const STILL = [
  'copy',
  'account',
  'codefile',
  'login',
  'join',
  'lost',
  'newpass',
  'leave',
  'ics',
  'about',
  'example',
  'data',
  'wipe',
  'paint',
  'twine',
  'link',
  'addstep',
  'proj',
  'newtask',
  'newproj',
  'close',
  'say',
  'sw',
  'hs',
  'paint',
  'tab',
  'mic',
  'skip',
  'break',
  'drain',
  'zoom',
  'drawer',
  'mode',
];
const act = (b) => {
  const a = b.dataset.a;
  if (!ready && !STILL.includes(a)) return toast('One moment, still opening');
  A[a](b.dataset.v, b);
  if (!STILL.includes(a)) draw();
};
document.addEventListener(
  'click',
  (e) => {
    if (Date.now() - supp < 120 && !e.target.closest('dialog,#toast')) {
      supp = 0;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (e.clientX || e.clientY) pt = [e.clientX, e.clientY];
    const b = e.target.closest('[data-a]');
    if (b) act(b);
  },
  true,
);
document.addEventListener('input', (e) => {
  if (!ready) return;
  if (e.target.id === 'dump') $('try').hidden = true;
  if (e.target.id === 'note') setDay({ note: e.target.value }, dsel);
  if (e.target.type === 'color') {
    const p = e.target.closest('.pick');
    p.dataset.c = e.target.value;
    p.querySelectorAll('.sw').forEach((x) => x.setAttribute('aria-pressed', x === e.target.parentElement));
  }
  if (e.target.id === 'slp') {
    const v = +e.target.value;
    setDay({ sleepH: v });
    $('sky').firstChild.style.transform = `translateY(${(1 - Math.min(1, v / 9)) * 86}px)`;
    $('sky').nextElementSibling.textContent = v ? v.toLocaleString('en-GB') + 'h' : '–';
  }
});
document.addEventListener('change', (e) => {
  if (e.target.dataset.copy) return void openCopy(e.target.files[0]);
  if (e.target.id === 'lang' && ready) {
    setSet({ lang: e.target.value });
    if (ls1 !== 'idle') dict?.stop();
    return;
  }
  if (e.target.dataset.snap) snap(e.target.files[0]);
  if (e.target.dataset.pic) picture(e.target.dataset.pic, e.target.files[0]);
});
