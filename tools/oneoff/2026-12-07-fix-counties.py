"""Fix the two wrong-county ZIPs in Garden State Yield (run from the repo root).

08887 Three Bridges is in Readington Township (Hunterdon), not Branchburg.
07865 Port Murray is in Mansfield Township, Warren County, not Hunterdon.
"""
import json, re, os, glob, html

R = os.getcwd()
B = "https://firebird0981.github.io/real-estate-tool/"


def rd(p): return open(os.path.join(R, p), encoding="utf-8").read()
def wr(p, s):
    os.makedirs(os.path.dirname(os.path.join(R, p)) or ".", exist_ok=True)
    open(os.path.join(R, p), "w", encoding="utf-8").write(s)
def once(s, old, new):
    assert s.count(old) == 1, ("expected once", old[:80], s.count(old))
    return s.replace(old, new)


# ---------- 1. app data (index.html) ----------
s = rd("index.html")
s = once(s, '["07865","Port Murray (Mansfield)","Hunterdon",', '["07865","Port Murray (Mansfield)","Warren",')
s = once(s, '["08887","Branchburg","Hunterdon",342231,4.4,2510,2990,1.737,null,null,1,null,null,"Branchburg Twp (Somerset Co.)",1.709]',
            '["08887","Three Bridges (Readington)","Hunterdon",342231,4.4,2510,2990,2.031,null,null,1,null,null,"Readington Twp",2.798]')
s = once(s, '"08887":"1805"', '"08887":"1022"')            # sales district: Readington, not Branchburg
s = once(s, '"08887":[0.36,5.7,"t",0]', '"08887":[0.23,4.5,"t",0]')   # town crime: Readington's
s = once(s, '"07865":399,"08887":329}', '"07865":399,"08887":273}')   # school district: Readington's
wr("index.html", s)

# ---------- 2. Mansfield: new Warren County page ----------
old_m = "towns/mansfield-township-hunterdon-county-nj/index.html"
new_slug = "mansfield-township-warren-county-nj"
m = rd(old_m)
m = m.replace("Mansfield Township (Hunterdon County)", "Mansfield Township (Warren County)")
m = m.replace("Mansfield%20Township%20(Hunterdon%20County)", "Mansfield%20Township%20(Warren%20County)")
m = m.replace("mansfield-township-hunterdon-county-nj", new_slug)
m = m.replace("township in Hunterdon County", "township in Warren County")
m = m.replace("#county-hunterdon", "#county-warren")
m = m.replace(">Hunterdon County</a>", ">Warren County</a>")
m = m.replace("Township · Hunterdon County · ZIP", "Township · Warren County · ZIP")
m = m.replace('"county":"Hunterdon"', '"county":"Warren"')
sim_old = re.search(r'<b>Other towns in Hunterdon County at a similar price:</b>.*?</div><a href="\.\./#county-warren">See every town in Hunterdon County →</a>', m, re.S)
assert sim_old, "similar block"
m = m.replace(sim_old.group(0),
    '<b>Other towns in Warren County at a similar price:</b> <a href="../independence-nj/">Independence</a> ($472k) · '
    '<a href="../hackettstown-nj/">Hackettstown</a> ($502k) · <a href="../knowlton-nj/">Knowlton</a> ($457k)</div>'
    '<a href="../#county-warren">See every town in Warren County →</a>')
assert "Hunterdon" not in m, [x.start() for x in re.finditer("Hunterdon", m)]
wr(f"towns/{new_slug}/index.html", m)


