/* HOME: the calmer homepage (spec: docs/design/homepage.md). Same math as Where to buy (buyerRows: 10% down,
   conventional loan, today's rate), with no safety filter and without the 55+ ZIPs. */
(function () {
  const H = $("home");
  if (!H) return;
  const inp = $("hm-inc"),
    ov = $("hmOv"),
    sel = $("hmSel"),
    zg = $("hmZips"),
    selPath = $("hmSelPath"),
    svg = $("hmMap");
  const FILL = { ok: "#3f8a5c", stretch: "#ecc46a", over: "#9fb1bf" },
    DOT = { ok: "#2f7a52", stretch: "#b7791f", over: "#6f8697" };
  const FORWARDS = {
    "branchburg-township-hunterdon-county-nj": 1,
    "mansfield-township-hunterdon-county-nj": 1,
  };
  const BYZ = {};
  ZIPP.forEach((c) => {
    BYZ[c.zip] = c;
  });
  const taxes = ZIPP.map((z) => z.tax)
      .filter((t) => t > 0)
      .sort((x, y) => x - y),
    medTax = taxes[Math.floor(taxes.length / 2)];
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const incOf = () => +String(inp.value).replace(/[^0-9]/g, "") || 0;
  const isPhone = () => window.matchMedia("(max-width:860px)").matches;
  let R = null,
    SEL = null,
    TOWNPG = null,
    paths = [],
    queued = false;

  function homeBuyer(inc) {
    return {
      inc,
      price: 0,
      nyc: 0,
      debt: 0,
      cash: 0,
      loan: "conv",
      down: 10,
      rate: rateFor("conv", ""),
      credit: "",
      safe: 0,
      flood: "no",
      pri: "liv",
    };
  }
  function result(inc) {
    const b = homeBuyer(inc),
      rows = buyerRows(b).filter((r) => !AGE55[r.c.zip]),
      by = {};
    rows.forEach((r) => {
      by[r.c.zip] = r;
    });
    const fit = rows.filter((r) => r.st === "ok"),
      seen = {};
    const uniq = (r) => {
      const k = r.c.area + "|" + r.c.county;
      if (seen[k]) return false;
      seen[k] = 1;
      return true;
    };
    let top = fit.slice().sort(BUY_SORT.liv).filter(uniq).slice(0, 3);
    if (top.length < 3)
      top = top.concat(
        rows
          .filter((r) => r.st !== "ok")
          .sort((x, y) => x.h - y.h)
          .filter(uniq)
          .slice(0, 3 - top.length),
      );
    const maxP =
      Math.round(ownMaxPrice(buyerD({ price: 500000, tax: medTax, flood: 0 }, b), inc / 12) / 5000) * 5000;
    return { inc, by, fit: fit.length, stretch: rows.filter((r) => r.st === "stretch").length, maxP, top };
  }

  function drawMap() {
    const ent = Object.entries(GEO);
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    ent.forEach(([, g]) => {
      a = Math.min(a, g.bb[0]);
      b = Math.min(b, g.bb[1]);
      c = Math.max(c, g.bb[2]);
      d = Math.max(d, g.bb[3]);
    });
    VB0 = [a - 4, b - 4, c - a + 8, d - b + 8];
    setVB(VB0.slice());
    zg.innerHTML = ent
      .map(([z, g]) => {
        const p = BYZ[z];
        return `<path class="z" d="${g.d}" data-z="${z}"><title>${esc(p ? p.area + " · ZIP " + z : "ZIP " + z)}</title></path>`;
      })
      .join("");
    paths = [...zg.querySelectorAll("path")];
    zg.addEventListener("click", (e) => {
      if (dragged) {
        dragged = false;
        return;
      }
      const p = e.target.closest("path[data-z]");
      if (!p) return;
      // on touch screens a tap on a small area zooms in around it first; the next tap picks
      if (!zoomed && touchy()) {
        const r = p.getBoundingClientRect(),
          s = Math.max(r.width, r.height);
        if (s < MIN_TAP) {
          const q = svgPoint(e);
          zoomTo(q.x, q.y, zoomFor(s));
          return;
        }
      }
      pick(p.dataset.z === SEL ? null : p.dataset.z);
    });
    zg.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse" || drag) return;
      const p = e.target.closest("path[data-z]");
      if (p) hover(p.dataset.z);
    });
    svg.addEventListener("pointerleave", () => hover(null));
  }
  // the line above the map (desktop): "Vernon · $2,641/mo · fits"
  const HOVER0 = "Point at the map to see each area. Click one for its numbers.";
  let HOV = null;
  function hover(z) {
    if (z === HOV) return;
    HOV = z;
    $("hmHovPath").setAttribute("d", z && GEO[z] ? GEO[z].d : "");
    if (!z) {
      $("hmHover").textContent = HOVER0;
      return;
    }
    const c = BYZ[z],
      r = R && R.by[z];
    $("hmHover").textContent = r
      ? `${c.area} · ${fmt$(r.o.total)}/mo · ${{ ok: "fits", stretch: "a stretch", over: "out of reach" }[r.st]}`
      : `${c ? c.area : "ZIP " + z} · no estimate`;
  }

  // ---- zoom: + and − buttons, drag to move once zoomed in. On touch screens a tap on a small ZIP zooms in first.
  const MIN_TAP = 28; // on-screen size (px) below which a tap zooms instead of picking
  let VB0 = null,
    VB = null,
    zoomed = false,
    anim = 0,
    drag = null,
    dragged = false;
  const touchy = () => isPhone() || window.matchMedia("(pointer:coarse)").matches;
  const zoomFor = (s) => Math.min(8, Math.max(3, 44 / Math.max(s, 1)));
  const pxPerUnit = () => (svg.clientWidth || 1) / VB0[2];
  function setVB(v) {
    VB = v;
    svg.setAttribute("viewBox", v.map((n) => +n.toFixed(2)).join(" "));
    extras();
  }
  // zoomed-in context: a small New Jersey locator with a box for the view, and the picked place's name on the map
  // county names on the whole state; town names once zoomed in, only where they fit without overlapping
  let CTY = null,
    TWN = null;
  function nameSpots() {
    if (!CTY) {
      const cty = {};
      Object.entries(GEO).forEach(([z, g]) => {
        const c = BYZ[z];
        if (!c || !c.county) return;
        const a = (g.bb[2] - g.bb[0]) * (g.bb[3] - g.bb[1]);
        const o = cty[c.county] || (cty[c.county] = { x: 0, y: 0, a: 0 });
        o.x += (a * (g.bb[0] + g.bb[2])) / 2;
        o.y += (a * (g.bb[1] + g.bb[3])) / 2;
        o.a += a;
      });
      // hand-placed so all 21 fit on the whole-state map; any county missing here falls back to its area's centre
      const FIX = {
        Sussex: [339, 130],
        Passaic: [462, 197],
        Bergen: [545, 232],
        Warren: [213, 264],
        Morris: [373, 237],
        Essex: [464, 280],
        Hudson: [566, 318],
        Union: [447, 356],
        Hunterdon: [228, 378],
        Somerset: [335, 392],
        Middlesex: [436, 436],
        Monmouth: [515, 512],
        Mercer: [312, 523],
        Burlington: [285, 646],
        Ocean: [489, 686],
        Camden: [200, 706],
        Gloucester: [154, 758],
        Salem: [77, 818],
        Atlantic: [332, 901],
        Cumberland: [164, 938],
        "Cape May": [286, 1052],
      };
      CTY = Object.entries(cty).map(([n, o]) =>
        FIX[n] ? { n, x: FIX[n][0], y: FIX[n][1] } : { n, x: o.x / o.a, y: o.y / o.a },
      );
    }
    if (!TWN && TOWNS && TOWNS.length) {
      TWN = [];
      TOWNS.forEach((t) => {
        let b = null;
        (t.z || []).forEach((z) => {
          const g = GEO[z];
          if (!g) return;
          b = b
            ? [
                Math.min(b[0], g.bb[0]),
                Math.min(b[1], g.bb[1]),
                Math.max(b[2], g.bb[2]),
                Math.max(b[3], g.bb[3]),
              ]
            : g.bb.slice();
        });
        if (b)
          TWN.push({
            n: t.n.replace(/ \(.*\)$/, ""),
            x: (b[0] + b[2]) / 2,
            y: (b[1] + b[3]) / 2,
            s: Math.max(b[2] - b[0], b[3] - b[1]),
          });
      });
      TWN.sort((p, q) => q.s - p.s);
    }
  }
  function drawNames(u) {
    const gEl = $("hmNames");
    if (!gEl) return;
    nameSpots();
    const k = VB0[2] / VB[2],
      out = [],
      boxes = [];
    const selName = SEL && BYZ[SEL] ? BYZ[SEL].area : "";
    if (SEL && GEO[SEL]) {
      const g = GEO[SEL],
        w = selName.length * 14 * u * 0.6,
        cx = (g.bb[0] + g.bb[2]) / 2;
      boxes.push([cx - w / 2, g.bb[1] - 23 * u, cx + w / 2, g.bb[1]]);
    }
    // keep clear of the zoom buttons (top right) and the locator (bottom left)
    const W = VB[0] + VB[2],
      Hb = VB[1] + VB[3];
    boxes.push([W - 62 * u, VB[1], W, VB[1] + 112 * u]);
    if (zoomed) boxes.push([VB[0], Hb - 126 * u, VB[0] + 78 * u, Hb]);
    const fits = (x, y, w, h) => {
      const p = 3 * u,
        b = [x - w / 2 - p, y - h - p, x + w / 2 + p, y + h * 0.35 + p];
      if (b[0] < VB[0] || b[2] > W || b[1] < VB[1] || b[3] > Hb) return false;
      if (boxes.some((o) => !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]))) return false;
      boxes.push(b);
      return true;
    };
    if (k < 2.2) {
      const fs = 9.5 * u;
      CTY.forEach((c) => {
        const t = c.n.toUpperCase(),
          w = t.length * fs * 0.8;
        if (c.y - fs < VB[1] || c.y > Hb) return;
        let x = Math.min(Math.max(c.x, VB[0] + w / 2 + 2 * u), W - w / 2 - 2 * u);
        if (x - w / 2 < VB[0]) return;
        boxes.push([x - w / 2, c.y - fs, x + w / 2, c.y + fs * 0.35]);
        out.push(
          `<text x="${x.toFixed(1)}" y="${c.y.toFixed(1)}" font-size="${fs.toFixed(2)}" font-weight="600" letter-spacing="${(fs * 0.1).toFixed(2)}" fill="#3d4a52" stroke-width="${(3 * u).toFixed(2)}">${esc(t)}</text>`,
        );
      });
    }
    if (k >= 1.8 && TWN) {
      const fs = 12 * u;
      TWN.forEach((t) => {
        if (t.s / u < 34) return;
        if (selName && selName.indexOf(t.n) === 0) return;
        if (fits(t.x, t.y, t.n.length * fs * 0.6, fs))
          out.push(
            `<text x="${t.x.toFixed(1)}" y="${t.y.toFixed(1)}" font-size="${fs.toFixed(2)}" font-weight="600" fill="#1c2420" stroke-width="${(3.5 * u).toFixed(2)}">${esc(t.n)}</text>`,
          );
      });
    }
    gEl.innerHTML = out.join("");
  }
  window.addEventListener("resize", () => extras());
  function extras() {
    try {
      drawNames(Math.max(VB[2] / (svg.clientWidth || 1), VB[3] / (svg.clientHeight || 1)));
    } catch (e) {}
    try {
      const loc = $("hmLoc"),
        box = $("hmLocBox"),
        lab = $("hmSelLabel");
      if (loc && box) {
        loc.classList.toggle("on", !!zoomed);
        if (zoomed) {
          box.setAttribute("x", VB[0]);
          box.setAttribute("y", VB[1]);
          box.setAttribute("width", VB[2]);
          box.setAttribute("height", VB[3]);
        }
      }
      if (lab) {
        const g = SEL && GEO[SEL],
          c = SEL && BYZ[SEL];
        if (!g) {
          lab.textContent = "";
          return;
        }
        const u = Math.max(VB[2] / (svg.clientWidth || 1), VB[3] / (svg.clientHeight || 1));
        lab.textContent = c ? c.area : "ZIP " + SEL;
        lab.setAttribute("x", (g.bb[0] + g.bb[2]) / 2);
        lab.setAttribute("y", g.bb[1] - 7 * u);
        lab.setAttribute("font-size", (14 * u).toFixed(2));
        lab.setAttribute("stroke-width", (4 * u).toFixed(2));
      }
    } catch (e) {}
  }
  function animVB(to) {
    cancelAnimationFrame(anim);
    const from = VB.slice(),
      t0 = performance.now(),
      dur = 260;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur),
        e = 1 - Math.pow(1 - k, 3);
      setVB(from.map((f, i) => f + (to[i] - f) * e));
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  function svgPoint(e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  // keep the box's centre inside the state
  function clampVB(v) {
    const [x0, y0, W, Hh] = VB0,
      cx = Math.min(Math.max(v[0] + v[2] / 2, x0), x0 + W),
      cy = Math.min(Math.max(v[1] + v[3] / 2, y0), y0 + Hh);
    return [cx - v[2] / 2, cy - v[3] / 2, v[2], v[3]];
  }
  function setZoomed(on) {
    zoomed = on;
    $("hmWhole").hidden = !on;
    $("hmZout").disabled = !on;
    svg.classList.toggle("zoomed", on);
    extras();
    tapNote();
  }
  // the line under the map; on phones it also points to the results card below the map
  function tapNote() {
    const below = isPhone() && R ? " Your results are below the map." : "";
    $("hmTapNote").textContent = touchy()
      ? (zoomed
          ? "Zoomed in. Drag to move around, pinch to zoom; tap an area to see its numbers."
          : "Pinch to zoom. Tap any area to see its numbers.") + below
      : "Use + and − to zoom, drag to move around. Click any area for its numbers.";
  }
  function zoomTo(cx, cy, k) {
    const w = VB0[2] / k,
      h = VB0[3] / k;
    setZoomed(true);
    animVB(clampVB([cx - w / 2, cy - h / 2, w, h]));
  }
  function zoomOut() {
    if (!zoomed) return;
    setZoomed(false);
    animVB(VB0.slice());
  }
  function zoomBy(f) {
    const w = VB[2] * f;
    if (w >= VB0[2] * 0.98) {
      zoomOut();
      return;
    }
    const k = VB0[2] / Math.max(w, 40);
    zoomTo(VB[0] + VB[2] / 2, VB[1] + VB[3] / 2, Math.min(k, 14));
  }
  // zoom to one ZIP (search): about three times its size, at most 5 times closer than the whole state
  function zoomToArea(z) {
    const g = GEO[z];
    if (!g) return;
    const k = Math.min(
      5,
      Math.max(
        1.5,
        VB0[2] / Math.max((g.bb[2] - g.bb[0]) * 3.2, ((g.bb[3] - g.bb[1]) * 3.2 * VB0[2]) / VB0[3], 40),
      ),
    );
    zoomTo((g.bb[0] + g.bb[2]) / 2, (g.bb[1] + g.bb[3]) / 2, k);
  }
  // a place picked from the list: zoom to it if it would be too small to see
  function zoomToZip(z) {
    const g = GEO[z];
    if (!g) return;
    const s = Math.max(g.bb[2] - g.bb[0], g.bb[3] - g.bb[1]) * pxPerUnit();
    if (s < MIN_TAP) zoomTo((g.bb[0] + g.bb[2]) / 2, (g.bb[1] + g.bb[3]) / 2, zoomFor(s));
    else zoomOut();
  }
  svg.addEventListener("pointerdown", (e) => {
    if (!zoomed || pinch || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag = { x: e.clientX, y: e.clientY, vb: VB.slice(), w: svg.clientWidth || 1 };
    dragged = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag || pinch) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 6) return;
    if (!dragged) {
      dragged = true;
      svg.classList.add("dragging");
      hover(null);
    }
    const u = drag.vb[2] / drag.w;
    cancelAnimationFrame(anim);
    setVB(clampVB([drag.vb[0] - dx * u, drag.vb[1] - dy * u, drag.vb[2], drag.vb[3]]));
  });
  // ---- pinch to zoom (two fingers): the spot between the fingers stays under them
  let pinch = null;
  const mid = (t) => ({ x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 });
  const gap = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1;
  svg.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 2) return;
      e.preventDefault();
      cancelAnimationFrame(anim);
      if (drag) {
        drag = null;
        svg.classList.remove("dragging");
      }
      const m = mid(e.touches),
        pt = svg.createSVGPoint();
      pt.x = m.x;
      pt.y = m.y;
      pinch = { d: gap(e.touches), w: VB[2], at: pt.matrixTransform(svg.getScreenCTM().inverse()) };
      dragged = true;
      hover(null);
    },
    { passive: false },
  );
  svg.addEventListener(
    "touchmove",
    (e) => {
      if (!pinch || e.touches.length < 2) return;
      e.preventDefault();
      const w = Math.min(VB0[2], Math.max(VB0[2] / 14, (pinch.w * pinch.d) / gap(e.touches))),
        h = (w * VB0[3]) / VB0[2];
      if (w >= VB0[2] * 0.98) {
        if (zoomed) setZoomed(false);
        setVB(VB0.slice());
        return;
      }
      if (!zoomed) setZoomed(true);
      // put the new size in place, then slide it so the pinched spot sits between the fingers
      svg.setAttribute("viewBox", [VB[0], VB[1], w, h].join(" "));
      const ctm = svg.getScreenCTM(),
        m = mid(e.touches),
        p = svg.createSVGPoint();
      p.x = pinch.at.x;
      p.y = pinch.at.y;
      const sp = p.matrixTransform(ctm);
      setVB(clampVB([VB[0] - (m.x - sp.x) / ctm.a, VB[1] - (m.y - sp.y) / ctm.d, w, h]));
    },
    { passive: false },
  );
  const endPinch = (e) => {
    if (!pinch || e.touches.length >= 2) return;
    pinch = null;
    setTimeout(() => {
      dragged = false;
    }, 350);
  };
  svg.addEventListener("touchend", endPinch);
  svg.addEventListener("touchcancel", endPinch);
  // Safari on iPhone: keep a pinch on the map from zooming the whole page
  svg.addEventListener("gesturestart", (e) => e.preventDefault());
  const endDrag = () => {
    if (!drag) return;
    drag = null;
    svg.classList.remove("dragging");
    if (dragged)
      setTimeout(() => {
        dragged = false;
      }, 0);
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  function paint() {
    const n = { ok: 0, stretch: 0, over: 0, nd: 0 };
    paths.forEach((p) => {
      const r = R && R.by[p.dataset.z];
      p.setAttribute("fill", !R ? "#dcd6c8" : r ? FILL[r.st] : "url(#hm-nodata)");
      if (!r) n.nd++;
    });
    // count from the results, not the map shapes, so "Fits" matches the sentence and Where to buy (a few ZIPs have no shape)
    if (R)
      Object.values(R.by).forEach((r) => {
        n[r.st]++;
      });
    const lab = (id, t, k) => {
      $(id).textContent = R ? `${t} (${n[k]})` : t;
    };
    lab("hmLgFit", "Fits", "ok");
    lab("hmLgStr", "A stretch", "stretch");
    lab("hmLgOut", "Out of reach", "over");
    lab("hmLgNd", "No data", "nd");
    if (HOV) {
      const z = HOV;
      HOV = null;
      hover(z);
    }
  }

  function placeRow(r) {
    return (
      `<li><button type="button" data-pick="${r.c.zip}"><span class="hm-dot" style="background:${DOT[r.st]}" aria-hidden="true"></span>` +
      `<span class="hm-nm"><b>${esc(r.c.area)}</b><span>${esc(r.c.county)} County · ZIP ${r.c.zip}</span></span>` +
      `<span class="hm-mo"><b>${fmt$(r.o.total)}/mo</b><span>${Math.round(r.h * 100)}% of income</span></span></button></li>`
    );
  }
  function renderOv() {
    if (!R) {
      ov.innerHTML = `<p class="hm-p">Type your income to color the map. It never leaves your browser.</p>`;
      return;
    }
    const n = R.fit;
    const line =
      n > 2
        ? `${n} New Jersey ZIP codes have a typical home under 28% of your income. Green on the map. The most livable, based on schools, reported crime, jobs nearby, local amenities and price:`
        : n
          ? `Only ${n} NJ ZIP code${n > 1 ? "s fit" : " fits"} under 28% of your income. The closest others are in amber:`
          : `No NJ ZIP code has a typical home under 28% of this income yet. These come closest:`;
    ov.innerHTML = `<p class="hm-ans">Homes up to about <b>${fmt$(R.maxP)}</b> fit your budget.</p>
 <p class="hm-assume">Assumes 10% down, a ${homeBuyer(R.inc).rate}% 30-year rate, each town's property tax and insurance. <a href="#find" data-hgo="find">Change these</a></p>
      <p class="hm-p">${line}</p>
      <ul class="hm-list">${R.top.map(placeRow).join("")}</ul>
      <a class="hm-btn" href="#find" data-hgo="find">${n > 1 ? "See all " + n + " places" : "See where you come closest"}</a>`;
  }
  function renderSel() {
    H.classList.toggle("sel-on", !!SEL);
    sel.hidden = !SEL;
    selPath.setAttribute("d", SEL && GEO[SEL] ? GEO[SEL].d : "");
    extras();
    if (!SEL) {
      sel.innerHTML = "";
      return;
    }
    const c = BYZ[SEL],
      r = R && R.by[SEL],
      x = `<button type="button" class="hm-x" data-hclose="1" aria-label="Close and show the overall result">×</button>`;
    if (!r) {
      const why =
        c && AGE55[SEL]
          ? "This ZIP code is mostly a 55-and-over community, so it's left out of the results."
          : !R
            ? "Type your income above to see how this area fits."
            : "We don't have a typical home price for this ZIP code. Try a town nearby.";
      sel.innerHTML = `<div class="hm-selhead"><div><b>${esc(c ? c.area : "ZIP " + SEL)}</b><span>${c ? esc(c.county) + " County · ZIP " + SEL : "No estimate for this area"}</span></div>${x}</div><p class="hm-p">${why}</p>`;
      return;
    }
    const m = r.o.total,
      budget = (R.inc * 0.28) / 12;
    const kind =
      r.st === "ok"
        ? ["fit", "Fits your budget"]
        : r.st === "stretch"
          ? ["str", "A stretch"]
          : ["out", "Out of reach for now"];
    const line =
      r.st === "ok"
        ? `A typical home here costs about ${fmt$(Math.max(0, budget - m))} a month less than 28% of your income.`
        : `A typical home here costs about ${fmt$(m - budget)} a month more than 28% of your income. You'd need about ${fmt$(Math.round((m * 12) / 0.28 / 1000) * 1000)} a year for it to fit.`;
    const t = TOWNPG && TOWNPG[SEL];
    sel.innerHTML = `<div class="hm-selhead"><div><b>${esc(c.area)}</b><span>${esc(c.county)} County · ZIP ${SEL} · tax rate ${(+c.tax).toFixed(2)}%</span></div>${x}</div>
      <span class="hm-badge ${kind[0]}">${kind[1]} · ${Math.round(r.h * 100)}% of income</span>
      <div class="hm-tiles"><div><span>Typical home</span><b>${fmt$(Math.round(c.price / 1000) * 1000)}</b></div><div><span>Per month</span><b>${fmt$(m)}</b></div></div>
      <p class="hm-p">${line}</p>
      ${t ? `<a class="hm-btn" href="towns/${t.s}/${(t.z || []).length > 1 ? "?zip=" + SEL + "&from=map" : ""}">See ${esc(t.n)}'s town page</a>` : ""}`;
  }
  function render() {
    queued = false;
    const inc = incOf();
    R = inc >= 20000 ? result(inc) : null;
    H.classList.toggle("no-inc", !R);
    $("hmPrompt").hidden = !!R;
    paint();
    renderOv();
    renderSel();
    tapNote();
  }
  function pick(z, fromList) {
    SEL = z;
    renderSel();
    // phones show the area's card under the map: bring it into view
    if (z && isPhone())
      requestAnimationFrame(() => sel.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    if (z && fromList && touchy()) zoomToZip(z);
  }
  $("hmWhole").onclick = () => {
    zoomOut();
  };
  $("hmZin").onclick = () => zoomBy(1 / 1.6);
  $("hmZout").onclick = () => zoomBy(1.6);
  // ---- "Find a town or ZIP": towns (from towns.json), neighborhoods (ZIP mailing names) and ZIP codes
  const fin = $("hmFind"),
    flist = $("hmFindList");
  let TOWNS = [];
  // a town's own ZIP: the one whose mailing name is the town's name, else its main ZIP
  const townZip = (t) => t.z.find((z) => BYZ[z] && BYZ[z].area.toLowerCase() === t.n.toLowerCase()) || t.z[0];
  function findHits(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    const out = [],
      seen = {},
      add = (z, name, sub, rank) => {
        if (seen[z] || !GEO[z]) return;
        seen[z] = 1;
        out.push({ z, name, sub, rank });
      };
    if (/^\d{1,5}$/.test(q)) {
      ZIPP.filter((c) => c.zip.startsWith(q))
        .sort((a, b) => (a.zip < b.zip ? -1 : 1))
        .forEach((c) => add(c.zip, c.area, `${c.county} County · ZIP ${c.zip}`, 0));
      return out.slice(0, 6);
    }
    TOWNS.forEach((t) => {
      const n = t.n.toLowerCase(),
        r = n.startsWith(q) ? 0 : n.includes(q) ? 2 : -1;
      if (r >= 0)
        add(townZip(t), t.n, `${t.c} · ${t.z.length > 1 ? t.z.length + " ZIP codes" : "ZIP " + t.z[0]}`, r);
    });
    ZIPP.forEach((c) => {
      const a = c.area.toLowerCase(),
        r = a.startsWith(q) ? 1 : a.includes(q) ? 3 : -1;
      if (r >= 0) add(c.zip, c.area, `${c.county} County · ZIP ${c.zip}`, r);
    });
    return out.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name)).slice(0, 6);
  }
  function showFind() {
    const hits = findHits(fin.value);
    flist.innerHTML =
      hits
        .map(
          (h) =>
            `<li><button type="button" data-fz="${h.z}"><b>${esc(h.name)}</b><span>${esc(h.sub)}</span></button></li>`,
        )
        .join("") ||
      (fin.value.trim().length > 1 ? `<li class="none">No New Jersey town or ZIP matches that.</li>` : "");
    flist.hidden = !flist.innerHTML;
  }
  function findPick(z) {
    flist.hidden = true;
    const c = BYZ[z];
    fin.value = c ? c.area : z;
    pick(z);
    zoomToArea(z);
  }
  fin.addEventListener("input", showFind);
  fin.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const b = flist.querySelector("[data-fz]");
      if (b && !flist.hidden) {
        e.preventDefault();
        findPick(b.dataset.fz);
      }
    } else if (e.key === "Escape") flist.hidden = true;
    else if (e.key === "ArrowDown") {
      const b = flist.querySelector("[data-fz]");
      if (b && !flist.hidden) {
        e.preventDefault();
        b.focus();
      }
    }
  });
  flist.addEventListener("keydown", (e) => {
    const bs = [...flist.querySelectorAll("[data-fz]")],
      i = bs.indexOf(document.activeElement);
    if (e.key === "ArrowDown" && i < bs.length - 1) {
      e.preventDefault();
      bs[i + 1].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      (i > 0 ? bs[i - 1] : fin).focus();
    } else if (e.key === "Escape") {
      flist.hidden = true;
      fin.focus();
    }
  });
  flist.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fz]");
    if (b) findPick(b.dataset.fz);
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".hm-find")) flist.hidden = true;
  });

  // leaving the homepage for a tool: carry the income, keep Back working
  function leave(go) {
    const inc = incOf();
    if (go === "find" || go === "deal") {
      if (inc >= 20000) {
        const b = $("b-inc");
        if (+b.value !== inc) {
          b.value = inc;
          b.dispatchEvent(new Event("input"));
        }
      }
    }
    const view = go === "investor" ? "find" : go;
    try {
      history.pushState(null, "", location.pathname + location.search + "#" + view);
    } catch (e) {}
    document.body.classList.remove("home");
    if (go === "find") {
      setAud("buyer");
      showView("find");
    } else if (go === "deal") $("enBuyCheck").click();
    else if (go === "investor") $("enFind").click();
    else showView(view);
  }
  window.showHome = function () {
    try {
      if (window.gsyMarkNav) gsyMarkNav("");
    } catch (e) {}
    document.body.classList.add("home");
    try {
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    } catch (e) {}
    try {
      if (window.goatcounter && window.goatcounter.count)
        window.goatcounter.count({ path: "view-home", title: "Homepage", event: true });
    } catch (e) {}
    window.scrollTo({ top: 0 });
  };

  H.addEventListener("click", (e) => {
    const g = e.target.closest("[data-hgo]");
    if (g) {
      e.preventDefault();
      leave(g.dataset.hgo);
      return;
    }
    const p = e.target.closest("[data-pick]");
    if (p) {
      pick(p.dataset.pick, true);
      return;
    }
    if (e.target.closest("[data-hclose]")) {
      const z = SEL;
      pick(null);
      if (!isPhone()) {
        const b = ov.querySelector(`[data-pick="${z}"]`);
        (b || inp).focus({ preventScroll: true });
      }
      return;
    }
    if (e.target.closest("[data-home]")) {
      e.preventDefault();
      pick(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
  $("hmPrompt").onclick = () => inp.focus();
  inp.addEventListener("input", () => {
    const d = inp.value.replace(/[^0-9]/g, "").slice(0, 7);
    inp.value = d ? Number(d).toLocaleString("en-US") : "";
    if (!queued) {
      queued = true;
      requestAnimationFrame(render);
    }
    saveInc();
  });
  // remember the income so Where to buy, Check a home and the town pages start from it
  let saveT = 0;
  function saveInc() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      const inc = incOf(),
        b = $("b-inc");
      if (inc >= 20000 && b && +b.value !== inc) {
        b.value = inc;
        b.dispatchEvent(new Event("input"));
      }
    }, 400);
  }
  try {
    const sv = typeof store !== "undefined" ? store.get("binp", {}) : {};
    if (sv && +sv.inc >= 20000) inp.value = Number(sv.inc).toLocaleString("en-US");
  } catch (e) {}
  // phones open on the map with no income (the results card comes after one is typed); desktop starts at $120,000
  if (!incOf() && !isPhone()) inp.value = "120,000";
  // the old app header's logo goes back to the homepage
  const brand = document.querySelector("header.top .brand");
  if (brand) {
    brand.style.cursor = "pointer";
    brand.setAttribute("role", "link");
    brand.setAttribute("tabindex", "0");
    brand.setAttribute("aria-label", "Garden State Yield homepage");
    brand.onclick = () => showHome();
    brand.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        showHome();
      }
    };
  }
  window.addEventListener("hashchange", () => {
    if (!location.hash || location.hash === "#home") showHome();
  });

  fetch("towns/towns.json")
    .then((r) => r.json())
    .then((list) => {
      TOWNS = list.filter((t) => !FORWARDS[t.s]);
      if (fin.value.trim()) showFind();
      TOWNPG = {};
      list.forEach((t) => {
        if (FORWARDS[t.s]) return;
        (t.z || []).forEach((z) => {
          if (!TOWNPG[z]) TOWNPG[z] = t;
        });
      });
      if (SEL) renderSel();
      extras();
    })
    .catch(() => {});
  drawMap();
  setZoomed(false);
  render();
})();
