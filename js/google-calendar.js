/* Google Calendar */
let mcp = null,
  G = [],
  seen = {},
  gerr = '';
const CAL = 'Google Calendar',
  TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
async function tool(n, i) {
  const r = await mcp.callTool(CAL, n, i);
  let p = r?.payload ?? r?.result?.payload;
  if (p == null) {
    const c = (r?.content || r?.result?.content || []).find((c) => c.text);
    p = c?.text;
  }
  if (typeof p === 'string')
    try {
      p = JSON.parse(p);
    } catch {}
  return p || {};
}
const on = () => mcp && set().gcal,
  iso = (k, h) => {
    const m = Math.round(h * 60);
    return h >= 24 ? add(k, 1) + 'T' + hm(h - 24) + ':00' : k + 'T' + hm(m / 60) + ':00';
  };
function ev(e) {
  const s = e.start || {},
    n = e.end || {},
    own = e.organizer?.self && !(e.attendees || []).some((a) => !a.self);
  if (s.date)
    return {
      id: e.id,
      t: e.summary || 'Busy',
      date: s.date,
      to: add(n.date || add(s.date, 1), -1),
      h: null,
      own: !!own && (!n.date || n.date === add(s.date, 1)),
    };
  const a = new Date(s.dateTime),
    b = new Date(n.dateTime),
    dur = (b - a) / 36e5;
  if (isNaN(dur)) return null;
  if (dur >= 24) return { id: e.id, t: e.summary || 'Busy', date: key(a), to: key(b), h: null, own: false };
  return {
    id: e.id,
    t: e.summary || 'Busy',
    date: key(a),
    h: a.getHours() + a.getMinutes() / 60,
    dur: Math.max(0.25, dur),
    own: !!own,
  };
}
async function range(k, force) {
  if (!on()) return;
  const m = mon(k);
  if (seen[m] && !force && Date.now() - seen[m] < 12e4) return;
  seen[m] = Date.now();
  try {
    let tok,
      out = [],
      i = 0;
    do {
      const p = await tool('list_events', {
        startTime: m + 'T00:00:00',
        endTime: add(m, 7) + 'T00:00:00',
        timeZone: TZ,
        pageSize: 250,
        orderBy: 'startTime',
        ...(tok ? { pageToken: tok } : {}),
      });
      out.push(...(p.events || []));
      tok = p.nextPageToken;
    } while (tok && ++i < 6);
    const mine = new Map(
        all('t')
          .filter((t) => t.gid)
          .map((t) => [t.gid, t]),
      ),
      trash = set().trash || [],
      es = out
        .filter((e) => e.status !== 'cancelled' && !trash.includes(e.id))
        .map(ev)
        .filter(Boolean),
      ids = new Set(es.map((e) => e.id));
    for (const e of es) {
      const t = mine.get(e.id);
      if (t && t.gs === sig(t) && !gq.has(t.id)) {
        const c = {
          t: e.t,
          date: e.date,
          h: e.h,
          ...(e.h != null && Math.abs(e.dur - len(t)) > 0.01 ? { dur: e.dur } : {}),
        };
        if (c.t !== t.t || c.date !== t.date || c.h !== t.h || c.dur)
          put(t.id, { ...c, gs: sig({ ...t, ...c }) });
      }
    }
    G = [
      ...G.filter((e) => !ids.has(e.id) && !(e.date >= m && e.date < add(m, 7))),
      ...es.filter((e) => !mine.has(e.id)),
    ];
    gerr = '';
  } catch (e) {
    seen[m] = 0;
    gerr = /not_connected|not_granted|denied|auth/i.test(e?.code || '')
      ? 'Google Calendar isn’t connected here. Connect it in Claude’s settings, then press the button again.'
      : 'Google Calendar didn’t answer. Your own cards still work.';
  }
  if (!dr) draw();
}
const sig = (t) => (inC(t) ? [t.t, t.date, t.h, t.h != null ? len(t) : ''].join('|') : ''),
  gq = new Map();
