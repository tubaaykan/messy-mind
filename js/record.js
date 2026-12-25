let thinking = false;
async function run(mode, btn) {
  if (thinking) return;
  if (!ready) return toast('One moment, still opening');
  pol.delete('dump');
  if (ls1 !== 'idle' && mt === 'dump') {
    if (seg) seg.skip = true;
    try {
      await dict.stop();
    } catch {}
  }
  const raw = $('dump').value.trim();
  if (!raw) {
    toast('Say something first, or type it');
    return $('dump').focus();
  }
  thinking = true;
  document.body.classList.add('think');
  btn?.classList.add('dn');
  document.querySelectorAll('.modes .key').forEach((b) => (b.disabled = true));
  try {
    if (mode === 'diary') {
      let t,
        plain = false;
      try {
        if (!sample) throw 0;
        t = await diarize(raw, !!(day().note || '').trim());
      } catch {
        plain = true;
        t = homely(raw, !!(day().note || '').trim());
      }
      const k = key(),
        old = day(k).note || '';
      setDay(
        {
          note: old ? old.trimEnd() + '\n\n' + t : t,
          rawnote: [day(k).rawnote, raw].filter(Boolean).join('\n'),
        },
        k,
      );
      dsel = k;
      book = true;
      turn = 1;
      draw();
      $('s-diary').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
      quill(old, k);
      toast(plain ? 'In the diary, tidied up' : 'In the diary', () => {
        setDay({ note: old }, k);
        force = true;
        draw();
        force = false;
      });
    } else {
      let r;
      try {
        if (!sample) throw 0;
        r = await smart(raw, mode);
      } catch {
        r = byRules(raw, mode);
        if (sample) toast('Sorted without Claude this time. Check the cards.');
      }
      r.forEach((x, i) => mk('t', { ...x, g: 'new', o: Date.now() + i, raw: i ? null : raw }));
      draw();
      $('scraps').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    }
    if ($('dump').value.trim() === raw) $('dump').value = '';
  } finally {
    thinking = false;
    document.body.classList.remove('think');
    btn?.classList.remove('dn');
    document.querySelectorAll('.modes .key').forEach((b) => (b.disabled = false));
  }
}
let qn = 0;
function quill(old, k) {
  const me = ++qn;
  if (calm) return;
  const b = $('note'),
    full = b.value,
    n0 = old ? old.trimEnd().length : 0,
    t0 = performance.now() + 700,
    sp = Math.max(0.05, Math.min(0.4, (full.length - n0) / 4500));
  b.readOnly = true;
  const f = (t) => {
    if (!b.isConnected || me !== qn) return;
    const n = Math.max(n0, Math.min(full.length, n0 + Math.floor((t - t0) * sp)));
    b.value = full.slice(0, n);
    b.scrollTop = 1e6;
    if (n < full.length) requestAnimationFrame(f);
    else b.readOnly = false;
  };
  requestAnimationFrame(f);
}
$('say').onsubmit = (e) => e.preventDefault();

let dict = null,
  sample = null,
  ls1 = 'idle',
  mt = 'dump',
  seg = null,
  pn = 0;
const pol = new Map();
const micUI = () => {
  const on = ls1 === 'listening',
    me = mt === 'dump';
  document.body.classList.toggle('listen', on && me);
  $('rl').textContent = me && ls1 !== 'idle' ? (on ? 'stop' : 'wait…') : 'record';
  document.querySelectorAll('.say').forEach((b) => {
    const x = ls1 !== 'idle' && b.dataset.v === mt;
    b.classList.toggle('on', x && on);
    b.classList.toggle('wt', x && !on);
    b.setAttribute('aria-pressed', x);
  });
  $('hint').textContent =
    !me || ls1 === 'idle'
      ? pol.has('dump')
        ? 'Tidying up what you said…'
        : 'Talk, or type here. Then pick one.'
      : on
        ? 'Listening. Tap the tape to stop, or pick one below.'
        : ls1 === 'finishing'
          ? 'Catching your last words…'
          : 'Wait for it… opening the microphone.';
  const l = me ? null : live1();
  if (l && ls1 !== 'idle' && !l.dataset.h)
    l.textContent = on
      ? 'Listening. Tap the microphone again to stop.'
      : ls1 === 'finishing'
        ? 'Catching your last words…'
        : 'Wait for it… opening the microphone.';
};
const live1 = () => (mt === 'dump' ? $('live') : mt === 'note' ? $('nlive') : $('dlive')),
  say1 = (m, l = live1()) => {
    if (l) {
      l.textContent = m;
      delete l.dataset.h;
    }
  };
