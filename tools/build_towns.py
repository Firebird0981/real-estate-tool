#!/usr/bin/env python3
"""Build the town pages (towns/<slug>/index.html), the towns directory (towns/index.html) and the
search index (towns/towns.json) from the data in index.html.

    python3 tools/build_towns.py            # dry run: says which files would change and shows the first differences
    python3 tools/build_towns.py --apply    # writes the files
    python3 tools/build_towns.py --show glen-rock-nj   # dry run that prints every changed line of one page

Where the numbers come from: the script opens index.html in headless Chrome (Playwright, as in
browser_check.py) and reads the app's own ZIP list (ZIPP), so the town pages use the same math as
the app: prices, sales medians, rents, tax rates and changes, crime, schools, commute, flood, rent
control. Change the data in index.html first, then run this.

Which towns exist and which ZIPs belong to each comes from towns/towns.json (one entry per town:
n = name, c = county, s = page address, z = ZIPs with the main one first; m = each ZIP's mailing
name and p = the town's typical price, both refilled from the data for the search boxes). To add, remove or regroup a town, edit
n, c, s and z in that file and run this; it rewrites towns.json in the same order. The forwarding pages (old town addresses) aren't in towns.json and are left alone.

How a town with several ZIPs is summarized:
  price      median of the town's recorded sales (NJ SR-1A, last 12 months) when there are 30 or more;
             otherwise the median of its ZIPs' Zillow values
  1-year     median of its ZIPs' Zillow changes
  rent       median of its ZIPs' rents, to the nearest $5
  train      the ZIP closest to Midtown Manhattan, and its nearest station
  flood      wording from the ZIP with the largest share of homes with a flood policy; the flood
             insurance added to the monthly cost is the median of its ZIPs', to the nearest $50
  the rest   the main ZIP (first in towns.json): tax rate, schools, crime, rent control, links

Other rules: the tax change from last year is left out when the rate fell more than 10% (that's a
revaluation, not a tax cut); "similar price" lists the 3 towns in the county closest in price
(ties: the pricier town first); titles and descriptions follow seo_titles.py (60 and 160 characters).

Needs: pip install playwright; python -m playwright install chromium (see tools/README.md).
"""
import html, json, os, re, sys
from statistics import median
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOWNS = os.path.join(ROOT, "towns")
SOLD_MIN = 30          # sales needed to show a sales median and price range
ASSET_V = "20261208f"   # change when town.css or town.js changes, so browsers fetch the new files
MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
KIND = [("Twnshp", "township"), ("Township", "township"), ("Twp", "township"), ("Borough", "borough"), ("Boro", "borough"),
        ("City", "city"), ("Town", "town"), ("Village", "village")]
SYSTEM = {"NJT": "NJ Transit rail", "LR": "light rail", "PATCO": "PATCO to Philadelphia", "PATH": "PATH"}
CRIME_SRC = {"t": "town's own reports", "s": "State Police area", "c": "county average"}
FLOOD = ["Few homes carry a federal flood policy", "Some homes are in mapped flood zones", "Many homes are in mapped flood zones"]
SPR = '<a href="https://www.nj.gov/education/spr/" rel="noopener noreferrer">NJ School Performance Report</a>'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600'
         '&family=Public+Sans:wght@400;500;600;700;800&family=Barlow+Semi+Condensed:wght@600;700&display=swap" rel="stylesheet">')
ICON = ('<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 28 28\'%3E%3Crect width=\'28\' height=\'28\' rx=\'7\' fill=\'%231f4a37\'/%3E%3Cpath d=\'M7 14.5 14 8.5l7 6V21H7z\' fill=\'none\' stroke=\'%23f6f2ea\' stroke-width=\'1.8\' stroke-linejoin=\'round\'/%3E%3C/svg%3E">')


