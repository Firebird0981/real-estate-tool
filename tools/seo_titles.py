#!/usr/bin/env python3
"""Keep page titles, descriptions and breadcrumbs consistent across the site.

    python3 tools/seo_titles.py            # dry run: says how many pages would change
    python3 tools/seo_titles.py --apply    # writes the changes

For every page in sitemap.xml it sets:
  - <title> (60 characters or fewer) and <meta name="description"> (160 or fewer), built from
    the page's own <h1> and intro sentence; town pages also get matching og:title/og:description
  - town pages: BreadcrumbList JSON-LD (Garden State Yield > New Jersey towns > Town)
  - town pages: the intro's "about $295,738" rounded to the nearest $1,000 ($10,000 above $1M)
The homepage keeps its hand-written share text (og: tags). Running it twice changes nothing.
"""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://firebird0981.github.io/real-estate-tool/"
INTRO = re.compile(r"is an? ([\w\s-]+?) in (\w[\w\s]*?) County, New Jersey\. A typical home here is about \$([\d,]+), "
                   r"(up|down) ([\d.]+)% over the past year\. Property taxes run about ([\d.]+)% of a home's value, roughly \$([\d,]+) a year")


def rounded(n):
    n = int(str(n).replace(",", ""))
    return f"${round(n, -4 if n >= 1_000_000 else -3):,}"


def set_meta(s, attr, key, value):
    pat = re.compile(r'(<meta\s+%s="%s"\s+content=")[^"]*(")' % (attr, re.escape(key)))
    return pat.sub(lambda m: m.group(1) + html.escape(value, quote=True) + m.group(2), s, count=1)


def proposed(rel, s, n_towns):
    d = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', s).group(1))
    if rel == "":
        return ("Garden State Yield: Free NJ Home Buying & Rental Tools",
                "Free New Jersey home buying and investing tools. See which towns fit your income and the real monthly cost of a home, using each town's tax rate.")
    if rel == "towns/":
        return (f"New Jersey Towns: Home Prices & Property Taxes ({n_towns})",
                f"Look up {n_towns} New Jersey towns: typical home price, property tax rate, commute, schools, safety and rent. Free, from public data.")
    town = html.unescape(re.search(r"<h1>([^<]*)</h1>", s).group(1)).replace(", NJ", "")
    title = f"{town}, NJ Home Prices, Property Taxes & Commute"
    for alt in (f"{town}, NJ Home Prices & Property Taxes", f"{town}, NJ Home Prices & Taxes", f"{town}: Home Prices & Taxes"):
        if len(title) > 60:
            title = alt
    m = INTRO.search(d) or INTRO.search(html.unescape(re.sub(r"<[^>]+>", "", s)))
    if m:
        kind, county, price, ud, chg, rate, taxd = m.groups()
        desc = f"{town} ({county} County): typical home about {rounded(price)}, {ud} {chg}% in a year. Property tax about {rate}%, roughly ${taxd}/yr. See the monthly cost."
        if len(desc) > 160:
            desc = f"{town}, NJ: typical home about {rounded(price)}, property tax about {rate}% (roughly ${taxd}/yr). See the full monthly cost."
    else:
        desc = d if len(d) <= 160 else d[:157].rsplit(" ", 1)[0] + "…"
    return title, desc


def main():
    apply = "--apply" in sys.argv
    locs = re.findall(r"<loc>(.*?)</loc>", open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read())
    n_towns = sum(1 for u in locs if u.startswith(BASE + "towns/") and u != BASE + "towns/")
    changed = 0
    for u in locs:
        rel = u[len(BASE):]
        path = os.path.join(ROOT, rel, "index.html")
        s = orig = open(path, encoding="utf-8").read()
        title, desc = proposed(rel, s, n_towns)
        s = re.sub(r"<title>[^<]*</title>", "<title>" + html.escape(title) + "</title>", s, count=1)
        s = set_meta(s, "name", "description", desc)
        is_town = rel.startswith("towns/") and rel != "towns/"
        if is_town:
            s = set_meta(s, "property", "og:title", title)
            s = set_meta(s, "property", "og:description", desc)
            s = re.sub(r"(A typical home here is about )\$(\d{1,3}(?:,\d{3})+)", lambda m: m.group(1) + rounded(m.group(2)), s, count=1)
            if '"BreadcrumbList"' not in s:
                h1 = html.unescape(re.search(r"<h1>([^<]*)</h1>", s).group(1))
                crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Garden State Yield", "item": BASE},
                    {"@type": "ListItem", "position": 2, "name": "New Jersey towns", "item": BASE + "towns/"},
                    {"@type": "ListItem", "position": 3, "name": h1, "item": u}]}
                tag = '<script type="application/' + 'ld+json">' + json.dumps(crumbs, separators=(",", ":")) + "</" + "script>"
                s = s.replace("</head>", tag + "\n</head>", 1)
        if s != orig:
            changed += 1
            if apply:
                open(path, "w", encoding="utf-8").write(s)
    print(("Changed " if apply else "Would change ") + f"{changed} of {len(locs)} pages." + ("" if apply or not changed else " Run with --apply to write."))


if __name__ == "__main__":
    main()