const open1 = (to) => {
  mt = to;
  const e = $(to);
  if (to === 'note') {
    qn++;
    e.value = day(dsel).note || '';
    e.readOnly = false;
  }
  seg = { to, base: e?.value || '', raw: '', k: dsel };
};
function mic(to = 'dump') {
  if (!dict) {
    $('dump').focus();
    $('hint').textContent = 'Type here, or use the microphone on your keyboard.';
    return;
  }
  if (ls1 !== 'idle') {
    if (mt === to) return void dict.stop();
    const s = seg;
    say1('');
    open1(to);
    void polish(s);
    return micUI();
  }
  open1(to);
  dict.start({ language: dict.web ? LANGS[lang()][1] : lang() }).catch((e) => {
    seg = null;
    if (e.code === 'stopped') return;
    if (e.code === 'not_granted') {
      dict = null;
      document.querySelectorAll('.say').forEach((b) => b.remove());
      $(to)?.focus();
    }
    const m =
      {
        not_granted: 'The microphone is switched off for this page. You can type instead.',
        unavailable: 'The microphone doesn’t know this language here. Pick another one, or type.',
        rate_limited: 'The microphone is busy. Try again in a moment.',
      }[e.code] || 'The microphone didn’t start. Tap it once more, or type.';
    toast(m);
  });
}
function wire(d) {
  dict = d;
  d.onPartial((e) => {
    const l = live1();
    if (!l) return;
    if (e.text) {
      l.textContent = e.text;
      l.dataset.h = 1;
    } else if (mt === 'dump') l.textContent = '';
  });
  d.onFinal((e) => {
    const b = $(mt);
    if (!b || !seg) return;
    seg.raw += (seg.raw ? (d.web && !/[.!?,…]$/.test(seg.raw) ? '.' : '') + ' ' : '') + e.text.trim();
    let t = (seg.base.trimEnd() + ' ' + seg.raw.trim()).trim();
    if (b.tagName === 'INPUT' && b.maxLength > 0) t = t.slice(0, b.maxLength);
    b.value = t;
    b.scrollTop = 1e6;
    b.dispatchEvent(new Event('input', { bubbles: true }));
    if (mt === 'dump') $('live').textContent = '';
  });
  d.onState((e) => {
    ls1 = e.state;
    if (e.state !== 'idle') return micUI();
    const s = seg;
    seg = null;
    say1('');
    mt = 'dump';
    micUI();
    if (s) void polish(s);
    const m = {
      hidden: 'Stopped listening when you left the page. What you said is kept.',
      time_limit: 'That was a full hour. What you said is kept.',
      upstream_error: 'The microphone dropped out. What you said so far is kept.',
    }[e.reason];
    if (m) toast(m);
  });
  if (!dr) draw();
}