# ---------- 3. forwarding pages for the two retired addresses ----------
def moved(title, target_rel, target_abs, reason):
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} | Garden State Yield</title>
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="{target_abs}">
<meta http-equiv="refresh" content="0; url={target_rel}">
<style>body{{margin:0;font-family:system-ui,sans-serif;background:#f6f2ea;color:#1c2420}}main{{max-width:560px;margin:15vh auto;padding:24px}}a{{color:#1f4a37;font-weight:600}}</style>
</head><body><main><h1 style="font-size:22px">This page has moved</h1>
<p>{html.escape(reason)}</p><p><a href="{target_rel}">Go to {html.escape(title)} →</a></p></main></body></html>
"""

wr("towns/branchburg-township-hunterdon-county-nj/index.html",
   moved("Readington, NJ", "../readington-nj/", B + "towns/readington-nj/",
         "ZIP code 08887 (Three Bridges) is in Readington Township, Hunterdon County. We had it listed under Branchburg by mistake."))
wr("towns/mansfield-township-hunterdon-county-nj/index.html",
   moved("Mansfield Township (Warren County), NJ", f"../{new_slug}/", B + f"towns/{new_slug}/",
         "Mansfield Township (Port Murray, ZIP 07865) is in Warren County. We had it listed under Hunterdon County by mistake."))

# ---------- 4. Readington page now covers 08887 too ----------
r = rd("towns/readington-nj/index.html")
r = once(r, "Township · Hunterdon County · ZIP 08889</div>", "Township · Hunterdon County · ZIPs 08889, 08887</div>")
wr("towns/readington-nj/index.html", r)

# ---------- 5. towns.json ----------
tj = json.loads(rd("towns/towns.json"))
tj = [t for t in tj if t["s"] != "branchburg-township-hunterdon-county-nj"]
for t in tj:
    if t["s"] == "readington-nj": t["z"] = ["08889", "08887"]
    if t["s"] == "mansfield-township-hunterdon-county-nj":
        t.update(n="Mansfield Township (Warren County)", c="Warren County", s=new_slug)
assert len(tj) == 437
wr("towns/towns.json", json.dumps(tj, separators=(",", ":"), ensure_ascii=False))

# ---------- 6. towns index ----------
ti = rd("towns/index.html")
li_b = re.search(r'<li data-s="branchburg township \(hunterdon county\)[^"]*"><a href="branchburg-township-hunterdon-county-nj/">.*?</li>', ti).group(0)
ti = once(ti, li_b, "")
li_m = re.search(r'<li data-s="mansfield township \(hunterdon county\)[^"]*"><a href="mansfield-township-hunterdon-county-nj/">.*?</li>', ti).group(0)
ti = once(ti, li_m, "")
new_li = (f'<li data-s="mansfield township (warren county), nj 07865 port murray (mansfield)"><a href="{new_slug}/">'
          'Mansfield Township (Warren County)<span>$482k</span></a></li>')
ti = once(ti, '<li data-s="independence, nj', new_li + '<li data-s="independence, nj')
ti = once(ti, '<li data-s="readington, nj 08889 whitehouse station (readington)">',
              '<li data-s="readington, nj 08889 whitehouse station (readington) 08887 three bridges (readington)">')
ti = once(ti, "Hunterdon County <span class=\"muted\">(19 towns)</span>", "Hunterdon County <span class=\"muted\">(17 towns)</span>")
ti = once(ti, "Warren County <span class=\"muted\">(9 towns)</span>", "Warren County <span class=\"muted\">(10 towns)</span>")
ti = ti.replace("438 New Jersey towns", "437 New Jersey towns").replace("for 438 towns", "for 437 towns")
wr("towns/index.html", ti)

# ---------- 7. Hunterdon pages that linked to the two wrong pages ----------
P = {}
for f in glob.glob(os.path.join(R, "towns/*/index.html")):
    t = open(f, encoding="utf-8").read()
    md = re.search(r'id="town-data">(\{.*?\})<', t); mh = re.search(r"<h1>(.*?), NJ</h1>", t)
    if md and mh: P[f.split("/")[-2]] = (json.loads(md.group(1)), mh.group(1))
bad = {"branchburg-township-hunterdon-county-nj", "mansfield-township-hunterdon-county-nj"}
def k(v): return f"${round(v/1e6,2):g}M" if v >= 1e6 else f"${round(v/1000):.0f}k"
fixed = []
for slug, (d, name) in P.items():
    if d["county"] != "Hunterdon" or slug in bad: continue
    p = f"towns/{slug}/index.html"; t = rd(p)
    blk = re.search(r'(<b>Other towns in Hunterdon County at a similar price:</b> )(.*?)(</div>)', t)
    if not blk: continue
    links = re.findall(r'<a href="\.\./([^/]+)/">', blk.group(2))
    if not bad & set(links): continue
    keep = [x for x in links if x not in bad]
    pool = sorted((abs(v[0]["price"] - d["price"]), s2) for s2, v in P.items()
                  if v[0]["county"] == "Hunterdon" and s2 not in bad and s2 != slug and s2 not in keep)
    while len(keep) < len(links): keep.append(pool.pop(0)[1])
    keep.sort(key=lambda s2: abs(P[s2][0]["price"] - d["price"]))
    body = " · ".join(f'<a href="../{s2}/">{P[s2][1]}</a> ({k(P[s2][0]["price"])})' for s2 in keep)
    t = t.replace(blk.group(0), blk.group(1) + body + blk.group(3))
    wr(p, t); fixed.append(slug)
print("similar-links fixed on:", fixed)

# ---------- 8. sitemap ----------
sm = rd("sitemap.xml")
for slug in bad:
    sm = re.sub(r"\s*<url><loc>" + re.escape(B + f"towns/{slug}/") + r"</loc>.*?</url>", "", sm, flags=re.S)
lm = re.search(r"<lastmod>([^<]+)</lastmod>", sm).group(1)
sm = sm.replace("</urlset>", f"<url><loc>{B}towns/{new_slug}/</loc><lastmod>{lm}</lastmod></url>\n</urlset>")
wr("sitemap.xml", sm)
print("sitemap urls:", sm.count("<loc>"))
