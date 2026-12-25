"""Two devices and one account against a pretend server that behaves like Supabase.
    python3 -m http.server 8160 & python3 tests/accounts.py"""
import asyncio, json, re, sys, time, urllib.parse
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8160/'
users, rows, tick, down, door = {}, {}, [0], [False], [False]


def stamp():
    tick[0] += 1; return time.strftime('%Y-%m-%dT%H:%M:%S', time.gmtime()) + f'.{tick[0]:06d}+00:00'


async def server(route):
    r = route.request; u = urllib.parse.urlparse(r.url); q = urllib.parse.parse_qs(u.query); h = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*'}
    say = lambda c, b=None: route.fulfill(status=c, headers=h, content_type='application/json', body=json.dumps(b) if b is not None else '')
    if r.method == 'OPTIONS': return await say(200)
    if down[0]: return await route.abort()
    who = (r.headers.get('authorization') or '').replace('Bearer a:', '') or None; body = json.loads(r.post_data or 'null')
    pass_ = lambda e: {'access_token': 'a:' + e, 'refresh_token': 'r:' + e, 'expires_in': 3600, 'user': {'id': 'id-' + e, 'email': e}}
    if u.path == '/auth/v1/settings': return await say(200, {'mailer_autoconfirm': door[0], 'external': {'email': True}})
    if u.path == '/auth/v1/signup':
        if body['email'] in users: return await say(422, {'error_code': 'user_already_exists'})
        users[body['email']] = body['password']; return await say(200, pass_(body['email']))
    if u.path == '/auth/v1/token':
        if q['grant_type'][0] == 'refresh_token': return await say(200, pass_(body['refresh_token'][2:]))
        return await (say(200, pass_(body['email'])) if users.get(body['email']) == body['password'] else say(400, {'error_code': 'invalid_credentials'}))
    if who not in users: return await say(401, {'code': 'PGRST301'})
    if u.path == '/auth/v1/logout': return await say(204)
    if u.path == '/rest/v1/rpc/delete_me':
        users.pop(who); [rows.pop(k) for k in list(rows) if k[0] == who]; return await say(204)
    if r.method == 'POST':
        for x in body: assert x['user_id'] == 'id-' + who; rows[(who, x['id'])] = {'id': x['id'], 'data': None if x['gone'] else dict(sorted(x['data'].items())), 'gone': x['gone'], 'at': stamp()}
        return await say(201)
    since = q.get('at', ['gt.'])[0][3:]; key = lambda a: a.replace('Z', '+00:00')
    await say(200, sorted([x for k, x in rows.items() if k[0] == who and key(x['at']) > key(since)], key=lambda x: x['at'])[:500])


async def main():
    bad = []
    def check(what, ok): print('ok  ' if ok else 'FAIL', what); ok or bad.append(what)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def device(w):
            c = await b.new_context(viewport={'width': w, 'height': 844}, locale='en-US'); await c.route('https://cloud.test/**', server)
            await c.route('**/js/config.js', lambda r: r.fulfill(content_type='text/javascript', body="const CLOUD={url:'https://cloud.test',key:'k',mail:%s,place:'a test'}" % str(door[0]).lower()))
            g = await c.new_page(); g.on('pageerror', lambda e: check('no page errors: ' + str(e)[:200], False)); await g.goto(URL); await g.wait_for_timeout(500); return g
        async def enter(g, mail, pw, fresh=False):
            await g.locator('#acc').click(); await g.wait_for_timeout(450)
            if fresh: await g.click('dialog [data-a=join]'); await g.wait_for_timeout(450)
            await g.fill('#m1', mail); await g.fill('#m2', pw); await g.click('dialog .go'); await g.wait_for_timeout(700)
        add = lambda g, t: g.evaluate("t=>{mk('t',{t,g:'week',L:1,C:0});draw()}", t)
        has = lambda g: g.evaluate("all('t').map(t=>t.t).sort()")
        sync = lambda g: g.evaluate('step2()')
        Z = await device(390); check('no login button while the door is closed', await Z.locator('#acc').is_hidden()); await Z.close(); door[0] = True
        A, B = await device(1280), await device(390)
        await add(A, 'written before joining'); await A.evaluate("setDay({note:'from the laptop'})")
        await enter(A, 'ada@example.com', 'longenough', True); check('signing up takes along what was there', len(rows) == 2 and 'written' in str(rows))
        check('button says so', await A.locator('#acc').inner_text() == 'your account')
        await B.evaluate("setDay({note:'from the phone'})"); await enter(B, 'ada@example.com', 'wrongpass1'); check('wrong password is explained', 'match' in await B.locator('.err').inner_text())
        await B.fill('#m2', 'longenough'); await B.click('dialog .go'); await B.wait_for_timeout(700)
        check('the phone gets the laptop’s task', await has(B) == ['written before joining']); n = await B.evaluate('day().note'); check('both diary notes survive', 'laptop' in n and 'phone' in n)
        await add(B, 'from B'); await B.wait_for_timeout(1300); await sync(A); check('changes travel back', await has(A) == ['from B', 'written before joining'])
        await A.evaluate("(()=>{const t=all('t').find(t=>t.t==='from B');delete S[t.id];touch(t.id);draw()})()"); await A.wait_for_timeout(1300); await sync(B); check('removals travel too', await has(B) == ['written before joining'])
        down[0] = True; await add(B, 'offline'); await B.wait_for_timeout(1300); check('offline is said', 'saving' in await B.locator('#acc').inner_text()); await B.reload(); await B.wait_for_timeout(500); check('offline work survives a reload', 'offline' in await has(B))
        down[0] = False; await B.evaluate('step2()'); await sync(A); check('and arrives later', 'offline' in await has(A))
        await A.evaluate('me.until=0'); await add(A, 'after an hour'); await A.wait_for_timeout(1300); check('the login renews itself', 'after an hour' in str(rows))
        await A.locator('#acc').click(); await A.wait_for_timeout(450); await A.click('dialog [data-a=logout]'); await A.wait_for_timeout(500); check('logging out empties this browser', await A.evaluate("Object.keys(S).length+(localStorage.messy?1:0)") == 0)
        await add(A, 'someone else'); await enter(A, 'bea@example.com', 'longenough2', True); check('another person sees only their own', await has(A) == ['someone else']); await sync(B); check('and does not leak', 'someone else' not in await has(B))
        await enter(await device(360), 'ada@example.com', 'longenough'); C = b.contexts[-1].pages[0]; check('a third device has it all', len(await has(C)) == 3)
        await C.locator('#acc').click(); await C.wait_for_timeout(450); await C.click('dialog [data-a=leave]'); await C.wait_for_timeout(450); await C.click('dialog .go'); await C.wait_for_timeout(500); check('deleting the account deletes everything', 'ada@example.com' not in users and not [k for k in rows if k[0].startswith('ada')] and await C.evaluate('Object.keys(S).length') == 0)
        await B.locator('#acc').click(); await B.wait_for_timeout(500); await B.screenshot(path='/tmp/acc2.png')
        D = await device(390); await D.evaluate("document.getElementById('s-mind').scrollIntoView()"); await D.wait_for_timeout(700); await D.screenshot(path='/tmp/acc0.png'); await D.locator('#acc').click(); await D.wait_for_timeout(500); await D.screenshot(path='/tmp/acc1.png')
        await b.close()
    print('all fine' if not bad else f'{len(bad)} problems'); sys.exit(bool(bad))


asyncio.run(main())