# ---------- numbers ----------
# Python's own rounding (halves to even), as the original generator used, so rebuilt pages match
# the old ones. The app's own figures (rents, crime rates, distances) arrive already rounded.
def num(x):
    """A number as JavaScript prints it: 19 not 19.0, 0.23 as 0.23."""
    return str(int(x)) if float(x).is_integer() else repr(float(x))


def money(x):
    return f"${round(x):,}"


def money_k(x):
    return "$" + (f"{x / 1e6:.2f}M" if abs(x) >= 1e6 else f"{round(x / 1000)}k")


def rounded(x):
    """The intro's 'about $…': nearest $1,000, or $10,000 at $1M and up."""
    step = 10000 if x >= 1_000_000 else 1000
    return f"${round(x / step) * step:,}"


def signed(x):
    """A 1-year change: +3.0%, -1.2%."""
    return ("+" if x > 0 else "") + f"{x:.1f}"


def trend(x):
    return "flat" if abs(x) < 1 else "up" if x > 0 else "dn"


def short(name):
    """Franklin Township (Gloucester County) -> Franklin; Jersey City stays Jersey City."""
    return re.sub(r" (Township|Borough|Town|City|Village)$", "", name.split(" (")[0]) if " (" in name else name


def mail_name(area):
    """A ZIP's mailing name without the town in brackets: 'Avenel (Woodbridge)' -> 'Avenel'."""
    return re.sub(r" \(.*\)$", "", area)


def month(ym):
    y, m = ym.split("-")[:2]
    return f"{MONTHS[int(m) - 1]} {y}"


def day(ymd):
    y, m, d = ymd.split("-")
    return f"{MONTHS[int(m) - 1]} {int(d)}, {y}"


def esc(s):
    return html.escape(s, quote=True)


def cslug(county):
    return county.lower().replace(" ", "-")


# ---------- data ----------
def load_app():
    """Open index.html in headless Chrome and read the app's computed data."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import browser_check
    from playwright.sync_api import sync_playwright
    srv, base = browser_check.serve()
    try:
        with sync_playwright() as p:
            kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
            b = p.chromium.launch(**kw)
            pg = b.new_page()
            errors = []
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("http://127.0.0.1") else r.abort())
            pg.goto(base + "#zips")
            pg.wait_for_function("typeof ZIPP !== 'undefined' && ZIPP.length > 0")
            app = pg.evaluate("""() => {
                const J = id => JSON.parse(document.getElementById(id).textContent);
                const d = J("nj-data"), s = J("nj-sold"), c = J("nj-crime");
                return {ZIPP, CONFIG, sold: s.sold, zcode: s.zcode, win: s.win, crimeYrs: c.yrs,
                        meta: {mort: d.mortgage30, mortDate: d.mortgageDate, valueMonth: d.zipValueMonth, taxSource: d.taxSource}};
            }""")
            b.close()
            if errors:
                sys.exit("index.html has JavaScript errors: " + "; ".join(errors))
            return app
    finally:
        srv.shutdown()


def kind_of(district):
    """Borough, township, ... from the tax district's name: the first type word in it wins
    ("Orange City Twp" is a city, "South Orange Village Twp" a village); none means municipality (Princeton)."""
    hits = [(m.start(), word) for suffix, word in KIND for m in re.finditer(r"\b" + suffix + r"\b", district or "")]
    return min(hits)[1] if hits else "municipality"


def summarize(t, Z, app):
    """One town's figures from its ZIPs."""
    zs = [Z[z] for z in t["z"]]
    main = zs[0]
    code = app["zcode"].get(main["zip"])
    sv = app["sold"].get(code) if code else None
    n_sales = sv[0] if sv else 0
    if sv and n_sales >= SOLD_MIN and sv[3] >= 20000:
        price, p = round(sv[3] / 1000) * 1000, sv[1:]
    else:
        price, p = median(z["priceZ"] for z in zs), None
    price = round(price)
    rents = [z["rent"] for z in zs]
    rent = round(median(rents) / 5) * 5
    srcs = {z["rentSrc"] == "zillow" for z in zs}
    with_cm = [z for z in zs if z.get("cm")]
    cm_z = min(with_cm, key=lambda z: z["cm"]["nyc"]) if with_cm else None
    fl_z = max(zs, key=lambda z: z["floodD"]["share"])
    rc = next((z["rcInfo"] for z in zs if z.get("rcInfo") and not z["rcInfo"].get("legacy")), None)
    return dict(
        t=t, zs=zs, main=main, price=price, p=p, n_sales=n_sales,
        yoy=round(median(z["yoy"] for z in zs), 1) if len(zs) > 1 else main["yoy"],
        tax=main["tax"], taxChg=main.get("taxChg"), kind=kind_of(main["taxDistrict"]),
        rent=rent, rentLabel="typical asking rent" if srcs == {True} else "estimated typical rent" if srcs == {False} else "typical asking rent (estimated for some ZIPs)",
        cm=cm_z["cm"] if cm_z else None, flood=fl_z["floodD"], floodAdd=round(median(z["floodD"]["add"] for z in zs) / 50) * 50, rc=rc, age55=any(z.get("age55") for z in zs),
    )


