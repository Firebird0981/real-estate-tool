#!/usr/bin/env python3
"""Browser smoke test: opens the site in headless Chrome at desktop and phone width.

    pip install playwright
    python -m playwright install chromium      # once
    python3 tools/browser_check.py              # add --shots out/ to save screenshots

Uses its own local web server (the site is served at /real-estate-tool/ like GitHub Pages),
and blocks every outside request (fonts, GoatCounter), so test runs never count as visits.
Set CHROME_PATH to use an installed Chrome instead of Playwright's.

Checks: the homepage opens with its map colored (on phones it opens on the map with no income
and no results card, and typing $120,000 colors it and shows the card); its
"Find a town or ZIP" box selects Iselin and zooms in, and "Show whole state" zooms out;
on phones a tap on a small ZIP zooms in and a second tap picks it, and a two-finger pinch zooms
the map in and back out; its "See all N places" button opens Where to buy with the same count at $120,000; Back
returns to the homepage; no JavaScript errors on any tab for buyers and investors; a town
page loads; an old town address forwards to its new page; the Towns page finds a neighborhood
and lists 12 towns; a town page opened from a ZIP shows the "You searched" banner and that
ZIP's card; investors' ZIP table links to town pages; the Towns tab takes buyers to the Towns
page. Exits with status 1 if anything fails.
"""
import functools, http.server, os, re, sys, threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREFIX = "/real-estate-tool"


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        path = path.split("?", 1)[0].split("#", 1)[0]
        if path.startswith(PREFIX):
            path = path[len(PREFIX):] or "/"
        return super().translate_path(path)

    def log_message(self, *a):
        pass


def serve():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}{PREFIX}/"


