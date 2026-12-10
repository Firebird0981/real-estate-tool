#!/usr/bin/env python3
"""One-time patch (Dec 10, 2026): pinch to zoom the homepage map on phones and tablets.

Two fingers on the map zoom in and out around the spot between them (up to 14 times closer,
never past the whole state). One finger still scrolls the page while the map shows the whole
state, and drags the map once zoomed in, as before. The page itself no longer zooms when a
pinch starts on the map. The + and − buttons stay.
Run once from the repo root: python3 tools/oneoff/2026-12-10-pinch-zoom.py
"""
import sys
P = "index.html"
s = open(P, encoding="utf-8").read()

def rep(old, new):
    global s
    n = s.count(old)
    if n != 1:
        sys.exit(f"expected 1 match, found {n}: {old[:80]!r}")
    s = s.replace(old, new)

# one finger scrolls the page (whole state) but the browser no longer takes a pinch on the map
rep("#home .hm-map{width:100%;height:auto;max-height:700px;display:block;touch-action:manipulation}",
    "#home .hm-map{width:100%;height:auto;max-height:700px;display:block;touch-action:pan-x pan-y}")

rep('''    $("hmTapNote").textContent = touchy() ? (zoomed ? "Zoomed in. Drag to move around; tap an area to see its numbers." : "Tap any area to see its numbers.") + below''',
    '''    $("hmTapNote").textContent = touchy() ? (zoomed ? "Zoomed in. Drag to move around, pinch to zoom; tap an area to see its numbers." : "Pinch to zoom. Tap any area to see its numbers.") + below''')

# a second finger must not restart the one-finger drag
rep('''  svg.addEventListener("pointerdown", e=>{ if (!zoomed || (e.pointerType==="mouse" && e.button!==0)) return;''',
    '''  svg.addEventListener("pointerdown", e=>{ if (!zoomed || pinch || !e.isPrimary || (e.pointerType==="mouse" && e.button!==0)) return;''')
rep('''  window.addEventListener("pointermove", e=>{
    if (!drag) return;''', '''  window.addEventListener("pointermove", e=>{
    if (!drag || pinch) return;''')

rep('''  const endDrag = ()=>{''', '''  // ---- pinch to zoom (two fingers): the spot between the fingers stays under them
  let pinch = null;
  const mid = t=>({x:(t[0].clientX+t[1].clientX)/2, y:(t[0].clientY+t[1].clientY)/2});
  const gap = t=>Math.hypot(t[0].clientX-t[1].clientX, t[0].clientY-t[1].clientY) || 1;
  svg.addEventListener("touchstart", e=>{
    if (e.touches.length!==2) return;
    e.preventDefault(); cancelAnimationFrame(anim);
    if (drag){ drag = null; svg.classList.remove("dragging"); }
    const m = mid(e.touches), pt = svg.createSVGPoint(); pt.x = m.x; pt.y = m.y;
    pinch = {d:gap(e.touches), w:VB[2], at:pt.matrixTransform(svg.getScreenCTM().inverse())};
    dragged = true; hover(null);
  }, {passive:false});
  svg.addEventListener("touchmove", e=>{
    if (!pinch || e.touches.length<2) return;
    e.preventDefault();
    const w = Math.min(VB0[2], Math.max(VB0[2]/14, pinch.w*pinch.d/gap(e.touches))), h = w*VB0[3]/VB0[2];
    if (w >= VB0[2]*0.98){ if (zoomed) setZoomed(false); setVB(VB0.slice()); return; }
    if (!zoomed) setZoomed(true);
    // put the new size in place, then slide it so the pinched spot sits between the fingers
    svg.setAttribute("viewBox", [VB[0], VB[1], w, h].join(" "));
    const ctm = svg.getScreenCTM(), m = mid(e.touches), p = svg.createSVGPoint(); p.x = pinch.at.x; p.y = pinch.at.y;
    const sp = p.matrixTransform(ctm);
    setVB(clampVB([VB[0]-(m.x-sp.x)/ctm.a, VB[1]-(m.y-sp.y)/ctm.d, w, h]));
  }, {passive:false});
  const endPinch = e=>{ if (!pinch || e.touches.length>=2) return; pinch = null; setTimeout(()=>{ dragged = false; }, 350); };
  svg.addEventListener("touchend", endPinch); svg.addEventListener("touchcancel", endPinch);
  // Safari on iPhone: keep a pinch on the map from zooming the whole page
  svg.addEventListener("gesturestart", e=>e.preventDefault());
  const endDrag = ()=>{''')
open(P, "w", encoding="utf-8").write(s)
print("patched", P)
