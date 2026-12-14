// 06-map-explorer-compare.js: ZIP map shapes, the ZIP explorer and the compare view.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= ZIP SHAPES (the homepage map) =================
// ---- ZIP shapes: 2010 Census ZCTAs (OpenDataDE), projected and simplified, varint-encoded ----
const GEO = (() => {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",
    I = {};
  for (let i = 0; i < 64; i++) I[A[i]] = i;
  const dec = (s) => {
    const o = [];
    let i = 0;
    while (i < s.length) {
      let z = 0,
        sh = 0,
        d;
      do {
        d = I[s[i++]];
        z |= (d & 31) << sh;
        sh += 5;
      } while (d & 32);
      o.push(z & 1 ? -((z + 1) >> 1) : z >> 1);
    }
    return o;
  };
  const G = {};
  const raw = (document.getElementById("nj-geo") || {}).textContent || "";
  raw
    .trim()
    .split("~")
    .forEach((p) => {
      if (p.length < 6) return;
      const zip = p.slice(0, 5),
        parts = p.slice(5).split("."),
        c = dec(parts[0]);
      const rings = parts
        .slice(1)
        .map((r) => {
          const v = dec(r),
            pts = [];
          let x = 0,
            y = 0;
          for (let k = 0; k + 1 < v.length; k += 2) {
            x += v[k];
            y += v[k + 1];
            pts.push([x, y]);
          }
          return pts;
        })
        .filter((r) => r.length >= 3);
      const all = rings.flat();
      if (!all.length) return;
      G[zip] = {
        c: [c[0], c[1]],
        d: rings.map((r) => "M" + r.map((q) => q.join(",")).join("L") + "Z").join(""),
        bb: [
          Math.min(...all.map((q) => q[0])),
          Math.min(...all.map((q) => q[1])),
          Math.max(...all.map((q) => q[0])),
          Math.max(...all.map((q) => q[1])),
        ],
      };
    });
  return G;
})();
// a town name or ZIP typed into a box -> the ZIP row (Compare and the address box use it)
function findZip(q) {
  q = String(q || "")
    .trim()
    .toLowerCase();
  if (!q) return null;
  const m = q.match(/\b(0[78]\d{3})\b/);
  if (m) return ZIPP.find((z) => z.zip === m[1]) || null;
  return (
    ZIPP.find((z) => z.area.toLowerCase() === q) ||
    ZIPP.find((z) => z.area.toLowerCase().startsWith(q)) ||
    ZIPP.find((z) => z.area.toLowerCase().includes(q)) ||
    null
  );
}
// listing-site links for a ZIP (this later definition is the one in use; the one in FIND VIEW is shadowed)
function listingLinks(zip) {
  if (!/^\d{5}$/.test(zip || "")) return "";
  const L = [
    ["Zillow", "https://www.zillow.com/homes/" + zip + "_rb/"],
    ["Redfin", "https://www.redfin.com/zipcode/" + zip],
    ["Realtor.com", "https://www.realtor.com/realestateandhomes-search/" + zip],
  ];
  return `<div class="findl"><b>Find listings in ${zip}:</b>${L.map((x) => `<a href="${x[1]}" target="_blank" rel="noopener noreferrer">${x[0]}<span class="sr-only"> (opens in a new tab)</span></a>`).join("")}</div>`;
}

// ================= ZIP EXPLORER =================
let zShow = 60;
var zSortTouched = false,
  zMaxTouched = false;
var dealPicked = false,
  dealTyped = false,
  lastCarry = {};
// buyers: bring income, debts and a price from "Where to buy" into "Check a home" (without overwriting what they typed here)