/* outside Claude the browser's own speech recognition does the listening */
function browserEar() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) return null;
  const f = { p: [], f: [], s: [] },
    em = (k, e) => f[k].forEach((x) => x(e));
  let r,
    st = 'idle',
    want = false,
    lg,
    why,
    bad = 0,
    ends = [];
  const to = (s, reason) => {
    st = s;
    em('s', { state: s, reason });
  };
  const go = (ok, no) => {
    r = new R();
    r.lang = lg;
    r.interimResults = true;
    r.continuous = !/Android/i.test(navigator.userAgent);
    let done = 0,
      rest = '';
    r.onstart = () => {
      if (st === 'starting') to('listening');
      ok?.();
    };
    r.onresult = (e) => {
      bad = 0;
      let t = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const x = e.results[i],
          w = x[0].transcript.trim();
        if (!x.isFinal) t += ' ' + w;
        else if (i >= done) {
          done = i + 1;
          if (w) em('f', { text: ' ' + w });
        }
      }
      rest = t.trim();
      em('p', { text: rest });
    };
    r.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      const no1 = /not-allowed|service/.test(e.error);
      if (no1 || e.error === 'audio-capture' || e.error === 'language-not-supported' || ++bad > 2) {
        want = false;
        why = 'upstream_error';
        no?.({
          code: no1 ? 'not_granted' : e.error === 'language-not-supported' ? 'unavailable' : 'upstream_error',
        });
      }
    };
    r.onend = () => {
      if (rest) em('f', { text: ' ' + rest });
      rest = '';
      em('p', { text: '' });
      if (want) return void setTimeout(() => (want ? go() : 0), 120);
      to('idle', why || 'stopped');
      ends.splice(0).forEach((x) => x());
    };
    try {
      r.start();
    } catch {
      no?.({ code: 'upstream_error' });
      want = false;
      to('idle', 'stopped');
    }
  };
  const stop = () =>
    new Promise((x) => {
      if (st === 'idle') return x();
      ends.push(x);
      want = false;
      to('finishing');
      try {
        r.stop();
      } catch {}
      setTimeout(() => {
        if (st === 'finishing') {
          try {
            r.abort();
          } catch {}
          to('idle', 'stopped');
          ends.splice(0).forEach((x) => x());
        }
      }, 2500);
    });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && st !== 'idle') {
      why = 'hidden';
      stop();
    }
  });
  return {
    web: true,
    start: (o) =>
      new Promise((ok, no) => {
        lg = o.language;
        want = true;
        why = null;
        bad = 0;
        to('starting');
        go(ok, no);
      }),
    stop,
    onPartial: (x) => f.p.push(x),
    onFinal: (x) => f.f.push(x),
    onState: (x) => f.s.push(x),
  };
}

/* every microphone tidies up after itself: speech goes in, clean writing comes out */
const kindOf = (id, e) =>
  id === 'dump'
    ? 'text'
    : id === 'note'
      ? 'diary'
      : /^w\d+$/.test(id)
        ? 'rows'
        : $('fg')
          ? 'task'
          : id === 'f0' && $('f2')?.tagName === 'TEXTAREA'
            ? 'project'
            : e.tagName === 'TEXTAREA'
              ? 'steps'
              : 'title';
