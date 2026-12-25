"""Fifty scripted visitors. Each has a device, a language, habits and a few things to get done.
They use real taps, drags, keys and a pretend microphone, and complain when something does not work.
They are robots, not people: this finds broken things, it does not tell you whether anyone would pay.

    python3 -m http.server 8160 & python3 tests/fifty.py http://localhost:8160/
"""
import asyncio, collections, json, re, sys, time
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8160/'
EAR = '''window.SpeechRecognition=class{constructor(){window.R=this}start(){setTimeout(()=>this.onstart?.(),50)}
stop(){setTimeout(()=>this.onend?.(),50)}abort(){this.onend?.()}
say(t){this.r=this.r||[];const x=[{transcript:t}];x.isFinal=true;this.r.push(x);this.onresult({resultIndex:this.r.length-1,results:this.r})}};'''
DEAF = 'delete window.SpeechRecognition;delete window.webkitSpeechRecognition;'
DENY = '''window.SpeechRecognition=class{start(){setTimeout(()=>{this.onerror?.({error:'not-allowed'});this.onend?.()},50)}stop(){this.onend?.()}abort(){}};'''

NAMES = ('Ada Can Mert Elif Zeynep Deniz Kerem Selin Emre Aylin Lena Jonas Mia Paul Hannah Felix Emma Lukas Marie Tim '
         'Olivia Noah Ava Liam Sophia Ethan Isla Mason Chloe Jack Lucia Mateo Sofia Hugo Camille Louis Chiara Marco Ines Tiago '
         'Sanne Daan Priya Arjun Yuki Omar Nadia Ivan Ana Kofi').split()
SIZES = [(390, 844, 1), (360, 740, 1), (1280, 800, 0), (412, 915, 1), (320, 640, 1), (1440, 900, 0), (820, 1180, 1), (344, 882, 1), (1920, 1080, 0), (844, 390, 1)]
LOC = ['tr-TR'] * 10 + ['de-DE'] * 10 + ['en-US'] * 10 + ['es-ES', 'es-ES', 'es-ES', 'fr-FR', 'fr-FR', 'fr-FR', 'it-IT', 'it-IT', 'pt-PT', 'pt-PT', 'nl-NL', 'nl-NL', 'en-GB', 'en-GB', 'en-US', 'en-US', 'en-GB', 'en-US', 'pt-PT', 'en-GB']
GOALS = ['dump', 'speak_diary', 'write_list', 'project', 'move_card', 'plan_week', 'moods', 'chain', 'wish', 'paint', 'scrapbook', 'backup', 'coffee', 'keyboard', 'crowd', 'speak_list', 'long_words', 'reload']