# ---------- page parts ----------
def head(title, desc, url, prefix, css, extra=""):
    t, d = esc(title), esc(desc)
    return (f'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
            f'<title>{t}</title>\n<meta name="description" content="{d}">\n<link rel="canonical" href="{url}">\n'
            f'<meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:type" content="website">'
            f'<meta property="og:url" content="{url}"><meta property="og:site_name" content="{prefix["brand"]}"><meta property="og:image" content="{prefix["site"]}og-image.png">'
            f'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{prefix["brand"]}: check the numbers before you buy in New Jersey">'
            f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{prefix["site"]}og-image.png"><meta name="theme-color" content="#1f4a37">'
            f'<link rel="apple-touch-icon" href="{prefix["site"]}apple-touch-icon.png">\n{ICON}\n{FONTS}\n<link rel="stylesheet" href="{css}?v={ASSET_V}">\n{extra}</head><body>\n'
            f'<a class="skip" href="#main">Skip to content</a>\n')


def header(up, here, search=True):
    """The site header. On a phone: the logo and a menu button, with the search box full width below."""
    srch = ('<label class="srch"><span class="vh">Town, neighborhood or ZIP</span><input id="tsearch" type="search" autocomplete="off" '
            'placeholder="Town, neighborhood or ZIP" aria-controls="tresults"><ul id="tresults" hidden></ul></label>') if search else ""
    return (f'<header class="hd"><a class="brand" href="{up}"><svg class="gsy-mark" width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#1f4a37"/><path d="M7 14.5 14 8.5l7 6V21H7z" fill="none" stroke="#f6f2ea" stroke-width="1.8" stroke-linejoin="round"/></svg><span>Garden State Yield</span></a>\n'
            '<button class="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="hdnav"><i></i><i></i><i></i></button>\n'
            f'<nav id="hdnav" aria-label="Main"><a href="{up}#find">Where to buy</a><a href="{here}" aria-current="page">Towns</a>'
            f'<a href="{up}#deal">Check a home</a><a href="{up}#learn">Help &amp; data</a></nav>\n{srch}</header>\n')


def footer(up, towns, subject, email, js):
    mail = f'mailto:{email}?subject=' + quote(subject, safe="!*'()")
    return (f'<footer class="ft"><p>Garden State Yield is a free tool for education. Figures are estimates from public data and are not appraisals, financial advice '
            f'or an offer of any kind. Garden State Yield is not a real estate brokerage.</p><p><a href="{up}">Open the full tool</a> · <a href="{up}#privacy">Privacy policy</a> · '
            f'<a href="{up}#terms">Terms of Use</a> · <a href="{towns}">All towns</a> · <a href="{mail}">Report a data problem</a></p></footer>\n'
            f'<script src="{js}?v={ASSET_V}"></script><script data-goatcounter="https://larosec.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>\n</body></html>')


