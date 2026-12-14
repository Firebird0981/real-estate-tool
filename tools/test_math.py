#!/usr/bin/env python3
"""Unit tests for the money math in js/03-helpers.js and js/04-underwriting.js (loan payments, NJ transfer fees, IRR, the underwriting model).

    python3 tools/test_math.py

Opens the app in headless Chrome, as browser_check.py does, and calls the app's own functions. The expected
values are worked out by hand or from the textbook loan formula, not copied from the app's output, so a change
that quietly alters the math fails here. Needs Playwright (see tools/README.md).
"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import browser_check
from playwright.sync_api import sync_playwright

fails = []


def close(name, got, want, tol=0.01):
    if got is None or abs(got - want) > tol:
        fails.append(f"{name}: got {got}, expected {want}")


def check(name, ok, detail=""):
    if not ok:
        fails.append(f"{name} {detail}".strip())


srv, base = browser_check.serve()
try:
    with sync_playwright() as p:
        kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
        b = p.chromium.launch(**kw)
        pg = b.new_page()
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("http://127.0.0.1") else r.abort())
        pg.goto(base + "#find")
        pg.wait_for_function("typeof ZIPP !== 'undefined' && ZIPP.length > 0")
        js = lambda expr: pg.evaluate(expr)

        # --- loan payments: textbook formula M = P r / (1 - (1+r)^-n)
        close("pmt $300k 6.5% 30y", js("pmt(300000, 6.5, 30)"), 1896.20)
        close("pmt $200k 5% 15y", js("pmt(200000, 5, 15)"), 1581.59)
        close("pmt zero rate is loan / months", js("pmt(120000, 0, 10)"), 1000.00)
        close("pmt zero loan", js("pmt(0, 6, 30)"), 0)

        # --- balances: fully repaid at the end, and the first year's principal matches the schedule
        close("balance after full term", js("balanceAfter(300000, 6.5, 30, 360)"), 0, 0.5)
        close("balance after 1 payment", js("balanceAfter(300000, 6.5, 30, 1)"), 300000 - (1896.20407 - 300000 * 0.065 / 12), 0.05)
        r, M = 0.065 / 12, 300000 * (0.065 / 12) / (1 - (1 + 0.065 / 12) ** -360)
        bal12 = 300000 * (1 + r) ** 12 - M * ((1 + r) ** 12 - 1) / r      # closed-form balance after 12 payments
        close("principal paid in year 1", js("principalPaid(300000, 6.5, 30, 12)"), 300000 - bal12, 0.05)

        # --- NJ realty transfer fee (seller), worked by hand from the Division of Taxation schedule
        close("RTF $250k", js("njRTF(250000)"), 1325)
        close("RTF $1M", js("njRTF(1000000)"), 9575)
        close("RTF $0", js("njRTF(0)"), 0)
        close("grad fee under $1M", js("njGradFee(900000)"), 0)
        close("grad fee $1.5M (1%)", js("njGradFee(1500000)"), 15000)
        close("grad fee $4M (3.5%)", js("njGradFee(4000000)"), 140000)

        # --- IRR: -100 now, then 10, 10, 110 is exactly 10%
        close("IRR 10%", js("irr([-100, 10, 10, 110])"), 0.10, 1e-6)
        check("IRR with no sign change is NaN", js("Number.isNaN(irr([100, 100, 100]))"))

        # --- underwriting model: identities and rules that must hold for every ZIP and property type
        bad = js("""() => {
          const f = getF(), out = [], bad = (why, c, t) => out.length < 12 && out.push(why + ' ' + c.zip + ' ' + t.k);
          const hh = Object.assign({}, f, {strategy: 'househack'});
          for (const c of ZIPP) for (const t of TYPES) {
            const a = uwCalc(c, t, f), h = uwCalc(c, t, hh);
            if (Math.abs(a.cf - (a.noi - a.debt)) > 1e-6) bad('cf != noi - debt', c, t);
            if (Math.abs(a.noi - (a.eff - a.opex)) > 1e-6) bad('noi != eff - opex', c, t);
            if (!(a.eff <= a.gross + 1e-9)) bad('effective rent above gross', c, t);
            if (!(a.vac >= 0.01)) bad('vacancy under 1%', c, t);
            if (!(a.price >= t.units * FLOORS[t.k].price - 1e-6)) bad('price under floor', c, t);
            if (Math.abs(a.cashIn - a.price * (a.down + 0.03 + 0.015)) > 1e-6) bad('cash in', c, t);
            if (t.k === 'mf5' && (a.down < 0.25 || a.term > 25)) bad('5+ unit loan terms', c, t);
            if ((t.k === 'sfh' || t.k === 'mf24') && !(h.hh && h.down === 0.035)) bad('house hack is FHA 3.5% down', c, t);
            if (!Object.values(a).every(v => typeof v === 'boolean' || Number.isFinite(v))) bad('non-finite number', c, t);
            const s = uwCalc(c, t, f, {price: a.price, rentMult: 0.85, rateAdd: 2});
            if (!(s.cf <= a.cf + 1e-6)) bad('stress case beats base case', c, t);
          }
          return out;
        }""")
        check("underwriting rules", not bad, "-> " + "; ".join(bad))
        # --- the expanded row in Find must show its listing links after "See real listings in <ZIP>:" (a duplicate
        #     function name once made them come out empty)
        row = js("""() => { const f = getF(), c = ZIPP[0], a = underwrite(c, TYPES[0], f); return rowHTML(a, 0); }""")
        check("Find row details include listing links", "zillow.com/homes/" in row and "realtor.com" in row and "redfin.com" in row)

        if errors:
            fails.append("JavaScript errors: " + "; ".join(errors))
        b.close()
finally:
    srv.shutdown()

if fails:
    print("Math tests FAILED:")
    for f in fails:
        print("  -", f)
    sys.exit(1)
print("Math tests passed.")