// buyers: price and income sit right under the address, above the verdict card
var qSlots = {};
function placeQuick(buyer) {
  const g = $("qGrid");
  if (!g) return;
  ["d-price", "d-inc"].forEach((id) => {
    const lab = $(id).closest("label");
    if (!lab) return;
    if (!qSlots[id]) {
      qSlots[id] = document.createComment(id);
      lab.parentNode.insertBefore(qSlots[id], lab);
    }
    if (buyer) g.appendChild(lab);
    else qSlots[id].parentNode.insertBefore(lab, qSlots[id].nextSibling);
  });
}
function carryBuyerInputs() {
  try {
    if ($("b-credit").value && !$("d-credit").value) $("d-credit").value = $("b-credit").value;
  } catch (e) {}
  [
    ["b-inc", "d-inc", null],
    ["b-debt", "d-debt", null],
    ["b-price", "d-price", "550000"],
  ].forEach(([from, to, def]) => {
    const a = $(from),
      t = $(to);
    if (!a || !t) return;
    const v = +a.value;
    if (!(v > 0)) return;
    const cur = t.value;
    if (cur === "" || cur === "0" || (def !== null && cur === def) || cur === lastCarry[to]) {
      t.value = v;
      lastCarry[to] = String(v);
    }
  });
}
// buyers see no made-up numbers until they give an address or a price
function syncDealEmpty() {
  const empty =
    AUD === "buyer" &&
    dealMode === "own" &&
    !dealTyped &&
    $("d-price").value === "550000" &&
    !$("d-zip").value.trim() &&
    !($("addrIn") && $("addrIn").value.trim());
  document.body.classList.toggle("deal-empty", !!empty);
}
// ZIP -> town page address, from towns/towns.json (loaded the first time the ZIP table is drawn)
var TOWN_OF, townOfAsked;
function loadTownOf() {
  if (!TOWN_OF) TOWN_OF = {};
  if (townOfAsked) return;
  townOfAsked = true;
  fetch("towns/towns.json")
    .then((r) => r.json())
    .then((j) => {
      j.forEach((t) =>
        t.z.forEach((z) => {
          TOWN_OF[z] = t.s;
        }),
      );
      if ($("v-zips").classList.contains("on")) renderZips();
    })
    .catch(() => {});
}
function renderZips() {
  loadTownOf();
  try {
    if (AUD === "buyer" && !zMaxTouched && document.activeElement !== $("z-max")) syncZipBuyer();
  } catch (e) {}
  const q = $("z-q").value.trim().toLowerCase(),
    cty = $("z-county").value,
    tk = $("z-type").value,
    srt = $("z-sort").value,
    mx = +$("z-max").value || Infinity;
  const bd = +$("z-beds").value || 3;
  $("z-beds-l").style.display = tk === "sfh" ? "" : "none";
  const f = { ...getF() },
    t0 = TYPES.find((x) => x.k === tk),
    t = tk === "sfh" && bd !== 3 ? { ...t0, beds: bd, ...SFH_BEDS[bd] } : t0;
  let rows = ZIPP.filter(
    (z) =>
      (!cty || z.county === cty) &&
      (!q || z.zip.startsWith(q) || z.area.toLowerCase().includes(q)) &&
      modelPrice(z, t) <= mx,
  ).map((z) => {
    const u = underwrite(z, t, f);
    const hud = typeRent(z, t, "s8");
    return { z, u, hy: (hud * 12) / u.price, safe: safety(z) };
  });
  const key = {
    cf: (r) => -r.u.cf,
    hy: (r) => -r.hy,
    v1: (r) => r.z.price,
    v2: (r) => -r.z.price,
    g: (r) => -r.z.yoy,
    t: (r) => r.z.tax,
    s: (r) => -r.safe,
  }[srt];
  rows.sort((a, b) => key(a) - key(b));
  $("z-count").textContent =
    `${rows.length} ZIP codes match${tk === "sfh" ? ` · ${bd}-bedroom house` : ""}${AUD === "buyer" ? (isFinite(mx) && !zMaxTouched ? ` · typical price up to ${fmt$(mx)}, what fits your income. Clear Max price to see every town.` : "") : ` · cash flow assumes ${f.down}% down at ${f.rate}% and ${f.basis === "s8" ? "Section 8 (HUD) rents" : "estimated market rents"}`}`;
  $("zTable").innerHTML =
    `<thead><tr><th>Area · ZIP</th><th>County</th><th>Est. price</th><th title="Change in the ZIP's typical home value over the past 12 months (Zillow)">Price change, 1 yr</th><th>Typical rent</th><th>HUD 2BR · 3BR</th><th>Sec 8 yield${gq("s8yield")}</th><th>Tax${gq("efftax")}</th><th>Violent /1k</th><th>Cash flow /mo</th><th></th></tr></thead>
  <tbody>${rows
    .slice(0, zShow)
    .map(
      ({ z, u, hy }) => `<tr>
    <td>${TOWN_OF[z.zip] ? `<a class="zt" href="towns/${TOWN_OF[z.zip]}/?zip=${z.zip}"><b>${z.area}</b></a>` : `<b>${z.area}</b>`} <span class="note">${z.zip}</span>${z.rcInfo && !z.rcInfo.legacy ? ` <span class="pill w" title="${z.rcInfo.town}: ${z.rcInfo.rule}">Rent ctrl</span>` : ""}</td><td>${z.county}</td>
    <td>${fmtK(u.price)}${tk === "sfh" && z.priceSrc === "sold" && z.soldP ? `<div class="note" style="white-space:nowrap" title="Middle half of ${z.soldN} sales in the last 12 months">${fmtK(z.soldP[1])}–${fmtK(z.soldP[3])}</div>` : ""}</td><td class="${z.yoy >= 0 ? "good" : "bad"}">${z.yoy > 0 ? "+" : ""}${z.yoy}%</td>
    <td>${fmt$(z.rent)} <span class="note"${z.rentSrc === "zillow" ? "" : ` title="Modeled, not observed: likely ${fmt$(rentRange(z).lo)} to ${fmt$(rentRange(z).hi)}"`}>${z.rentSrc === "zillow" ? "Zillow" : "est. ±" + Math.round(rentRange(z).e * 100) + "%"}</span></td>
    <td>${fmt$(z.fmr2)} · ${fmt$(z.fmr3)}${z.safmr ? "" : ' <span class="note">(metro)</span>'}</td>
    <td>${pct(hy, 1)}</td>
    <td title="${z.taxDistrict || ""} · NJ Division of Taxation 2025">${z.tax}%${z.taxSrc === "town" ? "" : ' <span class="note">cty</span>'}</td>
    <td>${z.vio.toFixed(1)} <span class="note">${z.crimeKind === "t" ? "town" : z.crimeKind === "s" ? "area" : "cty"}</span></td>
    <td class="${u.cf >= 0 ? "good" : "bad"}"><b>${fmt$(u.cf)}</b></td>
    <td><button class="btn sm" data-zsend="${z.zip}">Analyze</button></td></tr>`,
    )
    .join("")}</tbody>`;
  $("z-more").style.display = rows.length > zShow ? "" : "none";
  document.querySelectorAll("[data-zsend]").forEach(
    (b) =>
      (b.onclick = () =>
        sendToDeal(
          ZIPP.find((x) => x.zip === b.dataset.zsend),
          t,
          getF(),
        )),
  );
}

