"""Runs every bookmarklet from dist/ in a real browser, on a page with a strict content security policy.

    pip install playwright
    python tests/test_tools.py            (uses Microsoft Edge; set BROWSER=chrome for Google Chrome)
"""
import os
import re
import sys
from pathlib import Path
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://example.test/'
CSP = "default-src 'self'; script-src 'self'; style-src 'self'; require-trusted-types-for 'script'"
PAGE = '''<!doctype html><html lang="en"><title>Test: page / one</title><body>
<p id="p">Hello big world. It's 3.5 kilometres away.</p><p id="tel">(11) 98765-4321</p>
<video id="v" src="/clip.mp4" muted width="640" height="360"></video><video id="small" src="/clip.mp4" muted width="100" height="60"></video>%s</body></html>'''
T1 = '''<table id="t1"><tr><th>Name</th><th colspan="2">Value</th></tr><tr><td rowspan="2">A, "b"</td><td>1.5</td><td>-2%</td></tr>
<tr><td>=HYPERLINK("x")</td><td>+cmd</td></tr><tr><td>-</td><td>x;y</td><td></td></tr></table>'''
T2 = '<table id="t2"><tr><td>only</td></tr><tr><td>second</td></tr></table>'
fails = []


def ok(name, cond, extra=''):
    print(('ok    ' if cond else 'FAIL  ') + name, extra if not cond else '')
    if not cond:
        fails.append(name)


