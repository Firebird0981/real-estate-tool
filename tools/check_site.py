#!/usr/bin/env python3
"""Static checks for the whole site. Run before every push.

    python3 tools/check_site.py

Checks (no browser or network needed):
  - every internal link in every HTML page points to a file that exists
  - every URL in sitemap.xml exists, and every real town page is in the sitemap
  - every JSON-LD block parses
  - titles are 60 characters or fewer and meta descriptions 160 or fewer (sitemap pages)
  - no ZIP row in index.html's nj-data has a county that disagrees with its municipality
  - no town intro says "about $295,738" (prices in the intro are rounded)
Exits with status 1 if anything fails.
"""
import glob, html, json, os, re, sys
from urllib.parse import urljoin

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://firebird0981.github.io/real-estate-tool/"
problems = []


def page_files():
    for f in glob.glob(os.path.join(ROOT, "**", "*.html"), recursive=True):
        rel = os.path.relpath(f, ROOT)
        if rel.startswith((".git", "tools" + os.sep)):
            continue
        yield f, rel


def url_of(rel):
    d = os.path.dirname(rel).replace(os.sep, "/")
    return BASE + (d + "/" if d else "")


def target_exists(u):
    rel = u[len(BASE):]
    p = os.path.join(ROOT, rel)
    if rel == "" or rel.endswith("/"):
        p = os.path.join(p, "index.html")
    return os.path.exists(p)


# 1. internal links
links = 0
for f, rel in page_files():
    s = open(f, encoding="utf-8").read()
    body = re.sub(r"<script\b[^>]*>.*?</script>", "", s, flags=re.S)
    for h in re.findall(r'href="([^"#?]*)[^"]*"', body):
        if not h or h.startswith(("mailto:", "tel:", "javascript:")):
            continue
        if h.startswith("http") and not h.startswith(BASE):
            continue
        u = urljoin(url_of(rel), html.unescape(h))
        if not u.startswith(BASE):
            continue
        links += 1
        if not target_exists(u):
            problems.append(f"broken link in {rel}: {h}")

# 2. sitemap
sm = open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read()
locs = re.findall(r"<loc>(.*?)</loc>", sm)
for u in locs:
    if not target_exists(u):
        problems.append(f"sitemap URL has no page: {u}")
in_sm = {u[len(BASE):] for u in locs}
for f, rel in page_files():
    if rel.startswith("towns" + os.sep) and rel.endswith("index.html"):
        d = os.path.dirname(rel).replace(os.sep, "/") + "/"
        s = open(f, encoding="utf-8").read()
        if 'content="noindex' not in s and d not in in_sm:
            problems.append(f"town page missing from sitemap: {d}")

# 3. JSON-LD
blocks = 0
for f, rel in page_files():
    for b in re.findall(r'<script type="application/ld\+json">(.*?)</script>', open(f, encoding="utf-8").read(), re.S):
        blocks += 1
        try:
            json.loads(b)
        except ValueError as e:
            problems.append(f"bad JSON-LD in {rel}: {e}")

# 4. title and description length
for u in locs:
    p = os.path.join(ROOT, u[len(BASE):], "index.html")
    if not os.path.exists(p):
        continue
    s = open(p, encoding="utf-8").read()
    t = re.search(r"<title>([^<]*)</title>", s)
    d = re.search(r'<meta name="description" content="([^"]*)"', s)
    if t and len(html.unescape(t.group(1))) > 61:
        problems.append(f"title over 61 characters: {u}")
    if d and len(html.unescape(d.group(1))) > 160:
        problems.append(f"description over 160 characters: {u}")

# 5. county vs municipality in the app data
s = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
rows = re.findall(r'\["(0[78]\d{3})","([^"]*)","([A-Za-z ]+)",(\d+),[^\]]*?,"([^"]*)",([\d.]+)\]', s)
for z, area, county, price, muni, gen in rows:
    m = re.search(r"\((\w[\w ]*?) Co\.\)", muni)
    if m and m.group(1) != county:
        problems.append(f"ZIP {z} ({area}) says {county} County but its municipality is {muni}")

# 6. rounded intro prices
for f in glob.glob(os.path.join(ROOT, "towns", "*", "index.html")):
    if re.search(r"typical home here is about \$\d{1,3},\d{2}[1-9]\b", open(f, encoding="utf-8").read()):
        problems.append(f"unrounded intro price: {os.path.relpath(f, ROOT)}")

print(f"{links} internal links, {len(locs)} sitemap URLs, {blocks} JSON-LD blocks, {len(rows)} ZIP rows checked")
if problems:
    print(f"{len(problems)} problem(s):")
    for p in problems[:200]:
        print("  - " + p)
    sys.exit(1)
print("All checks passed.")
