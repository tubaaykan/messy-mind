"""Looks for words sitting on other words or running off the screen, on every section and in the opening.
    python3 -m http.server 8160 & python3 tests/overlap.py"""
import asyncio, sys
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8160/'
WORDS = '''()=>{const out=[],T=[];const w=document.createTreeWalker(document.querySelector('main'),4);let n;
while(n=w.nextNode()){if(!n.data.trim())continue;const e=n.parentElement;if(e.closest('[inert],#intro,#grid,#ad,option,.slip,script'))continue;const c=getComputedStyle(e);if(c.visibility==='hidden'||!e.checkVisibility({opacityProperty:true}))continue;const r=document.createRange();r.selectNodeContents(n);
for(const q of r.getClientRects()){let b={l:q.left,r:q.right,t:q.top+q.height*.18,b:q.bottom-q.height*.18};for(let p=e;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(s.overflow!=='visible'||s.overflowX!=='visible'){const z=p.getBoundingClientRect();b={l:Math.max(b.l,z.left),r:Math.min(b.r,z.right),t:Math.max(b.t,z.top),b:Math.min(b.b,z.bottom)}}}if(b.r-b.l>3&&b.b-b.t>3)T.push([b,n,e])}}
for(let i=0;i<T.length;i++){const[a,x,e]=T[i];if((a.r>innerWidth+2||a.l<-2)&&!e.closest('#tray,.tray'))out.push('off screen: '+x.data.trim().slice(0,30));for(let j=i+1;j<T.length;j++){const[b,y,f]=T[j];if(x===y||Math.min(a.r,b.r)-Math.max(a.l,b.l)<4||Math.min(a.b,b.b)-Math.max(a.t,b.t)<4)continue;out.push(x.data.trim().slice(0,24)+' × '+y.data.trim().slice(0,24))}}return[...new Set(out)]}'''


async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, h in ((320, 640), (360, 740), (390, 844), (844, 390), (820, 1180), (1280, 800), (1920, 1080)):
            g = await b.new_page(viewport={'width': w, 'height': h}, locale='en-US'); await g.goto(URL); await g.wait_for_timeout(500)
            for full in (0, 1):
                if full:
                    await g.evaluate('''()=>{for(const[t,x]of[['Finish the essay about urban gardening',{date:key(),h:15,C:1,pr:3}],['Buy oat milk',{}],['Call the landlord about the heating',{date:add(key(),1),h:9.5,C:1}]])mk('t',{t,g:'today',o:1,L:1,...x});
                    const q=mk('p',{t:'Portfolio website',due:add(key(),9),links:[{t:'What I built with Claude',u:'https://example.com'}]});mk('t',{t:'Pick the photos',pid:q,g:'week',L:1,C:0});mk('t',{t:'Something fresh on the desk',g:'new',L:1,C:1,date:key(),h:18});mk('h',{t:'Read ten pages'});mk('v',{t:'See the northern lights'});mk('v',{t:'Lisbon'});
                    setDay({note:'Dear Diary,\\n\\nA long day with a lot in it.',moods:[{m:4,h:'09:10'},{m:8,h:'14:20'},{m:12,h:'21:05'}],coffee:2,sport:30,sleepH:7.5});op.today=op.week=1;pOpen=innerWidth<900?null:q;book=true;force=true;draw();force=false}''')
                await g.wait_for_timeout(1200); r = await g.evaluate(WORDS)
                bad += len(r); print(w, h, 'full' if full else 'empty', r or 'clean')
            await g.evaluate("(()=>{pOpen=all('p')[0].id;force=true;draw();force=false})()"); await g.wait_for_timeout(600)
            if w < 900:
                r = [x for x in await g.evaluate(WORDS.replace("querySelector('main')", "querySelector('#unroll')"))]; bad += len(r); print(w, h, 'scroll', r or 'clean')
            await g.close()
        await b.close()
    sys.exit(bool(bad))


asyncio.run(main())