def main():
    codes = {f.stem: unquote(f.read_text('utf-8').strip()[len('javascript:'):]) for f in (ROOT / 'dist').glob('*.txt')}
    clip = (ROOT / 'tests' / 'clip.mp4').read_bytes()
    with sync_playwright() as p:
        browser = p.chromium.launch(channel=os.environ.get('BROWSER', 'msedge'), args=['--autoplay-policy=no-user-gesture-required'])

        def open_page(html='', path='', locale='en-US', perms=()):
            ctx = browser.new_context(locale=locale, permissions=list(perms), accept_downloads=True)

            def serve(route):
                if route.request.url.endswith('clip.mp4'):
                    m = re.match(r'bytes=(\d+)-(\d*)', route.request.headers.get('range', '') or 'bytes=0-')
                    a, b = int(m[1]), int(m[2] or len(clip) - 1)
                    route.fulfill(status=206, body=clip[a:b + 1], headers={'content-type': 'video/mp4', 'accept-ranges': 'bytes',
                                  'content-range': f'bytes {a}-{b}/{len(clip)}'})
                else:
                    route.fulfill(body=PAGE % html, headers={'content-type': 'text/html; charset=utf-8', 'content-security-policy': CSP})
            ctx.route('**/*', serve)
            page = ctx.new_page()
            page.errors = []
            page.on('pageerror', lambda e: page.errors.append(str(e)))
            page.goto(SITE + path)
            page.wait_for_function('document.getElementById("v").readyState > 1')
            return page

        def run(page, tool):
            page.evaluate(codes[tool])
            page.wait_for_timeout(150)

        box = lambda page: page.evaluate('document.getElementById("handy-bookmarklet-box")?.shadowRoot.textContent || ""')
        press = lambda page, label: page.evaluate(
            'l => [...document.getElementById("handy-bookmarklet-box").shadowRoot.querySelectorAll("button")].find(b => b.textContent === l).click()', label)

        # video speed
        g = open_page(); run(g, 'video-speed'); ok('speed: panel', 'Video speed: 1x' in box(g), box(g))
        press(g, '2x'); ok('speed: all videos at 2x', g.evaluate('v.playbackRate === 2 && small.playbackRate === 2'))
        g.evaluate('v.load()'); g.wait_for_timeout(200); g.evaluate('v.play()'); g.wait_for_timeout(400)
        ok('speed: kept on the next video', g.evaluate('v.playbackRate') == 2, g.evaluate('v.playbackRate'))
        run(g, 'video-speed'); ok('speed: second click closes', box(g) == '')
        run(g, 'video-speed'); ok('speed: panel shows current', '2x' in box(g)[:20], box(g)); ok('speed: no errors', not g.errors, g.errors)
        # frame
        with g.expect_download() as d: run(g, 'video-frame')
        ok('frame: png name', re.fullmatch(r'Test page one \d+s\.png', d.value.suggested_filename), d.value.suggested_filename)
        head = Path(d.value.path()).read_bytes()[:24]
        ok('frame: 640x360', head[:4] == b'\x89PNG' and int.from_bytes(head[16:20], 'big') == 640 and int.from_bytes(head[20:24], 'big') == 360)
        # loop
        g = open_page(); g.evaluate('v.currentTime = 2'); g.wait_for_timeout(300); run(g, 'video-loop'); ok('loop: start', 'Start set at 0:02' in box(g), box(g))
        g.evaluate('v.currentTime = 4'); g.wait_for_timeout(300); run(g, 'video-loop'); ok('loop: repeating', 'Repeating 0:02 – 0:04' in box(g), box(g))
        g.evaluate('v.currentTime = 3.8; v.play()'); g.wait_for_timeout(1200); now = g.evaluate('v.currentTime'); ok('loop: jumps back', 1.9 < now < 3.5, now)
        run(g, 'video-loop'); g.evaluate('v.currentTime = 5'); g.wait_for_timeout(600); ok('loop: off', g.evaluate('v.currentTime') > 4.9 and 'off' in box(g))
        # floating window: opens, or asks for a click and then opens
        g = open_page(); run(g, 'video-pip'); g.wait_for_timeout(300)
        if not g.evaluate('!!document.pictureInPictureElement'):
            ok('pip: asks for a click', 'Click anywhere' in box(g), box(g)); g.mouse.click(700, 500); g.wait_for_timeout(600)
        ok('pip: open', g.evaluate('document.pictureInPictureElement === v')); run(g, 'video-pip'); g.wait_for_timeout(300)
        ok('pip: second click closes', g.evaluate('!document.pictureInPictureElement'))
        # dark page
        g = open_page(); f = 'getComputedStyle(document.documentElement).filter + "|" + getComputedStyle(v).filter'; before = g.evaluate(f); run(g, 'dark-page')
        ok('dark: on under strict CSP', 'invert(0.92)' in g.evaluate(f) and 'invert(1)' in g.evaluate(f), g.evaluate(f)); run(g, 'dark-page'); ok('dark: off', g.evaluate(f) == before)
        # word count
        g = open_page(); g.evaluate('getSelection().selectAllChildren(p)'); run(g, 'word-count'); ok('words: 7', 'Selected text\nWords: 7\n' in box(g), repr(box(g)))
        # read aloud, with a fake voice so the test makes no sound
        g = open_page(); g.evaluate('''() => { window.said = []; let on = false; Object.defineProperty(window, 'speechSynthesis', {value: {get speaking() {return on}, pending: false, speak(u) {on = true; said.push([u.text, u.lang])}, cancel() {on = false; said.push('stop')}}}); getSelection().selectAllChildren(p) }''')
        run(g, 'read-aloud'); run(g, 'read-aloud'); said = g.evaluate('said'); ok('read: text, language and stop', ' '.join(x[0] for x in said[:-1]) == "Hello big world. It's 3.5 kilometres away." and said[0][1] == 'en' and said[-1] == 'stop', said)
        # clean link
        g = open_page(path='a?id=7&utm_source=x&fbclid=abc&q=a%20b#part', perms=['clipboard-read', 'clipboard-write']); run(g, 'clean-link')
        got = g.evaluate('navigator.clipboard.readText()'); ok('link: cleaned and copied', got in (SITE + 'a?id=7&q=a+b#part', SITE + 'a?id=7&q=a%20b#part'), got)
        # WhatsApp
        for loc, typed, want in (('pt-BR', '(11) 98765-4321', '5511987654321'), ('pt-BR', '011 98765-4321', '5511987654321'), ('pt-BR', '+44 7700 900123', '447700900123'),
                                 ('en-GB', '07700 900123', '447700900123'), ('en-US', '0044 7700 900123', '447700900123'), ('en-US', '123', None)):
            g = open_page(locale=loc); g.evaluate('window.open = (u) => { window.went = u }'); g.once('dialog', lambda d, t=typed: d.accept(t)); run(g, 'whatsapp-chat')
            ok(f'whatsapp: {loc} {typed}', g.evaluate('window.went || null') == (want and 'https://wa.me/' + want), g.evaluate('window.went || null'))
        g = open_page(); asked = []; g.evaluate('getSelection().selectAllChildren(tel)'); g.once('dialog', lambda d: (asked.append(d.default_value), d.dismiss())); run(g, 'whatsapp-chat'); ok('whatsapp: uses selection, cancel is safe', asked == ['(11) 98765-4321'] and not g.errors, asked)
        # tables
        g = open_page(T1)
        with g.expect_download() as d: run(g, 'table-to-csv')
        want = '\ufeffName,Value,\r\n"A, ""b""",1.5,-2%\r\n,"\'=HYPERLINK(""x"")",\'+cmd\r\n-,x;y,'; got = Path(d.value.path()).read_bytes().decode('utf-8'); ok('table: csv', got == want, repr(got))
        g = open_page(T1 + T2, locale='pt-BR'); run(g, 'table-to-csv'); ok('table: asks which one, in Portuguese', 'Clique na tabela' in box(g), box(g))
        with g.expect_download() as d: g.click('#t2 td')
        got = Path(d.value.path()).read_bytes().decode('utf-8'); ok('table: chosen table', got == '\ufeffonly\r\nsecond', repr(got)); ok('table: outline removed', g.evaluate('t1.style.outline + t2.style.outline') == '')
        g = open_page(T1, locale='pt-BR')
        with g.expect_download() as d: run(g, 'table-to-csv')
        ok('table: ; where the decimal mark is a comma', 'Name;Value;' in Path(d.value.path()).read_bytes().decode('utf-8'))
        # nothing to do
        g = open_page(); g.evaluate('v.remove(); small.remove()')
        for tool in ('video-speed', 'video-pip', 'video-loop', 'video-frame'):
            run(g, tool); ok(f'{tool}: says there is no video', 'No video found' in box(g), box(g))
        run(g, 'table-to-csv'); ok('table: says there is none', 'No table found' in box(g)); ok('no page errors', not g.errors, g.errors)
        browser.close()
    print('\n' + (f'{len(fails)} failed: {fails}' if fails else 'All good'))
    sys.exit(bool(fails))


if __name__ == '__main__':
    main()