def title_desc(name, county, s):
    title = f"{name}, NJ Home Prices, Property Taxes & Commute"
    for alt in (f"{name}, NJ Home Prices & Property Taxes", f"{name}, NJ Home Prices & Taxes", f"{name}: Home Prices & Taxes"):
        if len(title) > 60:
            title = alt
    ud = "up" if s["yoy"] >= 0 else "down"
    rate, taxd = f"{s['tax']:.2f}", f"{round(s['price'] * s['tax'] / 100 / 10) * 10:,}"
    desc = f"{name} ({county} County): typical home about {rounded(s['price'])}, {ud} {abs(s['yoy']):.1f}% in a year. Property tax about {rate}%, roughly ${taxd}/yr. See the monthly cost."
    if len(desc) > 160:
        desc = f"{name}, NJ: typical home about {rounded(s['price'])}, property tax about {rate}% (roughly ${taxd}/yr). See the full monthly cost."
    return title, desc


def similar(s, by_county):
    others = [o for o in by_county[s["t"]["c"]] if o["t"]["s"] != s["t"]["s"]]
    others.sort(key=lambda o: (abs(o["price"] - s["price"]), -o["price"], o["t"]["n"]))   # ties: the pricier town first
    return others[:3]


def town_page(s, by_county, app):
    t, main, cfg, meta = s["t"], s["main"], app["CONFIG"], app["meta"]
    site = cfg["SITE_URL"]
    name, county = t["n"], t["c"].replace(" County", "")
    url = f"{site}towns/{t['s']}/"
    title, desc = title_desc(name, county, s)
    price, tax = s["price"], s["tax"]
    taxyr = round(price * tax / 100 / 10) * 10
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Garden State Yield", "item": site},
        {"@type": "ListItem", "position": 2, "name": "New Jersey towns", "item": site + "towns/"},
        {"@type": "ListItem", "position": 3, "name": f"{name}, NJ", "item": url}]}
    ld = '<script type="application/ld+json">' + json.dumps(crumbs, separators=(",", ":")) + "</script>\n"
    out = [head(title, desc, url, {"brand": cfg["brand"], "site": site}, "../assets/town.css", ld), header("../../", "../"), '<main id="main">\n']

    zl = t["z"]
    ztxt = f"ZIP {zl[0]}" if len(zl) == 1 else f"{len(zl)} ZIP codes"
    out.append(f'<nav class="crumb" aria-label="Breadcrumb"><a href="../">Towns</a> › <a href="../#county-{cslug(county)}">{esc(t["c"])}</a></nav>\n')
    out.append('<div class="zipnote" id="zipnote" role="status" hidden></div>\n')
    out.append(f'<div class="top"><div><div class="crumb" style="margin:0">{s["kind"].capitalize()} · {esc(t["c"])} · {ztxt}</div><h1>{esc(name)}, NJ</h1></div>\n')
    out.append(f'<div class="acts"><a class="btn pri" href="../../?zip={zl[0]}&amp;type=sfh">Check a home here</a>'
               '<a class="btn" href="../"><span class="wide">Compare with another town</span><span class="narrow">Compare towns</span></a>'
               f'<a class="btn" href="https://www.zillow.com/homes/{zl[0]}_rb/" rel="noopener noreferrer nofollow">Homes for sale ↗</a></div></div>\n')
    yoy = s["yoy"]
    lead = (f"{short(name)} is a {s['kind']} in {t['c']}, New Jersey. A typical home here is about {rounded(price)}, {'up' if yoy >= 0 else 'down'} {abs(yoy):.1f}% over the past year. "
            f"Property taxes run about {tax:.2f}% of a home's value, roughly ${taxyr:,} a year on a typical home.")
    out.append(f'<p class="lead">{esc(lead)}</p>\n<div class="grid">\n')
    out.append('<section class="card" aria-labelledby="fy"><div class="row"><span class="lab" id="fy">FOR YOU</span><span class="chip" id="foryou-chip" hidden></span></div>\n'
               '<div id="foryou-body" style="display:contents">\n<div class="big" id="fy-total">– <small>a month</small></div>\n<p class="txt" id="fy-msg"></p>\n'
               '<div class="bar" id="fy-bar" role="img" aria-label="Payment split"></div>\n'
               '<div class="kv"><span>Mortgage</span><b id="fy-pi"></b><span>Property tax</span><b id="fy-tax"></b><span>Insurance</span><b id="fy-ins"></b><span>Cash to buy (estimate)</span><b id="fy-cash"></b></div>\n'
               '<label class="inc" for="inc-in">Household income <input id="inc-in" inputmode="numeric" autocomplete="off" placeholder="e.g. 150,000"></label>\n'
               '<div class="muted"><span id="fy-assume"></span> · <a href="../../#find">Change in the full tool</a></div></div>\n'
               '<noscript><p class="txt">Turn on JavaScript to see a monthly payment for your income.</p></noscript></section>\n')

    # home prices and taxes
    out.append('<section class="card"><h2>Home prices</h2>\n')
    out.append(f'<div class="row" style="align-items:baseline"><span class="big" style="font-size:36px">{money(price)}</span>'
               f'<span class="{trend(yoy)}">{signed(yoy)}% in a year</span></div>\n')
    p = s["p"]
    if p:
        p10, p25, p50, p75, p90 = p
        w = p90 - p10
        k = money_k
        out.append(f'<div class="txt">Most homes sell for <b>{k(p25)} to {k(p75)}</b>. Median of {s["n_sales"]} sales in the last 12 months.</div>\n')
        out.append(f'<div class="rng" role="img" aria-label="Price range: lowest tenth of sales below {k(p10)}, middle half between {k(p25)} and {k(p75)}, highest tenth above {k(p90)}">'
                   f'<div class="t"></div><div class="m" style="left:{(p25 - p10) / w * 100:.1f}%;right:{(p90 - p75) / w * 100:.1f}%"></div>'
                   f'<div class="k" style="left:calc({(p50 - p10) / w * 100:.1f}% - 2px)"></div></div>\n')
        out.append(f'<div class="scale"><span>{k(p10)}</span><span>median {k(p50)}</span><span>{k(p90)}</span></div>\n')
    else:
        many = "s" if len(zl) > 1 else ""
        out.append(f'<div class="txt">Zillow\'s typical home value across the town\'s ZIP code{many}. Only {s["n_sales"]} recorded sales in the last 12 months, '
                   'too few for a reliable median, so this is an estimate of the market, not a median of sales.</div>\n')
    chg = s["taxChg"]
    chg_txt = "" if chg is None or chg == 0 or chg < -10 else f", {'up' if chg > 0 else 'down'} {num(abs(chg))}% from last year"
    out.append(f'<div class="sec"><h2 style="margin:0 0 4px">Property taxes</h2><div class="txt"><b style="font-size:20px;color:#1b1f24">About ${taxyr:,} a year</b> '
               f'on a typical home. {tax:.2f}% of value{chg_txt}.</div></div>')
    if s["age55"]:
        out.append('<p class="muted" style="margin:0">Part of this area is age-restricted (55+) housing. That pulls the typical value down and does not describe homes open to all buyers.</p>')
    out.append('</section>\n')

    # living here
    facts = []
    cm = s["cm"]
    if cm:
        facts.append(("Train", f"{esc(cm['st'])} station, {num(cm['stMi'])} mi", f"{SYSTEM.get(cm['sys'], cm['sys'])} · {num(cm['nyc'])} mi (straight line) to Midtown Manhattan"))
    sd = main.get("schD")
    if sd:
        grad = f", {sd['grad']}% graduate in four years" if sd.get("grad") is not None else ""
        facts.append(("Schools", f"{esc(sd['name'])} district", f"{sd['prof']}% of students met state reading and math standards{grad}. {SPR}"))
    else:
        facts.append(("Schools", "No matching district in the state reports", SPR))
    note = {2: " Small town: a few incidents move the rate a lot.",
            1: " Property crime is probably inflated by shoppers and visitors, since the rate divides by residents only."}.get(main.get("crimeFlag"), "")
    facts.append(("Reported crime", f"{num(main['vio'])} violent crimes per 1,000 people",
                  f"{num(main['prop'])} property crimes per 1,000 · NJ State Police ({CRIME_SRC[main['crimeKind']]}, {app['crimeYrs']}).{note}"))
    fl = s["flood"]
    pct = "under 1" if fl["share"] < 0.01 else f"about {round(fl['share'] * 100)}"
    facts.append(("Flood risk", FLOOD[fl["level"]], f"{pct}% of homes carry a federal flood policy in a mapped zone. "
                  'Check the <a href="https://msc.fema.gov/portal/home" rel="noopener noreferrer">FEMA map</a> for a specific address.'))
    rc = s["rc"]
    rc_txt = "" if not rc else " This town has a local rent control ordinance" + ("" if rc.get("est") else f" ({esc(rc['rule'])})") + "; confirm the rules with the town."
    facts.append(("Rent", f"{money(s['rent'])} a month", f"{s['rentLabel']} · if you'd rather rent first.{rc_txt}"))
    out.append('<section class="card living"><h2>Living here</h2>' + "".join(
        f'<div class="fact"><div class="l">{l}</div><b>{b}</b><div class="s">{x}</div></div>' for l, b, x in facts) + '</section>\n</div>\n')

    # ZIP cards for towns with several ZIPs: tap one to compare it with the town (town.js)
    zcards = []
    if len(zl) > 1:
        sn = short(name)
        for z in sorted(s["zs"], key=lambda z: z["zip"]):
            zn = mail_name(z["area"])
            zcards.append([z["zip"], zn, round(z["price"]), z["yoy"], z["rent"], 1 if sn.startswith(zn) else 0])   # the app's typical home, same as the homepage map
        cards = "".join(f'<button class="zc" type="button" data-z="{zp}" aria-pressed="false"><span class="zz">{zp}</span><b>{esc(zn)}</b><span class="zv">{money(round(zv / 1000) * 1000)}</span>'
                        f'<span class="zs">{signed(zy)}% in a year<span class="zr"> · rent {money(zr)}</span></span></button>' for zp, zn, zv, zy, zr, _ in zcards)
        how = ("The town figure above covers the whole town, so it can differ." if s["p"] else
               "The town's typical home above is the middle of these values.")
        out.append(f'<section class="card zips" id="zips" aria-labelledby="zh"><h2 id="zh">ZIP codes in {esc(sn)}</h2>'
                   f'<p class="txt">{esc(sn)}\'s neighborhoods have their own ZIP codes and mailing names. Tap one to compare it with the town.</p>'
                   f'<div class="zcs">{cards}</div><p class="zpick" id="zpick" aria-live="polite" hidden></p>'
                   f'<p class="muted" style="margin:0">ZIP values are each ZIP\'s typical home, the same as on the homepage map: recent sales where there are enough, otherwise Zillow\'s value ({month(meta["valueMonth"])}). The 1-year change is Zillow\'s. {how} '
                   'A ZIP can also reach into a neighboring town.</p></section>\n')
    else:
        out.append("\n")
    sims = similar(s, by_county)
    if sims:
        links = " · ".join(f'<a href="../{o["t"]["s"]}/">{esc(o["t"]["n"])}</a> ({money_k(o["price"])})' for o in sims)
        out.append(f'<section class="card similar"><div><b>Other towns in {esc(t["c"])} at a similar price:</b> {links}</div>'
                   f'<a href="../#county-{cslug(county)}">See every town in {esc(t["c"])} →</a></section>\n')
    tax_year = re.search(r"(\d{4})", meta["taxSource"]).group(1)
    mort = num(meta["mort"])
    out.append(f'<p class="src">Sources: NJ Division of Taxation home sales ({month(app["win"][0])} to {month(app["win"][1])}) and {tax_year} tax rates, '
               f'Zillow Research ({month(meta["valueMonth"])}), NJ State Police, NJ Transit, NJ Department of Education, FEMA, Freddie Mac ({mort}% on {day(meta["mortDate"])}). '
               f'Monthly cost assumes a 30-year loan at {mort}% plus a credit-score spread, with estimated insurance. Estimates for education, not financial advice. '
               'Crime and school data are imperfect, describe places and not the people who live there, and should not be the only basis for where you choose to live.</p>\n')
    td = {"price": price, "county": county, "tax": tax, "floodAdd": s["floodAdd"], "mort": meta["mort"]}
    if zcards:
        td.update(name=short(name), zips=zcards)   # [zip, mailing name, value, 1-year %, rent, 1 if the name is the town's own]
    out.append('<script type="application/json" id="town-data">' + json.dumps(td, separators=(",", ":")) + "</script>\n</main>\n")
    out.append(footer("../../", "../", f"Garden State Yield: data problem on {name}, NJ", cfg["CONTACT_EMAIL"], "../assets/town.js"))
    return "".join(out)