class Visitor:
    def __init__(s, i, page, ctx, touch, log):
        s.i, s.g, s.ctx, s.touch, s.log = i, page, ctx, touch, log
        s.cd = None

    async def w(s, t): await s.g.wait_for_timeout(t)
    async def js(s, c, a=None): return await s.g.evaluate(c, a)
    def no(s, what): s.log.append(what)

    async def tap(s, sel, n=0):
        l = s.g.locator(sel).nth(n)
        await l.evaluate('e=>e.scrollIntoView({block:"center"})'); await s.w(60)
        await l.click(timeout=2500)

    async def open(s, sec): await s.g.click(f'#nav [data-v={sec}]', timeout=2500); await s.w(750)

    async def box(s, sel, n=0):
        l = s.g.locator(sel).nth(n); await l.evaluate('e=>e.scrollIntoView({block:"center"})'); await s.w(200)
        b = await l.bounding_box(); return b['x'] + min(b['width'] / 2, 70), b['y'] + min(b['height'] / 2, 30)

    async def drag(s, a, b, sel=None):
        """b is a point, or with sel a point inside that element: then wait at the edge until the page scrolls it into view."""
        if s.touch:
            s.cd = s.cd or await s.ctx.new_cdp_session(s.g)
            P = lambda t, x=0, y=0: s.cd.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if t == 'touchEnd' else [{'x': x, 'y': y}]})
            await P('touchStart', *a); await s.w(330); go = lambda x, y: P('touchMove', x, y); end = lambda: P('touchEnd')
        else:
            m = s.g.mouse; await m.move(*a); await m.down(); await m.move(a[0] + 8, a[1] + 3); go, end = m.move, m.up
        at = a
        async def glide(q):
            nonlocal at
            for k in range(1, 9): await go(at[0] + (q[0] - at[0]) * k / 8, at[1] + (q[1] - at[1]) * k / 8); await s.w(14)
            at = q
        if sel:
            H = s.g.viewport_size['height']
            for _ in range(60):
                q = await s.js("s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x,r.y,r.width,r.height]}", sel); x, y = q[0] + q[2] * b[0], q[1] + min(q[3] * .5, b[1])
                if 130 < y < H - 74:
                    await glide((x, y)); await s.w(120)
                    if abs(await s.js("s=>document.querySelector(s).getBoundingClientRect().y", sel) - q[1]) < 8: break
                    continue
                await glide((x, H - 20 if y >= H - 74 else 70)); await s.w(120)
        else: await glide(b)
        await s.w(160); await end(); await s.w(500)

    async def seed(s, names, extra=''):
        await s.js("n=>{n.forEach((t,i)=>mk('t',{t,g:'week',o:i+1,L:1,C:0}));op.today=op.week=op.later=1;force=true;draw();force=false}", names)

    async def talk(s, sel, *t):
        await s.tap(sel); await s.w(130)
        for x in t: await s.js('t=>R.say(t)', x); await s.w(30)
        await s.g.locator(sel).first.click(timeout=2500); await s.w(400)

    # ---- things to get done
    async def dump(s):
        await s.open('mind'); await s.g.fill('#dump', 'call the bank tomorrow 10:00, buy oat milk, finish essay friday, ' + 'think about the summer trip ' * 3)
        await s.tap('.modes .key', 1); await s.w(900)
        n = await s.g.locator('.scrap').count()
        if n < 4: s.no(f'typed four things, only {n} cards came out')
        await s.tap('[data-a=keepall]'); await s.w(700)
        if await s.g.locator('#desk .scrap').count(): s.no('“keep all” left cards on the desk')
        if await s.js("all('t').length") < 4: s.no('cards vanished after “keep all”')

    async def speak_diary(s):
        await s.open('diary'); await s.tap('#cover'); await s.w(1200)
        if not await s.g.locator('.say[data-v=note]').count(): return s.no('no microphone in the diary')
        tr = await s.js('lang()') == 'tr'; end = 'güldük' if tr else 'laughed'
        await s.talk('.say[data-v=note]', *(('ııı bugün uzundu', 'sonra annemi aradım ve ve çok güldük') if tr else ('uhm today was was long', 'then i called my mother and and we laughed'))); await s.w(1500)
        v = await s.js("day().note||''")
        if any(x in v for x in ('uhm', 'was was', 'ııı', 've ve')): s.no('the diary kept my “uhm”s instead of writing it up')
        if end not in v: s.no('the end of what I said is missing from the diary')
        await s.talk('.say[data-v=note]', 'one more thing i forgot'); await s.w(1200)
        if end not in await s.js("day().note||''"): s.no('a second recording wiped the first')

    async def write_list(s):
        await s.open('mind'); await s.tap('.pen'); await s.w(450)
        for x in ('water plants', 'email landlord', 'print ticket', 'fourth thing'): await s.g.keyboard.type(x); await s.g.keyboard.press('Enter'); await s.w(30)
        await s.g.keyboard.press('Escape'); await s.w(150)
        if not await s.js("$('dlg').open"): s.no('Escape threw away the list I was writing'); return
        await s.tap('dialog .go'); await s.w(400)
        if await s.js("all('t').filter(t=>/plants|landlord|ticket|fourth/i.test(t.t)).length") != 4: s.no('not every line of my list was saved')

    async def project(s):
        await s.open('proj'); await s.tap('[data-a=newproj]'); await s.w(300); await s.g.fill('#f0', 'My very long project name for the shop'); await s.g.fill('#f2', 'sketch, pick photos, write text'); await s.tap('dialog .go'); await s.w(1000)
        if await s.g.locator('#unroll .task').count() != 3: s.no('steps did not show in the scroll')
        await s.tap('[data-a=link]'); await s.w(250); await s.g.fill('#f1', 'example.com/shop'); await s.tap('dialog .go'); await s.w(250)
        if not await s.g.locator('.lk a[href="https://example.com/shop"]').count(): s.no('my link is not in the scroll')
        await s.tap('#unroll .tick'); await s.w(200)
        if '1 of 3' not in await s.g.locator('.uc').inner_text(): s.no('ticking a step did not count')
        await s.tap('#ucl'); await s.w(250)
        if await s.g.locator('.usheet').count(): s.no('cannot roll the scroll up again')

    async def move_card(s):
        await s.seed(['Alpha card', 'Beta card']); await s.open('mind')
        n = "all('t').filter(t=>grp(t)==='later').length"; was = await s.js(n)
        await s.drag(await s.box('.dr[data-g=week] .task .n'), (.4, 26), '.dr[data-g=later] .in')
        if await s.js(n) != was + 1: s.no('could not drag a card from This week to Later')

    async def plan_week(s):
        await s.seed(['Swim']); await s.open('week'); a = await s.box('#tray [data-d]')
        await s.drag(a, (.55, 200), '#grid')
        if not await s.js("all('t').some(t=>t.t==='Swim'&&inC(t)&&t.h!=null)"): s.no('could not drag a task into the week')
        w = await s.js("Math.min(...[...document.querySelectorAll('#hd button')].map(e=>e.offsetWidth))")
        if w < 60: s.no(f'week columns are only {w}px wide, I cannot read them')
        r = await s.js("mon(cur)+cur"); await s.tap('#s-week .arr', 1); await s.w(200)
        if await s.js("mon(cur)+cur") == r: s.no('the next arrow does nothing')

    async def moods(s):
        await s.open('day')
        for k in (3, 9): await s.tap('.face', k); await s.w(80)
        if await s.g.locator('#strip .fc').count() != 2: s.no('two moods, but not two faces on the line')
        await s.tap('#strip .x'); await s.w(150)
        if await s.g.locator('#strip .fc').count() != 1: s.no('cannot take a mood down')

    async def chain(s):
        await s.open('day'); await s.tap('#b-hab > .txt'); await s.w(250); await s.g.fill('#f0', 'Read ten pages'); await s.tap('dialog .go'); await s.w(300)
        await s.tap('.ho button:has-text("now")'); await s.w(250)
        if '1 link' not in await s.g.locator('.hb').inner_text(): s.no('my link does not show in the chain')

    async def wish(s):
        await s.open('wish'); await s.tap('.cd.off .bd'); await s.w(250); await s.g.fill('#f0', 'See the northern lights'); await s.tap('dialog .go'); await s.w(300)
        if await s.g.locator('.cd').count() != 2: s.no('my candle was not lit')

    async def paint(s):
        await s.tap('#nav [data-a=paint]'); await s.w(300); await s.tap('dialog summary', 1); await s.tap('#c-proj [data-v="#4d6b24"]'); await s.tap('dialog .go'); await s.w(200)
        if '77, 107, 36' not in await s.js("getComputedStyle($('s-proj')).backgroundColor"): s.no('the new colour did not stick')

    async def scrapbook(s):
        await s.open('diary'); await s.tap('#cover'); await s.w(1200); await s.tap('.n0', 1); await s.w(250)
        a = await s.js("(()=>{const e=document.querySelector('.sk');e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect();return[q.x+q.width/2,q.y+q.height/2]})()"); old = await s.js('page()[0].y')
        await s.drag(a, (a[0] - 20, a[1] - 80))
        if await s.js('page()[0]?.y') == old: s.no('the sticker would not move')
        await s.tap('.pgL .dl', 0); await s.w(300)
        if await s.g.locator('.sk').count() and await s.js('new Date().getDay()') != 1: s.no('a sticker followed me to another day')

    async def backup(s):
        await s.seed(['Keep me']); n = await s.js('Object.keys(S).length'); await s.tap('#foot [data-a=data]'); await s.w(300)
        async with s.g.expect_download(timeout=4000) as d: await s.tap('dialog [data-a=copy]')
        f = open(await (await d.value).path(), 'rb').read(); await s.tap('dialog [data-a=wipe]'); await s.w(250); await s.tap('dialog .go'); await s.w(250)
        if await s.js('Object.keys(S).length'): s.no('erase left things behind')
        await s.tap('#foot [data-a=data]'); await s.g.locator('[data-copy]').set_input_files({'name': 'c.json', 'mimeType': 'application/json', 'buffer': f}); await s.w(500)
        if await s.js('Object.keys(S).length') < n: s.no('my saved copy did not come back whole')

    async def coffee(s):
        await s.tap('#cup')
        for _ in range(60):
            if await s.g.locator('#sign').is_visible(): break
            await s.w(250)
        await s.w(1100)
        if not await s.g.locator('#sign').is_visible(): return s.no('tapped the coffee and nothing told me to go')
        await s.g.click('[data-a=drain]', timeout=2500); await s.w(3500)
        if await s.g.locator('#cof').is_visible(): s.no('could not come back from the coffee break')

    async def keyboard(s):
        await s.open('mind'); await s.g.locator('.pen').focus(); await s.g.keyboard.press('Enter'); await s.w(450); await s.g.keyboard.type('typed without a mouse'); await s.g.locator('dialog .go').focus(); await s.g.keyboard.press('Enter'); await s.w(350)
        if not await s.js("all('t').some(t=>/without a mouse/.test(t.t))"): s.no('could not add a task with the keyboard alone')
        if await s.js("[...document.querySelectorAll('button,select,input,textarea')].filter(e=>e.getClientRects().length&&!(e.getAttribute('aria-label')||e.textContent.trim()||e.labels?.length||e.placeholder)).length"): s.no('some controls have no name for a screen reader')

    async def crowd(s):
        await s.js("for(let i=0;i<220;i++)mk('t',{t:'Task number '+i,g:i%2?'week':'later',o:i,L:1,C:i%3?0:1,date:i%3?null:add(key(),i%9),h:i%3?null:8+i%10})")
        t = await s.js("(()=>{const a=performance.now();force=true;draw();force=false;document.body.offsetHeight;return performance.now()-a})()")
        if t > 400: s.no(f'with 220 tasks every tap takes {int(t)} ms')

    async def speak_list(s):
        await s.open('mind'); await s.tap('.pen'); await s.w(450)
        if not await s.g.locator('.say[data-v=w0]').count(): return s.no('no microphone on the task sheet')
        await s.talk('.say[data-v=w0]', 'tomorrow 15:00 coffee with Sam', 'buy milk', 'friday dentist')
        v = await s.js("[...document.querySelectorAll('.tr')].map(r=>[r.querySelector('.ti').value,r.querySelector('[type=time]').value]).filter(x=>x[0])")
        if len(v) != 3: s.no(f'said three tasks, got {len(v)} lines: {v}')
        elif v[0][1] != '15:00': s.no('the time I said was not filled in')
        await s.tap('dialog .go'); await s.w(300)

    async def long_words(s):
        await s.js("(()=>{const l='Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichen'.repeat(2);mk('t',{t:l,g:'today',o:1,L:1,C:1,date:key(),h:9});const p=mk('p',{t:l});mk('t',{t:l,pid:p,g:'week',L:1,C:0});pOpen=p;mk('h',{t:l});mk('v',{t:l});setDay({note:l+'\\n\\n'+l});force=true;draw();force=false})()"); await s.w(200)

    async def reload(s):
        await s.seed(['Survive']); await s.g.reload(); await s.w(700)
        if not await s.js("all('t').some(t=>t.t==='Survive')"): s.no('my task was gone after a reload')

    # ---- what anyone would notice
    async def look(s):
        if await s.js('document.documentElement.scrollWidth-innerWidth') > 1: s.no('the page slides sideways')
        small = await s.js("[...document.querySelectorAll('main button,#nav button,dialog button')].filter(e=>e.getClientRects().length&&!e.closest('#grid,#mini,.ev')).map(e=>{const q=e.getBoundingClientRect();return[e.dataset.a+' '+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,18),Math.round(q.width),Math.round(q.height)]}).filter(x=>x[1]<24||x[2]<24)")
        if small: s.no(f'too small to tap: {small[0]}')
        out = await s.js("[...document.querySelectorAll('.n,.lab,.tg,.uc h3,.cd .nm,h2,.txt,.tape')].filter(e=>e.getClientRects().length&&!e.closest('#tray,#nts,#mini')).filter(e=>{const q=e.getBoundingClientRect();return q.right>innerWidth+2||q.left<-4}).map(e=>e.className+': '+e.textContent.slice(0,24))")
        if out: s.no(f'text runs off the screen: {out[0]}')


