#!/usr/bin/env python3
"""One-time patch (Dec 10, 2026): phone homepage opens on the map.

Phones: the map shows first, plain beige, with a "Type your income above" note on it; the
results card ("Homes up to about ...") and the legend appear once an income is typed.
The "See it on the map" button is gone. Desktop is unchanged (it still starts at $120,000).
A saved income (from an earlier visit) still fills in on both.
Run once from the repo root: python3 tools/oneoff/2026-12-10-map-first-phone.py
"""
import sys
P = "index.html"
s = open(P, encoding="utf-8").read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit(f"expected {count} match(es), found {n}: {old[:80]!r}")
    s = s.replace(old, new)

# --- HTML
rep('<input id="hm-inc" type="text" inputmode="numeric" autocomplete="off" value="120,000" placeholder="120,000" maxlength="9">',
    '<input id="hm-inc" type="text" inputmode="numeric" autocomplete="off" value="" placeholder="e.g. 120,000" maxlength="9">')
rep('<rect id="hmLocBox" fill="rgba(31,74,55,.18)" stroke="#1f4a37" stroke-width="1.5" vector-effect="non-scaling-stroke"></rect></svg>\n        </div>',
    '<rect id="hmLocBox" fill="rgba(31,74,55,.18)" stroke="#1f4a37" stroke-width="1.5" vector-effect="non-scaling-stroke"></rect></svg>\n'
    '        <button type="button" class="hm-prompt" id="hmPrompt" hidden><b>Type your income above</b><span>and every New Jersey ZIP code turns green, amber or gray for what fits.</span></button>\n'
    '        </div>')
rep('      <button type="button" class="hm-btn ghost hm-mapbtn" id="hmMapBtn">See it on the map</button>\n', '')

# --- CSS
rep('#home .hm-mapbtn{display:none}\n',
    '#home .hm-prompt{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:min(250px,80%);display:flex;flex-direction:column;gap:4px;align-items:center;text-align:center;'
    'background:var(--h-card);border:1px solid #d9d1c1;border-radius:14px;padding:13px 16px;box-shadow:0 6px 20px rgba(28,36,32,.14);font-family:inherit;color:var(--h-ink2);cursor:pointer}\n'
    '#home .hm-prompt b{font-size:16px;color:var(--h-acc)}#home .hm-prompt span{font-size:14px;line-height:1.4}\n'
    '#home.no-inc .hm-legend{display:none}\n')
rep('''  #home .hm-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"ov" "mapbtn" "map" "sel" "more";grid-template-rows:none;row-gap:16px}
  #home .hm-mapbtn{display:flex;grid-area:mapbtn;align-self:stretch;width:100%}
  #home .hm-mapcard{display:none;padding:12px 10px 10px}
  #home.map-on .hm-mapcard{display:flex}#home.map-on .hm-mapbtn{display:none}
''', '''  #home .hm-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"map" "sel" "ov" "more";grid-template-rows:none;row-gap:16px}
  #home .hm-mapcard{padding:12px 10px 10px}
  #home.no-inc .hm-ov{display:none}
''')

# --- JS
rep('''    paths.forEach(p=>{ const r = R && R.by[p.dataset.z]; p.setAttribute("fill", r ? FILL[r.st] : "url(#hm-nodata)"); if (!r) n.nd++; });''',
    '''    paths.forEach(p=>{ const r = R && R.by[p.dataset.z]; p.setAttribute("fill", !R ? "#dcd6c8" : r ? FILL[r.st] : "url(#hm-nodata)"); if (!r) n.nd++; });''')
rep('''    paint(); renderOv(); renderSel();
  }''', '''    H.classList.toggle("no-inc", !R); $("hmPrompt").hidden = !!R;
    paint(); renderOv(); renderSel(); tapNote();
  }''')
rep('''    $("hmTapNote").textContent = touchy() ? (on ? "Zoomed in. Drag to move around; tap an area to see its numbers." : "Tap any area to see its numbers.")
      : "Use + and − to zoom, drag to move around. Click any area for its numbers.";
  }''', '''    tapNote();
  }
  // the line under the map; on phones it also points to the results card below the map
  function tapNote(){
    const below = isPhone() && R ? " Your results are below the map." : "";
    $("hmTapNote").textContent = touchy() ? (zoomed ? "Zoomed in. Drag to move around; tap an area to see its numbers." : "Tap any area to see its numbers.") + below
      : "Use + and − to zoom, drag to move around. Click any area for its numbers.";
  }''')
rep('''  $("hmMapBtn").onclick = ()=>{ H.classList.add("map-on"); requestAnimationFrame(extras); requestAnimationFrame(()=>$("hmMapCard").scrollIntoView({behavior:"smooth", block:"start"})); };
''', '''  $("hmPrompt").onclick = ()=>inp.focus();
''')
rep('''  try{ const sv = (typeof store!=="undefined") ? store.get("binp", {}) : {}; if (sv && +sv.inc>=20000) inp.value = Number(sv.inc).toLocaleString("en-US"); }catch(e){}''',
    '''  try{ const sv = (typeof store!=="undefined") ? store.get("binp", {}) : {}; if (sv && +sv.inc>=20000) inp.value = Number(sv.inc).toLocaleString("en-US"); }catch(e){}
  // phones open on the map with no income (the results card comes after one is typed); desktop starts at $120,000
  if (!incOf() && !isPhone()) inp.value = "120,000";''')
open(P, "w", encoding="utf-8").write(s)
print("patched", P)