function gsync(id) {
  if (!on()) return;
  const r = async () => {
    const t = S[id];
    if (!t || t.g === 'new') return;
    const s = sig(t);
    if ((t.gs || '') === s) return;
    try {
      if (!s) {
        await tool('delete_event', { eventId: t.gid });
        if (S[id]) put(id, { gid: null, gs: '' });
        return;
      }
      const b = {
        summary: t.t,
        timeZone: TZ,
        ...(t.h == null
          ? { allDay: true, startTime: t.date + 'T00:00:00', endTime: add(t.date, 1) + 'T00:00:00' }
          : { allDay: false, startTime: iso(t.date, t.h), endTime: iso(t.date, t.h + len(t)) }),
      };
      if (t.gid) await tool('update_event', { eventId: t.gid, ...b });
      else {
        const find = async () => {
          const p = await tool('list_events', {
            startTime: t.date + 'T00:00:00',
            endTime: add(t.date, 1) + 'T00:00:00',
            timeZone: TZ,
            pageSize: 250,
          });
          return (p.events || []).find(
            (e) => e.summary === t.t && /From Messy Mind/.test(e.description || ''),
          )?.id;
        };
        let gid = t.tried ? await find() : null;
        if (!gid) {
          put(id, { tried: 1 });
          const p = await tool('create_event', { ...b, description: 'From Messy Mind' });
          gid = p.id || p.event?.id || p.eventId || (await find());
        }
        if (!gid) throw 0;
        if (!S[id]) {
          setSet({ trash: [...(set().trash || []), gid] });
          empty();
          return;
        }
        put(id, { gid });
      }
      if (S[id]) put(id, { gs: s });
    } catch (e) {
      toast('Saved here, but not in Google Calendar yet.');
    }
  };
  const p = (gq.get(id) || Promise.resolve()).then(r).finally(() => {
    if (gq.get(id) === p) gq.delete(id);
  });
  gq.set(id, p);
}
const born = {};
let emp = false;
async function empty() {
  if (!on() || emp) return;
  emp = true;
  for (const g of (set().trash || []).filter((g) => Date.now() - (born[g] || 0) > 6900)) {
    try {
      await tool('delete_event', { eventId: g });
    } catch (e) {
      if (e?.retryable) break;
    }
    setSet({ trash: (set().trash || []).filter((x) => x !== g) });
  }
  emp = false;
}
function catchUp() {
  if (!ready || !on()) return;
  T().forEach((t) => {
    if ((t.gs || '') !== sig(t) && (t.gid || (inC(t) && t.date >= key() && !t.done))) gsync(t.id);
  });
  empty();
  range(cur).then(() => range(key()));
}
async function moveG(id, n) {
  const e = G.find((e) => e.id === id),
    old = { ...e };
  Object.assign(e, n);
  draw();
  const send = async (x) => {
    await tool('update_event', {
      eventId: id,
      timeZone: TZ,
      ...(x.h == null
        ? { allDay: true, startTime: x.date + 'T00:00:00', endTime: add(x.date, 1) + 'T00:00:00' }
        : { allDay: false, startTime: iso(x.date, x.h), endTime: iso(x.date, x.h + (x.dur || 0.5)) }),
    });
  };
  try {
    await send(e);
    toast('Moved in Google Calendar', async () => {
      Object.assign(e, old);
      draw();
      try {
        await send(old);
      } catch {
        toast('Couldn’t move it back');
      }
    });
  } catch {
    Object.assign(e, old);
    draw();
    toast('Google Calendar didn’t accept the move');
  }
}
function dropG(id) {
  const e = G.find((e) => e.id === id);
  if (!e) return;
  if (!e.own) {
    setSet({ hide: [...(set().hide || []), id] });
    draw();
    return toast('Hidden here. Still in Google Calendar.', () => {
      setSet({ hide: set().hide.filter((x) => x !== id) });
      draw();
    });
  }
  sheet(
    'Delete this event?',
    `<p><b>${esc(e.t)}</b>, ${nice(e.date)}. This deletes it from Google Calendar too.</p>`,
    async () => {
      try {
        await tool('delete_event', { eventId: id });
        G = G.filter((x) => x.id !== id);
        draw();
        toast('Deleted from Google Calendar');
      } catch {
        toast('Couldn’t delete it');
      }
    },
    null,
    'Delete event',
  );
}
