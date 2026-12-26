"""Presses through every page like a visitor. usage: python3 e2e/walk.py [url] [folder for pictures]
Needs: pip install playwright && playwright install chromium webkit"""
import json, re, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8123/'
OUT = sys.argv[2] if len(sys.argv) > 2 else None
done = []

def walk(engine, name, width, height, theme):
    b = engine.launch(); c = b.new_context(viewport={'width': width, 'height': height}, color_scheme='light', has_touch=width < 500)
    c.add_init_script("window.__leaks=[];for(const k of ['log','info','warn','error'])console[k]=(...a)=>__leaks.push(a.join(' '))")
    p = c.new_page(); errors, requests = [], []
    p.on('pageerror', lambda e: errors.append(str(e))); p.on('request', lambda r: requests.append(r.url))
    p.goto(URL); p.wait_for_selector('h1'); loaded = len(requests)
    h = lambda: p.locator('h1').inner_text()
    press = lambda t: p.get_by_role('button', name=t, exact=True).click()
    wait = lambda t: p.wait_for_function('t=>document.querySelector("h1").textContent.includes(t)', arg=t)
    def look(tag):
        m = p.evaluate('''()=>({over:document.documentElement.scrollWidth-innerWidth,focus:document.activeElement.tagName,
          low:[...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().height<43.5).map(b=>b.textContent)})''')
        assert m['over'] <= 0, (name, tag, m); assert not m['low'], (name, tag, m); assert m['focus'] in ('H1', 'INPUT') or tag == 'r2-demo', (name, tag, m)  # Safari does not focus a clicked radio
        if OUT: p.wait_for_timeout(150); p.screenshot(path=f'{OUT}/{tag}-{width}-{theme}-{name}.png')
    if theme == 'light':
        p.get_by_role('button', name='Switch light or dark').click(); p.reload(); p.wait_for_selector('h1'); loaded = len(requests)
        assert p.evaluate('document.documentElement.dataset.theme') == 'light'
    look('home')
    # demo, same person: 21 presses to the first result
    press('Try it in 1 minute'); look('consent-demo'); press('I’m OK with this'); seen = []
    for i in range(6): seen.append(h()); (look('r1-demo') if i == 0 else None); press('Finish' if i == 5 else 'Next picture')
    look('wait'); press('Start the second interview')
    for i in range(6):
        p.locator('.pick label', has_text=seen[i]).click(); (look('r2-demo') if i == 0 else None); press('Finish' if i == 5 else 'Next')
    wait('Carry on'); look('result-demo'); assert '6 of 6' in p.inner_text('main')
    heard = p.locator('main').aria_snapshot(); assert all(heard.count(n) >= 2 for n in seen), heard  # a screen reader gets both rows by name, phones too
    # stand-in, by keyboard; Back returns to the first result
    press('Now try it as a stand-in'); p.go_back(); wait('Carry on'); assert '6 of 6' in p.inner_text('main'); p.go_forward(); wait('Which one')
    for i in range(6): p.keyboard.press('1'); p.keyboard.press('Enter')
    p.wait_for_selector('.cmp'); look('result-standin'); press('See the error rates'); wait('How often'); look('rates')
    assert '93.8%' in p.inner_text('table')
    press('Second Hello'); wait('Is this the same'); assert p.evaluate('sessionStorage.length') == 0
    p.go_forward(); p.wait_for_timeout(300); assert 'Is this the same' in h()
    # real first interview, reload and back on the way
    press('Start a first interview'); look('consent'); press('I’m OK with this'); dealt = [h()]; press('Next picture'); second = h()
    p.reload(); p.wait_for_selector('h1'); assert h() == second; p.go_back(); wait(dealt[0]); look('r1')
    for i in range(5): press('Next picture'); dealt.append(h())
    press('Finish'); shared = p.content() + p.url + p.title(); look('gate1')
    press('I’ve stopped sharing. Show the code'); code = p.locator('.code').inner_text(); look('code')
    assert re.fullmatch('[2-9A-Z]{5}', code) and code not in shared
    assert code in p.inner_text('#nt') and URL.split('?')[0] in p.inner_text('#nt')
    # chromium really copies; in webkit copying is made to fail, so the fallback is seen and the real clipboard is left alone
    if name == 'chromium': c.grant_permissions(['clipboard-read', 'clipboard-write'])
    else: p.evaluate("()=>{navigator.clipboard.writeText=()=>Promise.reject()}")
    press('Copy note'); p.wait_for_function('()=>document.querySelector("#st").textContent'); copied = p.inner_text('#st')
    got = p.evaluate('()=>navigator.clipboard.readText()') if name == 'chromium' else p.evaluate('()=>getSelection().toString()')
    assert got.strip() == p.inner_text('#nt').strip(), (copied, got)
    press('Done'); wait('Is this the same'); assert code not in p.evaluate('JSON.stringify(sessionStorage)+JSON.stringify(localStorage)')
    # second interview: empty code, wrong code, lower case code
    press('I have a code'); look('enter'); press('Continue'); assert 'Enter the code' in p.inner_text('#er')
    p.fill('#cd', 'AAAAA'); press('Continue'); assert 'look right' in p.inner_text('#er') and p.input_value('#cd') == 'AAAAA'; look('enter-wrong')
    press('Show'); p.fill('#cd', code.lower()); press('Continue'); wait('Welcome back'); look('ready'); press('Start'); look('r2')
    p.get_by_role('button', name='Next', exact=True).click(force=True); assert '1 of 6' in p.inner_text('.top')  # nothing chosen yet
    for i in range(6):
        page = p.content() + p.url + p.title(); assert code not in page and 'checked' not in page
        if i < 2: p.locator('.pick label', has_text=dealt[i]).click(); press('Next')
        else: press('I’m not sure')
        if i == 2: p.reload(); p.wait_for_selector('h1'); assert '4 of 6' in p.inner_text('.top')
    look('gate2'); press('I’ve stopped sharing. Show the note'); wait('Ask one more'); look('result-ask'); assert '2 of 6' in p.inner_text('main')
    press('Done'); wait('Is this the same')
    # leaving half way, and skipping
    press('Start a first interview'); press('I’m OK with this'); p.once('dialog', lambda d: d.dismiss()); press('Leave'); assert 'Is this' not in h()
    p.once('dialog', lambda d: d.accept()); press('Leave'); wait('Is this the same'); press('Start a first interview'); press('Skip this'); look('skip'); assert 'Another way' not in p.content()
    press('I’ve stopped sharing. Show the note'); wait('Carry on as usual'); look('skip-note'); press('Done'); wait('Is this the same')
    late = [u for u in requests[loaded:] if not u.startswith(URL)]
    assert not errors and not late and not p.evaluate('__leaks'), (errors, late, p.evaluate('__leaks'))
    done.append(f'{name} {width} {theme}: ok, copy: {copied}'); b.close()

with sync_playwright() as pw:
    for eng, name in ((pw.chromium, 'chromium'), (pw.webkit, 'webkit')):
        for w, hh in ((390, 844), (1280, 800), (320, 568)):
            for theme in ('dark', 'light'): walk(eng, name, w, hh, theme); print(done[-1], flush=True)