// ================= COMPARE =================
const COLORS = ["var(--bar)", "var(--bar2)", "var(--bar3)"];
const CMP_METRICS = [
  { l: "Median price", f: (c) => c.price, fmt: fmtK, hi: false },
  { l: "Typical rent", f: (c) => c.rent, fmt: (v) => fmt$(v), hi: true },
  { l: "Gross yield (SFH)", f: grossYield, fmt: (v) => pct(v), hi: true },
  { l: "Property tax", f: (c) => c.tax / 100, fmt: (v) => pct(v, 2), hi: false },
  { l: "Violent crime /1k", f: (c) => c.vio, fmt: (v) => v.toFixed(1), hi: false },
  { l: "Property crime /1k", f: (c) => c.prop, fmt: (v) => v.toFixed(1), hi: false },
  { l: "Safety score", f: safety, fmt: (v) => Math.round(v), hi: true, max: 100 },
  { l: "Schools", f: (c) => c.sch, fmt: (v) => (+v).toFixed(1) + "/10", hi: true, max: 10 },
  { l: "Jobs & commute", f: (c) => c.job, fmt: (v) => v + "/10", hi: true, max: 10 },
  { l: "Amenities", f: (c) => c.amen, fmt: (v) => v + "/10", hi: true, max: 10 },
  { l: "Price growth (1 yr)", f: (c) => c.appr / 100, fmt: (v) => pct(v), hi: true },
  { l: "Price-to-rent", f: p2r, fmt: (v) => v.toFixed(1) + "×", hi: false },
  { l: "Rent burden", f: rentBurden, fmt: (v) => pct(v, 0), hi: false },
  { l: "Median income", f: (c) => c.inc, fmt: fmtK, hi: true },
  { l: "HUD 3BR FMR", f: (c) => c.fmr3, fmt: (v) => fmt$(v), hi: true },
  { l: "Livability score", f: livability, fmt: (v) => Math.round(v), hi: true, max: 100 },
];
function renderCompare() {
  cmpSel = cmpSel.filter((n) => findPlace(n));
  $("cmpChips").innerHTML = ALL()
    .map((c) => `<button class="chip ${cmpSel.includes(c.c) ? "on" : ""}" data-c="${c.c}">${c.c}</button>`)
    .join("");
  document.querySelectorAll("#cmpChips .chip").forEach(
    (b) =>
      (b.onclick = () => {
        const n = b.dataset.c;
        if (cmpSel.includes(n)) cmpSel = cmpSel.filter((x) => x !== n);
        else {
          cmpSel.push(n);
          if (cmpSel.length > 3) cmpSel.shift();
        }
        store.set("cmp", cmpSel);
        renderCompare();
      }),
  );
  const sel = cmpSel.map(findPlace).filter(Boolean);
  $("cmpLegend").innerHTML = sel
    .map((c, i) => `<span><i style="background:${COLORS[i]}"></i>${c.c}</span>`)
    .join("");
  $("cmpBars").innerHTML = sel.length
    ? CMP_METRICS.map((m) => {
        const all = ALL().map(m.f);
        const mx = m.max || Math.max(...all);
        const vals = sel.map(m.f);
        const best = m.hi ? Math.max(...vals) : Math.min(...vals);
        return `<div class="cmprow"><div>${m.l}<div class="note">${m.hi ? "higher is better" : "lower is better"}</div></div><div class="bars">${sel
          .map((c, i) => {
            const v = m.f(c);
            return `<div class="bar"><div class="track"><i style="width:${clamp((v / mx) * 100, 2, 100)}%;background:${COLORS[i]}"></i></div><span style="${v === best && sel.length > 1 ? "font-weight:700" : ""}">${m.fmt(v)}${v === best && sel.length > 1 ? " ✓" : ""}</span></div>`;
          })
          .join("")}</div></div>`;
      }).join("")
    : `<p class="note">Select places above.</p>`;
  renderAllTable();
}
function renderLW() {
  $("lwSliders").innerHTML = Object.keys(LW_DEFAULT)
    .map(
      (k) =>
        `<label>${LW_LABELS[k]}: <b id="lwv-${k}">${LW[k]}</b><input type="range" min="0" max="50" value="${LW[k]}" data-k="${k}"></label>`,
    )
    .join("");
  document.querySelectorAll("#lwSliders input").forEach(
    (s) =>
      (s.oninput = () => {
        LW[s.dataset.k] = +s.value;
        $("lwv-" + s.dataset.k).textContent = s.value;
        store.set("lw", LW);
        renderCompare();
        renderFind();
      }),
  );
}
const COLS = [
  {
    k: "c",
    l: "Place",
    f: (c) => c.c,
    fmt: (v, c) => (c.town ? `${v} <span class="note">(${c.county})</span>` : v),
  },
  {
    k: "liv",
    l: "Livability",
    f: livability,
    fmt: (v) =>
      `<div style="display:flex;gap:6px;align-items:center;justify-content:flex-end">${Math.round(v)}<div class="meter" style="width:60px"><i style="width:${v}%"></i></div></div>`,
  },
  { k: "price", l: "Median price", f: (c) => c.price, fmt: fmtK },
  { k: "rent", l: "Rent", f: (c) => c.rent, fmt: (v) => fmt$(v) },
  { k: "yield", l: "Gross yield", f: grossYield, fmt: (v) => pct(v) },
  { k: "tax", l: "Tax rate", f: (c) => c.tax, fmt: (v) => v.toFixed(2) + "%" },
  { k: "safe", l: "Safety", f: safety, fmt: (v) => Math.round(v) },
  { k: "vio", l: "Violent /1k", f: (c) => c.vio, fmt: (v) => v.toFixed(1) },
  { k: "prop", l: "Property /1k", f: (c) => c.prop, fmt: (v) => v.toFixed(1) },
  { k: "p2r", l: "Price/rent", f: p2r, fmt: (v) => v.toFixed(1) + "×" },
  { k: "inc", l: "Income", f: (c) => c.inc, fmt: fmtK },
  { k: "sch", l: "Schools", f: (c) => c.sch, fmt: (v) => (+v).toFixed(1) },
  { k: "appr", l: "Growth", f: (c) => c.appr, fmt: (v) => v.toFixed(1) + "%" },
];
function renderAllTable() {
  const col = COLS.find((x) => x.k === sortKey);
  const rows = ALL().sort((a, b) => {
    const A = col.f(a),
      B = col.f(b);
    return (A > B ? 1 : A < B ? -1 : 0) * sortDir;
  });
  $("allTable").innerHTML =
    `<thead><tr>${COLS.map((c) => `<th data-k="${c.k}" class="${c.k === sortKey ? "sorted" : ""}">${c.l}${c.k === sortKey ? (sortDir < 0 ? " ↓" : " ↑") : ""}</th>`).join("")}</tr></thead>
  <tbody>${rows.map((r) => `<tr>${COLS.map((c) => `<td>${c.fmt(c.f(r), r)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  document.querySelectorAll("#allTable th[data-k]").forEach(
    (th) =>
      (th.onclick = () => {
        const k = th.dataset.k;
        if (k === sortKey) sortDir *= -1;
        else {
          sortKey = k;
          sortDir = ["c", "price", "tax", "vio", "prop", "p2r"].includes(k) ? 1 : -1;
        }
        renderAllTable();
      }),
  );
}