async function polish(s) {
  const raw = s.raw.trim(),
    e = $(s.to);
  if (!raw || !e || s.skip) return;
  const kind = kindOf(s.to, e),
    id = ++pn,
    was = e.value,
    mine = () => pol.get(s.to) === id,
    box = () => $(s.to),
    max = e.maxLength > 0 ? e.maxLength : 9999,
    base = s.base.trimEnd();
  pol.set(s.to, id);
  e.classList.add('pol');
  e.setAttribute('aria-busy', 'true');
  say1('Tidying up what you said…', s.to === 'note' ? $('nlive') : s.to === 'dump' ? null : $('dlive'));
  micUI();
  const settle = () => {
      if (mine()) pol.delete(s.to);
      const b = box();
      b?.classList.remove('pol');
      b?.removeAttribute('aria-busy');
      say1('', s.to === 'note' ? $('nlive') : s.to === 'dump' ? null : $('dlive'));
      micUI();
    },
    put1 = (f, v) => {
      if (f && v != null && v !== '') {
        f.value = v;
        f.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };
  let r;
  try {
    if (!sample) throw 0;
    r =
      kind === 'diary'
        ? await diarize(raw, !!base, s.k)
        : kind === 'text'
          ? await ask(
              'Turn this dictated note into clean, readable sentences with punctuation. Keep every task, name, day and time.',
              raw,
            )
          : kind === 'title'
            ? await ask(
                `Turn this dictated phrase into one short clear title of at most ${Math.min(max, 70)} characters.`,
                raw,
              )
            : kind === 'steps'
              ? await ask(
                  'Turn this dictated note into a list of short steps, one per line, each starting with the action, with no bullets, numbers or commas.',
                  raw,
                )
              : kind === 'project'
                ? await sample.json(
                    `Read this dictated note about a new project. Today is ${key()}. Return only JSON {"name":string of at most 50 characters,"due":"YYYY-MM-DD" or null,"steps":[short strings]}. Give steps and a deadline only if they were said. ${RULES}\nText: ${JSON.stringify(raw)}`,
                    { modelTier: 'default', cache: false },
                  )
                : await smart(raw, 'task');
  } catch {
    r =
      kind === 'diary'
        ? homely(raw, !!base)
        : kind === 'text'
          ? full1(neat(raw))
          : kind === 'title'
            ? neat(raw).replace(/[.]$/, '')
            : kind === 'steps'
              ? pieces(raw).map(up1).join('\n')
              : kind === 'project'
                ? ((p) => ({ name: up1(p[0] || raw), steps: p.slice(1) }))(pieces(raw))
                : byRules(raw, 'task');
  }
  if (!mine()) return settle();
  const b = box();
  if (!b && kind !== 'diary') return settle();
  if (kind === 'diary') {
    const n0 = day(s.k).note || '';
    if (n0.trim() !== was.trim()) return settle();
    const old = base;
    setDay(
      { note: base ? base + '\n\n' + r : r, rawnote: [day(s.k).rawnote, raw].filter(Boolean).join('\n') },
      s.k,
    );
    settle();
    force = true;
    draw();
    force = false;
    if (dsel === s.k && $('note')) quill(old, s.k);
    return toast('Written up for you', () => {
      setDay({ note: was }, s.k);
      force = true;
      draw();
      force = false;
    });
  }
  const join = (x, sep = ' ') => (base ? base + sep : '') + x,
    done = () => {
      settle();
      b.dispatchEvent(new Event('input', { bubbles: true }));
    };
  if (kind === 'text' || kind === 'title' || kind === 'steps') {
    b.value = join(r, kind === 'steps' ? '\n' : ' ').slice(0, max);
    done();
    return toast('Tidied up', () => {
      b.value = was;
    });
  }
  if (kind === 'project') {
    b.value = join(up1(String(r?.name || raw))).slice(0, max);
    if (Array.isArray(r?.steps) && r.steps.length)
      $('f2').value = [$('f2').value.trim(), ...r.steps.map((x) => String(x).replace(/[,;\n]/g, ' '))]
        .filter(Boolean)
        .join('\n');
    put1($('f1'), okDate(r?.due));
    return done();
  }
  const L = (Array.isArray(r) ? r : []).filter((x) => x?.t);
  if (!L.length) return settle();
  if (kind === 'task') {
    const x = L[0];
    b.value = join(x.t).slice(0, max);
    put1($('f2'), x.date);
    if (x.h != null) put1($('f3'), hm(x.h));
    if (x.dur) put1($('f4'), Math.round(x.dur * 60));
    if (x.C) $('fC').checked = true;
    return done();
  }
  let tr = b.closest('.tr');
  L.forEach((x, i) => {
    let f = b;
    if (i || base) {
      let n = tr.nextElementSibling;
      while (n && n.querySelector('.ti').value.trim()) n = n.nextElementSibling;
      f = n ? n.querySelector('.ti') : addRow?.();
      if (!f) return;
    }
    if (!i && base) b.value = base;
    f.value = x.t.slice(0, 140);
    tr = f.closest('.tr');
    const pr = x.pn && all('p').find((p) => fold(p.t) === fold(x.pn))?.id,
      w = (pr || x.dw || (GN[x.g2] ? x.g2 : 'week')) + (x.cp ? '|' + x.cp : ''),
      q = tr.querySelector('select');
    if ([...q.options].some((o) => o.value === w)) q.value = w;
    tr.querySelector('[type=date]').value = x.date || '';
    tr.querySelector('[type=time]').value = x.h != null ? hm(x.h) : '';
    tr.querySelector('[type=checkbox]').checked = !!x.C;
  });
  done();
  toast(L.length > 1 ? `Sorted into ${L.length} lines` : 'Tidied up');
}
$('dlg').addEventListener('close', () => {
  for (const k of [...pol.keys()]) if (k !== 'dump' && k !== 'note') pol.delete(k);
  if (ls1 !== 'idle' && mt !== 'dump' && mt !== 'note') dict?.stop();
});
document.addEventListener('input', (e) => {
  if (e.isTrusted) pol.delete(e.target.id);
});