def directory(summ, app):
    cfg = app["CONFIG"]
    site, n = cfg["SITE_URL"], len(summ)
    title = f"New Jersey Towns: Home Prices & Property Taxes ({n})"
    desc = f"Look up {n} New Jersey towns by name, neighborhood or ZIP: typical home price, property tax rate, commute, schools and rent. Free, from public data."
    out = [head(title, desc, site + "towns/", {"brand": cfg["brand"], "site": site}, "assets/town.css"), header("../", "./", search=False)]
    out.append('<main id="main" class="dir">\n<div class="look"><h1>Look up a town</h1>\n'
               '<p class="lead">Type a town, a neighborhood or a ZIP code. Every ZIP code belongs to one town page, with prices, taxes, commute and schools.</p>\n'
               '<div class="lq"><label class="vh" for="lq">Town, neighborhood or ZIP code</label>'
               '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="m13 13 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
               '<input id="lq" type="search" autocomplete="off" placeholder="Try Woodbridge, Iselin or 08830" aria-controls="lresults"></div>\n'
               '<ul class="hits" id="lresults" hidden></ul><p class="nohit" id="lnone" hidden>No New Jersey town or ZIP matches that. Check the spelling, or browse the list below.</p></div>\n')
    counties = sorted({s["t"]["c"] for s in summ})
    opts = "".join(f'<option value="{cslug(c.replace(" County", ""))}">{esc(c.replace(" County", ""))}</option>' for c in counties)
    prices = "".join(f'<option value="{p}">${p:,}</option>' for p in (300000, 400000, 500000, 650000, 800000))
    out.append(f'<section class="card browse" aria-labelledby="bh"><div class="row"><h2 id="bh">Browse all {n} towns</h2><span class="muted" id="bcount">Showing all {n}</span></div>\n'
               f'<div class="flts"><label>County<select id="fc"><option value="">All counties</option>{opts}</select></label>'
               f'<label>Max typical price<select id="fp"><option value="0">Any price</option>{prices}</select></label>'
               '<label>Sort by<select id="fs"><option value="name">Name (A to Z)</option><option value="plo">Price (lowest first)</option>'
               '<option value="phi">Price (highest first)</option><option value="tax">Tax rate (lowest first)</option></select></label></div>\n')
    rows = []
    for s in sorted(summ, key=lambda s: s["t"]["n"].lower()):
        t, cn = s["t"], s["t"]["c"].replace(" County", "")
        zt = t["z"][0] if len(t["z"]) == 1 else f'{len(t["z"])} ZIP codes'
        rows.append(f'<tr data-c="{cslug(cn)}" data-p="{s["price"]}" data-x="{s["tax"]}"><td><a href="{t["s"]}/">{esc(t["n"])}</a><small>{esc(cn)} · {zt}</small></td>'
                    f'<td>{esc(cn)}</td><td>{zt}</td><td class="n"><b>{money(s["price"])}</b></td><td class="n">{s["tax"]:.2f}%</td></tr>')
    out.append('<div class="wrap"><table id="ttable"><thead><tr><th scope="col">Town</th><th scope="col">County</th><th scope="col">ZIP codes</th>'
               f'<th scope="col" class="n">Typical home</th><th scope="col" class="n">Tax rate</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div>\n'
               '<button class="btn" type="button" id="bmore" hidden>Show 24 more</button></section>\n')
    tax_year = re.search(r"(\d{4})", app["meta"]["taxSource"]).group(1)
    out.append(f'<p class="src">Typical home is the median of recent sales where there are enough, otherwise Zillow\'s home value. Tax rate is the town\'s {tax_year} effective rate. '
               'Estimates from public data, not advice. Investing? Rents, Section 8 and cash flow by ZIP code are in <a href="../#zips">investor mode</a>.</p>\n')
    out.append("</main>")
    out.append(footer("../", "./", "Garden State Yield: data problem on New Jersey towns", cfg["CONTACT_EMAIL"], "assets/town.js"))
    return "".join(out)