def main():
    from playwright.sync_api import sync_playwright
    shots = sys.argv[sys.argv.index("--shots") + 1] if "--shots" in sys.argv else None
    if shots:
        os.makedirs(shots, exist_ok=True)
    srv, base = serve()
    problems = []
    with sync_playwright() as p:
        kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
        browser = p.chromium.launch(**kw)
        for name, vp, phone in (("desktop", {"width": 1280, "height": 900}, False), ("phone", {"width": 390, "height": 844}, True)):
            ctx = browser.new_context(viewport=vp, is_mobile=phone, has_touch=phone)
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.route("**/*", lambda r: r.continue_() if r.request.url.startswith("http://127.0.0.1") else r.abort())

            page.goto(base)
            page.wait_for_timeout(1500)
            if not page.is_visible("#home h1"):
                problems.append(f"{name}: the homepage isn't showing at {base}")
            if phone:
                # phones open on the map with no income: no results card yet, then typing an income shows it
                first = page.evaluate("() => ({inc: document.getElementById('hm-inc').value, map: document.getElementById('hmMap').clientWidth, ov: getComputedStyle(document.getElementById('hmOv')).display, note: !document.getElementById('hmPrompt').hidden})")
                if first["inc"] or not first["map"] or first["ov"] != "none" or not first["note"]:
                    problems.append(f"{name}: homepage should open on the map with no income and no results card ({first})")
                if shots:
                    page.screenshot(path=os.path.join(shots, f"home-first-{name}.png"), full_page=True)
                page.fill("#hm-inc", "120000")
                page.wait_for_timeout(600)
                if not page.is_visible("#hmOv") or page.is_visible("#hmPrompt"):
                    problems.append(f"{name}: typing an income didn't show the results card")
            hero = page.inner_text("#hmOv")
            m = re.search(r"(\d+) New Jersey ZIP codes have a typical home", hero)
            colored = page.evaluate("() => [...document.querySelectorAll('#hmZips path')].filter(p => (p.getAttribute('fill') || '').startsWith('#')).length")
            if colored < 400 or not page.is_visible("#hmMap"):
                problems.append(f"{name}: homepage map isn't showing or colored ({colored} areas)")
            if shots:
                page.screenshot(path=os.path.join(shots, f"home-{name}.png"), full_page=True)

            # "Find a town or ZIP" selects the area and zooms in; "Show whole state" zooms back out
            page.fill("#hmFind", "iselin")
            page.wait_for_timeout(200)
            page.click("#hmFindList [data-fz]")
            page.wait_for_timeout(500)
            sel_txt = page.inner_text("#hmSel") if page.is_visible("#hmSel") else ""
            if not sel_txt.startswith("Iselin") or not page.is_visible("#hmWhole"):
                problems.append(f"{name}: homepage search for Iselin didn't select and zoom to it ({sel_txt[:60]!r})")
            if shots:
                page.screenshot(path=os.path.join(shots, f"home-search-{name}.png"), full_page=True)
            if page.is_visible("#hmWhole"):
                page.click("#hmWhole")
                page.wait_for_timeout(400)
                if page.is_visible("#hmWhole"):
                    problems.append(f"{name}: 'Show whole state' didn't zoom out")
            page.click("#hmSel [data-hclose]") if page.is_visible("#hmSel [data-hclose]") else None
            page.fill("#hmFind", "")
            page.wait_for_timeout(200)

            if phone:
                # a small ZIP (Glen Rock, a few px wide): the first tap zooms in, the second picks it
                where = """() => { const p = document.querySelector('#hmZips path[data-z="07452"]'); p.scrollIntoView({block: 'center'});
                                   const r = p.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }"""
                page.touchscreen.tap(*page.evaluate(where))
                page.wait_for_timeout(500)
                zoomed = page.is_visible("#hmWhole") and not page.is_visible("#hmSel")
                page.touchscreen.tap(*page.evaluate(where))
                page.wait_for_timeout(500)
                picked = page.is_visible("#hmSel") and "Glen Rock" in page.inner_text("#hmSel")
                if not (zoomed and picked):
                    problems.append(f"{name}: tapping a small ZIP on the map didn't zoom then pick it (zoomed={zoomed}, picked={picked})")
                if shots:
                    page.screenshot(path=os.path.join(shots, f"home-zoomed-{name}.png"))
                if page.is_visible("#hmWhole"):
                    page.click("#hmWhole")
                    page.wait_for_timeout(400)

                # two fingers spread apart zoom the map in (not the page); pinching together goes back to the whole state
                cdp = ctx.new_cdp_session(page)
                touch = lambda kind, pts: cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(pts)]})
                cx, cy = page.evaluate("() => { const s = document.getElementById('hmMap'); s.scrollIntoView({block: 'center'}); const r = s.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }")
                page.wait_for_timeout(300)
                touch("touchStart", [(cx - 20, cy), (cx + 20, cy)])
                for k in range(1, 11):
                    touch("touchMove", [(cx - 20 - k * 10, cy), (cx + 20 + k * 10, cy)])
                touch("touchEnd", [])
                page.wait_for_timeout(400)
                vbw = page.evaluate("() => +document.getElementById('hmMap').getAttribute('viewBox').split(' ')[2]")
                scale = page.evaluate("() => visualViewport.scale")
                zoomed_in = page.is_visible("#hmWhole") and vbw < 200 and scale == 1
                touch("touchStart", [(cx - 120, cy), (cx + 120, cy)])
                for k in range(1, 12):
                    touch("touchMove", [(cx - 120 + k * 10, cy), (cx + 120 - k * 10, cy)])
                touch("touchEnd", [])
                page.wait_for_timeout(400)
                if not zoomed_in or page.is_visible("#hmWhole"):
                    problems.append(f"{name}: pinching the map didn't zoom it in and back out (width {vbw}, page scale {scale})")
                cdp.detach()

            # "See all N places" -> Where to buy, same count; Back -> homepage
            page.click("#hmOv a[data-hgo=find]")
            page.wait_for_timeout(600)
            summary = page.inner_text("#buyerSummary")
            w = re.search(r"(\d+)\s*\n\s*Under 28% of income", summary) or re.search(r"(\d+) ZIP codes have a typical home", summary)
            if not m or not w:
                problems.append(f"{name}: couldn't read the counts (homepage: {hero[:80]!r}, Where to buy: {summary[:80]!r})")
            elif m.group(1) != w.group(1):
                problems.append(f"{name}: homepage says {m.group(1)} but Where to buy says {w.group(1)} at $120,000")
            page.go_back()
            page.wait_for_timeout(400)
            if not page.is_visible("#home h1"):
                problems.append(f"{name}: Back from Where to buy didn't return to the homepage")

            for aud in ("buyer", "investor"):
                for view in ("find", "zips", "deal", "learn"):
                    page.evaluate(f"() => {{ setAud('{aud}'); showView('{view}'); }}")
                    page.wait_for_timeout(250)
                    if shots:
                        page.screenshot(path=os.path.join(shots, f"{aud}-{view}-{name}.png"), full_page=True)

            page.evaluate("() => { setAud('investor'); showView('zips'); }")
            page.wait_for_timeout(800)
            if not page.query_selector('#zTable a.zt[href^="towns/"]'):
                problems.append(f"{name}: investor ZIP table has no links to town pages")
            page.evaluate("() => setAud('buyer')")
            page.click('#ghTowns') if page.is_visible('#ghTowns') else (page.click('#ghd .gmenu'), page.click('#ghTowns'))
            page.wait_for_timeout(800)
            if not page.url.rstrip("/").endswith("/towns"):
                problems.append(f"{name}: Towns tab didn't open the Towns page for a buyer (ended at {page.url})")

            page.goto(base + "towns/?q=iselin")
            page.wait_for_timeout(800)
            hit = page.query_selector("#lresults a")
            if not hit or "woodbridge-nj/?zip=08830" not in (hit.get_attribute("href") or ""):
                problems.append(f"{name}: Towns page search for Iselin didn't offer Woodbridge with ZIP 08830")
            if "Showing 12 of 437" not in page.inner_text("#bcount"):
                problems.append(f"{name}: Towns page list didn't say 'Showing 12 of 437' ({page.inner_text('#bcount')!r})")
            if len(page.query_selector_all("#ttable tbody tr:not([hidden])")) != 12:
                problems.append(f"{name}: Towns page list doesn't show 12 rows")
            if shots:
                page.screenshot(path=os.path.join(shots, f"towns-{name}.png"), full_page=True)

            page.goto(base + "towns/woodbridge-nj/?zip=08830")
            page.wait_for_timeout(600)
            note = page.inner_text("#zipnote") if page.is_visible("#zipnote") else ""
            if "Iselin is one of Woodbridge's 7 ZIP codes" not in note:
                problems.append(f"{name}: Woodbridge from 08830 didn't show the 'You searched' banner ({note[:80]!r})")
            else:
                page.click("#zipnote a")
                page.wait_for_timeout(600)
                pick = page.inner_text("#zpick") if page.is_visible("#zpick") else ""
                if not pick.startswith("Iselin (08830): a typical home is about") or page.get_attribute('.zc[data-z="08830"]', "aria-pressed") != "true":
                    problems.append(f"{name}: 'See Iselin's numbers' didn't pick the Iselin card ({pick[:80]!r})")
            if shots:
                page.screenshot(path=os.path.join(shots, f"woodbridge-{name}.png"), full_page=True)

            page.goto(base + "towns/readington-nj/")
            page.wait_for_timeout(400)
            if "Readington" not in page.inner_text("h1"):
                problems.append(f"{name}: Readington town page didn't load")
            page.goto(base + "towns/branchburg-township-hunterdon-county-nj/")
            page.wait_for_timeout(1200)
            if not page.url.rstrip("/").endswith("towns/readington-nj"):
                problems.append(f"{name}: old Branchburg (Hunterdon) address didn't forward (ended at {page.url})")

            problems += [f"{name}: JavaScript error: {e}" for e in errors]
            ctx.close()
        browser.close()
    srv.shutdown()

    if problems:
        print(f"{len(problems)} problem(s):")
        for x in problems:
            print("  - " + x)
        sys.exit(1)
    print("Browser checks passed (desktop and phone).")


if __name__ == "__main__":
    main()