async def main():
    out, t0 = [], time.time()
    async with async_playwright() as p:
        b = await p.chromium.launch(); gate = asyncio.Semaphore(3)

        async def visit(i):
            async with gate:
                w, h, touch = SIZES[i % 10]; ear = 'none' if i % 11 == 7 else 'denied' if i % 13 == 9 else 'yes'
                goals = [GOALS[(i * 5 + k * 7) % 18] for k in range(4)]
                if ear != 'yes': goals = [g for g in goals if not g.startswith('speak')] + ['write_list']
                c = await b.new_context(viewport={'width': w, 'height': h}, has_touch=bool(touch), locale=LOC[i], color_scheme='dark' if i % 4 == 3 else 'light', reduced_motion='reduce' if i % 9 == 5 else 'no-preference', accept_downloads=True)
                g = await c.new_page(); await g.add_init_script({'yes': EAR, 'none': DEAF, 'denied': DENY}[ear]); log = []
                g.on('pageerror', lambda e: log.append('it broke: ' + str(e)[:160])); g.on('response', lambda r: log.append('missing file ' + r.url) if r.status >= 400 else None)
                v = Visitor(i, g, c, touch, log); await g.goto(URL); await v.w(700)
                if ear == 'denied':
                    await v.tap('#big'); await v.w(300)
                    if 'type' not in (await g.locator('#toast').inner_text()).lower(): v.no('the microphone was refused and nobody told me what to do')
                    if await g.locator('.say').count(): v.no('dead microphone buttons stayed on the page')
                for x in dict.fromkeys(goals):
                    try: await getattr(v, x)()
                    except Exception as e: v.no(f'{x}: stuck, {str(e).splitlines()[0][:150]}')
                    try:
                        if await v.js("$('dlg').open"): await v.js("$('dlg').close()")
                        await v.look()
                    except Exception as e: v.no(f'{x}: {str(e)[:100]}')
                out.append({'name': NAMES[i], 'screen': f'{w}x{h}', 'touch': bool(touch), 'lang': LOC[i], 'dark': i % 4 == 3, 'mic': ear, 'did': goals, 'said': list(dict.fromkeys(log))}); await c.close()

        await asyncio.gather(*[visit(i) for i in range(50)]); await b.close()
    n = collections.Counter(re.sub(r'\d+', 'N', x) for o in out for x in o['said'])
    print(f"{sum(not o['said'] for o in out)} of 50 had nothing to complain about ({int(time.time() - t0)} s)")
    for k, v in n.most_common(): print(f'{v:3}  {k}')
    json.dump(sorted(out, key=lambda o: NAMES.index(o['name'])), open('/tmp/fifty.json', 'w'), indent=1, ensure_ascii=False)


asyncio.run(main())