def build():
    app = load_app()
    Z = {z["zip"]: z for z in app["ZIPP"]}
    towns = json.load(open(os.path.join(TOWNS, "towns.json"), encoding="utf-8"))
    missing = sorted({z for t in towns for z in t["z"] if z not in Z})
    if missing:
        sys.exit("towns.json has ZIPs the app doesn't know: " + ", ".join(missing))
    summ = [summarize(t, Z, app) for t in towns]
    by_county = {}
    for s in summ:
        by_county.setdefault(s["t"]["c"], []).append(s)
    files = {f"towns/{s['t']['s']}/index.html": town_page(s, by_county, app) for s in summ}
    files["towns/index.html"] = directory(summ, app)
    idx = [{"n": s["t"]["n"], "c": s["t"]["c"], "s": s["t"]["s"], "z": s["t"]["z"], "m": [mail_name(Z[z]["area"]) for z in s["t"]["z"]], "p": s["price"]} for s in summ]
    files["towns/towns.json"] = json.dumps(idx, ensure_ascii=False, separators=(",", ":"))
    return files


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    apply = "--apply" in sys.argv
    show = sys.argv[sys.argv.index("--show") + 1] if "--show" in sys.argv else None
    files = build()
    changed = []
    for rel, new in files.items():
        path = os.path.join(ROOT, rel)
        old = open(path, encoding="utf-8").read() if os.path.exists(path) else None
        if old == new:
            continue
        changed.append(rel)
        if apply:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, "w", encoding="utf-8", newline="\n") as f:
                f.write(new)
        elif show and f"/{show}/" in rel or (not show and len(changed) <= 3):
            print(f"--- {rel}" + (" (new)" if old is None else ""))
            if old is not None:
                a, b = old.split("\n"), new.split("\n")
                for i in range(max(len(a), len(b))):
                    x, y = (a[i] if i < len(a) else ""), (b[i] if i < len(b) else "")
                    if x != y:
                        j = next((k for k in range(min(len(x), len(y))) if x[k] != y[k]), min(len(x), len(y)))
                        print(f"  line {i + 1}, from character {j + 1}:\n    now: {x[max(0, j - 60):j + 140]}\n    new: {y[max(0, j - 60):j + 140]}")
                        if not show:
                            break
    verb = "Wrote" if apply else "Would change"
    print(f"{verb} {len(changed)} of {len(files)} files." + ("" if apply or not changed else " Run with --apply to write."))


if __name__ == "__main__":
    main()
