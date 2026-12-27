import subprocess, time, os
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen(['node', 'server.js'], env={**os.environ, 'PORT': '8137', 'TOP_FILE': '/tmp/top-test.json', 'RATE_FILE': '/tmp/rate-test.json'}); time.sleep(1)
def tap(g, name): g.click(f'#panel [data-a={name}]')
def autoplay(pages, rounds):
    for _ in range(rounds):
        for g in pages:
            if g.locator('#dlg[open]').count(): g.click('#dlg [data-a=close] >> nth=-1')
            for a in ['accept', 'roll', 'buy', 'fold', 'settle', 'end']:
                loc = g.locator(f'#panel [data-a={a}]:not([disabled])')
                if loc.count():
                    try: loc.first.click(timeout=700)
                    except Exception: pass
                    break
        pages[0].wait_for_timeout(350)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(); errors = []
        def page():
            g = br.new_context(viewport={'width': 390, 'height': 844}).new_page()
            g.on('pageerror', lambda e: errors.append(str(e))); g.on('dialog', lambda d: d.accept())
            return g
        g = page(); g.goto('file://' + os.path.abspath('Sarmoya_Tajikistan.html'))
        for lang in ['ru', 'en', 'tg']:
            tap(g, 'rules') if False else g.click('header [data-a=settings]')
            g.select_option('#dlg select[data-cfg=lang]', lang); g.click('#dlg [data-a=close]')
            print(lang, g.inner_text('#panel [data-a=new]'))
        for name in ['settings', 'rules', 'stats', 'tutorial', 'about', 'online']:
            tap(g, name); g.click('#dlg [data-a=close]')
        tap(g, 'rewards'); g.click('[data-a=claim]'); print('coins after daily', g.inner_text('#dlg h3')); g.click('#dlg [data-a=close]')
        tap(g, 'new'); g.click('[data-a=start]'); g.click('#dlg [data-a=close]')
        autoplay([g], 30)
        for name in ['props', 'history', 'rules']: tap(g, name); g.click('#dlg [data-a=close]')
        g.click('header [data-a=pause]'); g.click('#dlg [data-a=close] >> nth=0')
        g.evaluate("S.own[1]=S.own[3]=0;S.houses[1]=4;S.houses[3]=5;S.own[39]=1;S.houses[39]=2;draw()")
        g.screenshot(path='shot.png'); g.reload(); tap(g, 'load'); print('local load ok', g.locator('.pl').count())
        a, b = page(), page()
        for x in (a, b): x.goto('http://localhost:8137'); tap(x, 'online')
        a.fill('#me', 'Ali'); a.click('[data-a=create]'); a.wait_for_selector('#panel h3')
        code = a.inner_text('#panel h3').split()[-1]
        b.fill('#me', 'Vali'); b.fill('#code', code); b.click('[data-a=join]'); b.wait_for_selector('#panel h3')
        a.wait_for_selector('[data-a=netstart]:not([disabled])'); tap(a, 'netstart')
        autoplay([a, b], 20); a.wait_for_timeout(1500)
        money = [x.locator('.pl b').all_inner_texts() for x in (a, b)]
        print('online synced', money[0] == money[1], money[0])
        b.fill('#msg', 'salom'); tap(b, 'send'); a.wait_for_selector('.chat >> text=salom'); print('chat ok')
        b.reload(); tap(b, 'online'); b.click('[data-a=rejoin]'); b.wait_for_selector('.pl'); print('reconnect ok')
        print('errors', errors); br.close()
finally:
    srv.kill()
