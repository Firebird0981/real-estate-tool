// 13-buyer-find.js: Where to buy for buyers, sold prices by town, compare up to 4 ZIPs.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= BUYER: where can I afford to buy? =================
const BUY_IDS = [
  "b-inc",
  "b-price",
  "b-nyc",
  "b-debt",
  "b-cash",
  "b-loan",
  "b-down",
  "b-rate",
  "b-safe",
  "b-flood",
  "b-pri",
  "b-credit",
];
const BUY_TEXT = ["b-loan", "b-flood", "b-pri", "b-credit"];
let buyN = 5;
// ---- recent sold prices by town (NJ Division of Taxation SR-1A, usable class-2 sales, last 12 months)
// approximate share of recent sales below a price, from the five percentile points (0.05 = "under 10%", 0.95 = "over 90%")
function soldShare(sd, price) {
  const P = [0.1, 0.25, 0.5, 0.75, 0.9],
    v = sd.p;
  if (price <= v[0]) return 0.05;
  if (price >= v[4]) return 0.95;
  for (let i = 0; i < 4; i++)
    if (price <= v[i + 1])
      return v[i + 1] === v[i] ? P[i + 1] : P[i] + ((P[i + 1] - P[i]) * (price - v[i])) / (v[i + 1] - v[i]);
  return 0.95;
}
const soldShareTxt = (sh) =>
  sh <= 0.05 ? "under 10%" : sh >= 0.95 ? "over 90%" : "about " + Math.round(sh * 20) * 5 + "%";
// does this place have a meaningful number of homes selling near the price the buyer named? (within ±15%; needs about 10% of recent sales)
const NEAR_W = 0.15,
  NEAR_MIN = 0.1;
function nearInfo(c, T) {
  if (!(T > 0)) return null;
  const sd = soldFor(c.zip);
  if (sd) {
    const sh = Math.max(0, soldShare(sd, T * (1 + NEAR_W)) - soldShare(sd, T * (1 - NEAR_W)));
    return { share: sh, sd, sales: true, ok: sh >= NEAR_MIN };
  }
  return { share: null, sd: null, sales: false, ok: Math.abs(c.price / T - 1) <= 0.25 };
}
const nearTxt = (ni) =>
  ni.sales
    ? ni.share < 0.05
      ? "under 5%"
      : "about " + Math.round(ni.share * 20) * 5 + "%"
    : "no sales data";
const soldRange = (sd) => fmtK(sd.p[1]) + " – " + fmtK(sd.p[3]);
let CMP = (store.get("bcmp", []) || []).filter((z) => typeof z === "string").slice(0, 4),
  CMP_OPEN = false; // ZIPs picked to compare (max 4)
function readBuyer() {
  const o = {};
  BUY_IDS.forEach((id) => {
    const el = $(id);
    o[id.slice(2)] = BUY_TEXT.includes(id) ? el.value : +el.value || 0;
  });
  return o;
}
// a deal-shaped object for one ZIP at its typical home value, so the same payment math as "Buy to live here" is used
function buyerD(c, b) {
  const L = LOANS[b.loan] || LOANS.conv,
    flood = c.isZip ? 1 : 1 + UW.FLOOD_TOWN_INS_FACTOR * (c.flood || 0),
    P = b.price > 0 ? b.price : c.price;
  return {
    price: P,
    down: b.down,
    rate: b.rate,
    term: 30,
    loan: b.loan,
    mi: miFor(b.loan, b.down, b.credit),
    uf: L.uf,
    tax: c.tax,
    ins:
      Math.round((insFor(P, c.isZip ? c.county : c.c, 0, b.credit) * flood) / 50) * 50 +
      (c.isZip ? c.floodAdd || 0 : 0),
    flood: 0,
    hoa: 0,
    close: 3,
    itemClose: true,
    assess: 0,
    gen: 0,
    inc: b.inc,
    debt: b.debt,
  };
}
function buyerRows(b) {
  const gross = b.inc / 12,
    out = [];
  ZIPP.forEach((c) => {
    if (!(c.price > 0)) return;
    const d = buyerD(c, b),
      o = computeOwn(d),
      h = o.total / gross,
      a = (o.total + b.debt) / gross;
    out.push({
      c,
      d,
      o,
      h,
      a,
      near: nearInfo(c, b.price),
      safe: safety(c),
      liv: livability(c),
      st: h <= 0.28 && a <= 0.36 ? "ok" : h <= 0.36 && a <= 0.43 ? "stretch" : "over",
    });
  });
  return out;
}
const BUY_SORT = {
  liv: (x, y) => y.liv - x.liv,
  room: (x, y) => x.h - y.h,
  safe: (x, y) => y.safe - x.safe,
  growth: (x, y) => (y.c.yoy || 0) - (x.c.yoy || 0),
  tax: (x, y) => x.c.tax - y.c.tax,
};
const DPA_N = [
  "Bergen",
  "Essex",
  "Hudson",
  "Hunterdon",
  "Mercer",
  "Middlesex",
  "Monmouth",
  "Morris",
  "Ocean",
  "Passaic",
  "Somerset",
  "Union",
];
function dpaTxt(county) {
  const a = DPA_N.includes(county) ? 15000 : 10000;
  return (
    "up to " +
    fmt$(a) +
    ", or " +
    fmt$(a + 7000) +
    " if you are also a first-generation buyer; forgiven after 5 years in the home; income and price limits apply"
  );
}
function buyerRowHTML(r, i, b) {
  const { c, d, o } = r,
    gross = b.inc / 12,
    tags = [];
  tags.push(
    r.st === "ok"
      ? `<span class="pill">Under 28% of income</span>`
      : `<span class="pill w" title="Housing would be over the usual 28% guide but within what many lenders accept.">28–36% of income</span>`,
  );
  if (r.safe >= 75) tags.push(`<span class="pill">Very safe</span>`);
  else if (r.safe < 35) tags.push(`<span class="pill w">Higher crime</span>`);
  if (c.flood >= 2) tags.push(`<span class="pill w">Flood risk</span>`);
  if (c.taxChg != null && c.taxChg > 5)
    tags.push(
      `<span class="pill w" title="Its tax rate rose ${c.taxChg}% from 2024 to 2025 (typical NJ town +2.8%).">Tax rate rising</span>`,
    );
  const maxP = ownMaxPrice(d, gross),
    maxS = ownMaxPrice(d, gross, 0.36, 0.43),
    sd = soldFor(c.zip);
  const kv = [
    ...(b.price > 0
      ? [
          [
            "Homes sold near " + fmtK(b.price) + " (±15%), share of recent sales",
            r.near ? nearTxt(r.near) + (r.near.sales ? "" : " · typical value " + fmtK(c.price)) : "",
          ],
        ]
      : []),
    [
      c.priceSrc === "sold"
        ? `Typical home price (median of ${c.soldN} recent sales)`
        : "Typical home value (Zillow)",
      fmt$(c.price),
    ],
    ["1-year price change", (c.yoy > 0 ? "+" : "") + c.yoy + "%"],
    ...(sd
      ? [
          [
            `Recent sales in ${c.taxDistrict}, middle half (${sd.n} sold${sd.few ? ", few" : ""})`,
            soldRange(sd),
          ],
          ...(gross > 0
            ? [["Share of those sales under your 28%-guide price", soldShareTxt(soldShare(sd, maxP))]]
            : []),
        ]
      : []),
    ["Monthly payment", fmt$(o.total)],
    ["  Mortgage (principal + interest)", fmt$(o.pi)],
    ["  Property tax", fmt$(o.tax)],
    ["  Insurance (estimate)", fmt$(o.ins)],
    ...(o.miOn ? [["  Mortgage insurance", fmt$(o.mi)]] : []),
    ["Cash to close (down + closing, estimate)", fmt$(o.cash0)],
    ["  Down payment", fmt$(o.downAmt)],
    ["  Attorney, title policies and settlement", fmt$(o.ci.attorney + o.ci.title)],
    ["  Lender fees and appraisal", fmt$(o.ci.lender)],
    ["  Inspections (home, radon, wood-destroying insect)", fmt$(o.ci.insp)],
    ["  Prepaids: first-year insurance, 2 months of tax, interest", fmt$(o.ci.prepaid)],
    ["NJHMFA down payment help, if you are a first-time buyer who qualifies", dpaTxt(c.county)],
    [
      "Property tax rate (2025)",
      c.tax +
        "% of price" +
        (c.taxChg != null && c.taxChg >= -10 ? ` · ${c.taxChg > 0 ? "+" : ""}${c.taxChg}% vs 2024` : ""),
    ],
    ["28%-guide price here (28% / 36%)", fmt$(maxP)],
    ["Most a lender may allow here (36% / 43%)", fmt$(maxS)],
    ...(c.cm
      ? [
          ["Distance to Midtown · Newark Penn (straight line)", c.cm.nyc + " · " + c.cm.ewr + " mi"],
          ["Nearest train", c.cm.st + " (" + (SYSN[c.cm.sys] || "rail") + "), " + c.cm.stMi + " mi"],
        ]
      : []),
    ["Safety score", Math.round(r.safe) + " of 100"],
    [
      c.schD ? "Schools (" + c.schD.name + " district)" : "Schools (county estimate)",
      (+c.sch).toFixed(1) + " of 10",
    ],
  ]
    .map(([k, v]) => `<span>${k.replace(/^ +/, "· ")}</span><span>${v}</span>`)
    .join("");
  return `<div class="row">
    <div class="n">${i + 1}</div>
    <div><div class="t">${placeLabel(c)}</div>
      <div class="m">${b.price > 0 ? "At your " + fmtK(b.price) : fmtK(c.price) + " typical home" + (c.priceSrc === "sold" && c.soldP ? " (most sell for " + fmtK(c.soldP[1]) + " to " + fmtK(c.soldP[3]) + ")" : "")} · ${fmt$(o.total)}/mo · ${fmtK(o.cash0)} cash to close</div>
      <div style="margin-top:4px">${tags.join("")}</div>${cmpBtnHTML(c.zip)}</div>
    <div class="s">${pct(r.h, 0)}<small>of income</small></div>
    <div class="detail"><div class="kv">${kv}</div>
      <div class="btns" style="margin-top:10px"><button class="btn sm" data-bgo="${c.zip}">Check a home here →</button></div>
      <div style="margin-top:6px">${listingLinks(c.zip)}</div></div>
  </div>`;
}
function renderBuyer() {
  if (!$("buyerCard")) return;
  const b = readBuyer();
  $("b-safe-v").textContent = b.safe;
  const sum = $("buyerSummary"),
    list = $("buyerList"),
    more = $("buyerMore"),
    note = $("buyerNote");
  const caveat = `Typical prices are the median of the last 12 months of sales (NJ Division of Taxation) where a town has at least 30 of them in one ZIP; elsewhere they are Zillow's value for the ZIP (single-family homes and condos). Either way you can find homes below or above them. The payment uses the town's 2025 property-tax rate, a statewide insurance estimate, closing costs worked out line by line (attorney, title, lender fees, inspections and prepaids, about 2.5% of the price) and the loan you pick. Two ZIPs dominated by 55+ communities are left out. A lender decides what you actually qualify for.`;
  if (!(b.inc > 0)) {
    ["ok", "st", "pool", "typ", "px"].forEach((k) => delete sum.dataset[k]);
    sum.innerHTML = `<div class="verdict v-ok">Enter your household income to see which New Jersey towns fit.</div>`;
    list.innerHTML = "";
    more.style.display = "none";
    note.textContent = caveat;
    renderCmp();
    return;
  }
  const gross = b.inc / 12;
  let rows = buyerRows(b).filter(
    (r) => r.safe >= b.safe && !(b.flood === "yes" && r.c.flood >= 2) && !AGE55[r.c.zip],
  );
  const pool = rows.length,
    over = rows.filter((r) => r.st === "over").length;
  rows = rows.filter((r) => r.st !== "over");
  let noNear = 0;
  if (b.price > 0) {
    const k = rows.length;
    rows = rows.filter((r) => r.near && r.near.ok);
    noNear = k - rows.length;
  }
  let noNyc = 0;
  if (b.nyc > 0) {
    const k = rows.length;
    rows = rows.filter((r) => r.c.cm && r.c.cm.nyc <= b.nyc);
    noNyc = k - rows.length;
  }
  let noCash = 0;
  if (b.cash > 0) {
    const k = rows.length;
    rows = rows.filter((r) => r.o.cash0 <= b.cash);
    noCash = k - rows.length;
  }
  const nOk = rows.filter((r) => r.st === "ok").length,
    nSt = rows.length - nOk;
  const sortFn = BUY_SORT[b.pri] || BUY_SORT.liv;
  rows.sort((x, y) => (x.st === y.st ? 0 : x.st === "ok" ? -1 : 1) || sortFn(x, y)); // comfortable places first, then stretches
  const seen = {},
    shown = [];
  rows.forEach((r) => {
    const k = r.c.area + "|" + r.c.county;
    seen[k] = (seen[k] || 0) + 1;
    if (seen[k] <= 2) shown.push(r);
  }); // at most two ZIPs per town
  const taxes = ZIPP.map((z) => z.tax).sort((x, y) => x - y),
    medTax = taxes[Math.floor(taxes.length / 2)];
  const typical = ownMaxPrice(buyerD({ price: 500000, tax: medTax, flood: 0 }, { ...b, price: 0 }), gross);
  const L = LOANS[b.loan] || LOANS.conv;
  // how much home does the cash saved actually cover (down payment + closing costs) in a typical-tax town?
  let cashLine = "";
  if (b.cash > 0) {
    let lo = 0,
      hi = 3000000;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      computeOwn(buyerD({ price: mid, tax: medTax, flood: 0 }, { ...b, price: 0 })).cash0 <= b.cash
        ? (lo = mid)
        : (hi = mid);
    }
    const cashMax = Math.floor(lo / 5000) * 5000,
      cashLimits = cashMax < typical;
    cashLine =
      cashMax < 100000
        ? `<p class="cashline w"><b>Your ${fmt$(b.cash)} saved is not enough for a typical New Jersey home with this loan.</b> Closing costs alone usually run several thousand dollars, plus the down payment. FHA (3.5% down), VA (0% down) or a first-time buyer program such as NJHMFA down payment help can bring it within reach.</p>`
        : `<p class="cashline${cashLimits ? " w" : ""}"><b>Your ${fmt$(b.cash)} saved covers a home up to about ${fmt$(cashMax)}</b> (down payment plus closing costs). ${cashLimits ? `Cash is your limit here, not income (income alone would allow about ${fmt$(typical)}). Towns listed below only include homes your cash can cover. A lower down payment, FHA (3.5% down) or VA financing stretches it further.` : `Your income is the tighter limit, so your cash is enough for the homes below.`}</p>`;
  }
  if (shown.length) {
    sum.dataset.ok = nOk;
    sum.dataset.st = nSt;
    sum.dataset.pool = pool;
    sum.dataset.typ = Math.round(typical);
    sum.dataset.px = b.price > 0 ? "1" : "";
  } else {
    ["ok", "st", "pool", "typ", "px"].forEach((k) => delete sum.dataset[k]);
  }
  sum.innerHTML = `<div class="verdict ${nOk ? "v-good" : nSt ? "v-ok" : "v-bad"}">${
    shown.length
      ? `<b>${nOk}</b> ZIP code${nOk === 1 ? "" : "s"} ${b.price > 0 ? "where homes around " + fmtK(b.price) + " keep housing under 28% of your income" : "have a typical home under 28% of your income"}${nSt ? `, and <b>${nSt}</b> more are above it` : ""} (of ${pool} that pass your safety and flood filters). In a town with the middle NJ tax rate, a price near <b>${fmt$(typical)}</b> would keep housing under 28% of your income; higher-tax towns push that down.`
      : `<b>No ZIP code fits</b> with these numbers${noCash ? `, ${noCash} would fit your income but need more cash than you entered` : ""}. A price near ${fmt$(typical)} would keep housing under 28% of your income in a town with the middle NJ tax rate. Try a bigger down payment, FHA or VA financing, a lower minimum safety score, or check homes priced below the typical value.`
  }</div>${cashLine}`;
  const n = Math.min(buyN, shown.length);
  list.innerHTML = shown
    .slice(0, n)
    .map((r, i) => buyerRowHTML(r, i, b))
    .join("");
  more.style.display = shown.length > n ? "" : "none";
  more.textContent = `Show more (${shown.length - n} left)`;
  list.querySelectorAll(".row").forEach(
    (r) =>
      (r.onclick = (e) => {
        if (!e.target.closest(".detail")) r.classList.toggle("open");
      }),
  );
  list.querySelectorAll("[data-bgo]").forEach(
    (x) =>
      (x.onclick = (e) => {
        e.stopPropagation();
        buyerToDeal(x.dataset.bgo);
      }),
  );
  note.innerHTML = `${noNyc ? `<b>${noNyc}</b> more ZIP code${noNyc === 1 ? "" : "s"} fit your income but are more than ${b.nyc} miles from Midtown Manhattan in a straight line.<br>` : ""}${noCash ? `<b>${noCash}</b> more ZIP code${noCash === 1 ? "" : "s"} fit your income but need more cash than you entered (down payment plus closing costs). A bigger down payment is not the only way: FHA needs 3.5% down and VA can need none.<br>` : ""}${over ? `${over} ZIP codes were left out because ${b.price > 0 ? "a home at your price" : "a typical home"} there would take more than a lender usually allows.<br>` : ""}${noNear ? `<b>${noNear}</b> more ZIP code${noNear === 1 ? "" : "s"} fit your income but few homes sell near ${fmtK(b.price)} there (under 10% of recent sales within 15% of it).<br>` : ""}${caveat}`;
  bindCmp(list);
  renderCmp();
}
// ---- compare up to 4 ZIPs side by side
function cmpBtnHTML(zip) {
  const on = CMP.includes(zip);
  return `<button type="button" class="cmpbtn${on ? " on" : ""}" data-cmp="${zip}" aria-pressed="${on}">${on ? "✓ Comparing" : "+ Compare"}</button>`;
}
function syncCmpBtns() {
  document.querySelectorAll("[data-cmp]").forEach((x) => {
    const on = CMP.includes(x.dataset.cmp);
    x.classList.toggle("on", on);
    x.setAttribute("aria-pressed", on);
    x.textContent = on ? "✓ Comparing" : "+ Compare";
  });
}
function bindCmp(root) {
  root.querySelectorAll("[data-cmp]").forEach(
    (x) =>
      (x.onclick = (e) => {
        e.stopPropagation();
        toggleCmp(x.dataset.cmp);
      }),
  );
}
function toggleCmp(zip) {
  const i = CMP.indexOf(zip);
  if (i >= 0) CMP.splice(i, 1);
  else if (CMP.length >= 4) {
    toast("You can compare up to 4 ZIP codes. Remove one first.");
    return;
  } else CMP.push(zip);
  if (CMP.length < 2) CMP_OPEN = false;
  store.set("bcmp", CMP);
  syncCmpBtns();
  renderCmp();
}
function addCmpFromInput() {
  const el = $("cmpFind");
  if (!el) return;
  const z = findZip(el.value);
  if (!z) {
    toast("No NJ ZIP code or town by that name in our data");
    return;
  }
  if (!CMP.includes(z.zip)) toggleCmp(z.zip);
  else toast(z.area + " is already in the list");
  el.value = "";
  const f = $("cmpFind");
  if (f) f.focus();
}
function renderCmp() {
  const box = $("cmpBox");
  if (!box) return;
  CMP = CMP.filter((z) => ZIPP.some((c) => c.zip === z));
  if (!CMP.length) {
    box.innerHTML = "";
    return;
  }
  const b = readBuyer(),
    hasInc = b.inc > 0,
    gross = b.inc / 12;
  const cols = CMP.map((z) => {
    const c = ZIPP.find((p) => p.zip === z),
      d = buyerD(c, b),
      o = computeOwn(d);
    const h = hasInc ? o.total / gross : null,
      a = hasInc ? (o.total + b.debt) / gross : null;
    const st = !hasInc ? null : h <= 0.28 && a <= 0.36 ? "ok" : h <= 0.36 && a <= 0.43 ? "stretch" : "over";
    return {
      c,
      d,
      o,
      h,
      st,
      sd: soldFor(c.zip),
      safe: safety(c),
      liv: livability(c),
      maxP: hasInc ? ownMaxPrice(d, gross) : null,
      maxS: hasInc ? ownMaxPrice(d, gross, 0.36, 0.43) : null,
    };
  });
  const FL = ["Low", "Medium", "High"];
  // dir: -1 = lower is better, 1 = higher is better, 0 = no winner
  const defs = [
    ["Price & payment"],
    ["Typical home value", (r) => r.c.price, fmt$, -1],
    ["1-year price change", (r) => r.c.yoy, (v) => (v > 0 ? "+" : "") + v + "%", 0],
    ["Monthly payment", (r) => r.o.total, fmt$, -1],
    ...(hasInc
      ? [
          ["Share of income", (r) => r.h, (v) => pct(v, 0), -1],
          [
            "Fit for your income",
            (r) => r.st,
            (v) =>
              ({ ok: "Under 28% of income", stretch: "28–36% of income", over: "Over 36% of income" })[v],
            0,
          ],
          ["Price for 28% of income", (r) => r.maxP, fmt$, 1],
          ["Most a lender may allow", (r) => r.maxS, fmt$, 1],
        ]
      : []),
    ["Cash to close", (r) => r.o.cash0, fmt$, -1],
    ["Taxes"],
    ["Property tax rate (2025)", (r) => r.c.tax, (v) => v + "%", -1],
    ["Property tax per month", (r) => r.o.tax, fmt$, -1],
    [
      "Tax rate change vs 2024",
      (r) => (r.c.taxChg != null && r.c.taxChg >= -10 ? r.c.taxChg : null),
      (v) => (v > 0 ? "+" : "") + v + "%",
      -1,
    ],
    ["Recent home sales (last 12 months, whole town)"],
    ["Homes sold", (r) => (r.sd ? r.sd.n : null), (v) => v.toLocaleString() + (v < 30 ? " (few)" : ""), 0],
    ["Middle half of sale prices", (r) => (r.sd ? soldRange(r.sd) : null), (v) => v, 0],
    ["Median sale price", (r) => (r.sd ? r.sd.p[2] : null), fmt$, 0],
    ...(hasInc
      ? [
          [
            "Share of sales under your 28%-guide price",
            (r) => (r.sd ? soldShare(r.sd, r.maxP) : null),
            (v) => soldShareTxt(v),
            1,
          ],
        ]
      : []),
    ["The place"],
    ["Safety score (of 100)", (r) => Math.round(r.safe), (v) => v, 1],
    ["Schools (district score, of 10)", (r) => r.c.sch, (v) => (+v).toFixed(1), 1],
    ["Flood risk", (r) => r.c.flood || 0, (v) => FL[Math.min(2, v)] || "", -1],
    ["Overall livability score", (r) => Math.round(r.liv), (v) => v, 1],
  ];
  const body = defs
    .map((df) => {
      if (df.length === 1) return `<tr class="grp"><td colspan="${cols.length + 1}">${df[0]}</td></tr>`;
      const [lab, get, f, dir] = df,
        vals = cols.map(get),
        nums = vals.filter((v) => typeof v === "number" && isFinite(v));
      const best =
        dir && nums.length > 1 && Math.min(...nums) !== Math.max(...nums)
          ? dir < 0
            ? Math.min(...nums)
            : Math.max(...nums)
          : null;
      return `<tr><td>${lab}</td>${vals
        .map((v, i) => {
          const cls =
            best !== null && v === best ? "best" : lab === "Fit for your income" && v === "over" ? "bad" : "";
          return `<td class="${cls}">${v == null || (typeof v === "number" && !isFinite(v)) ? "n/a" : f(v)}</td>`;
        })
        .join("")}</tr>`;
    })
    .join("");
  const open = CMP_OPEN && cols.length >= 2;
  let sum = "";
  if (open) {
    const parts = [],
      tie = (get, dir, label, f) => {
        const n = cols.map(get).filter((v) => typeof v === "number" && isFinite(v));
        if (n.length < 2 || Math.min(...n) === Math.max(...n)) return;
        const t = dir < 0 ? Math.min(...n) : Math.max(...n);
        const w = cols.filter((r) => get(r) === t);
        parts.push(`${label}: <b>${w.map((r) => r.c.area).join(" / ")}</b> (${f(t)})`);
      };
    tie((r) => r.o.total, -1, "Lowest monthly payment", fmt$);
    tie((r) => r.o.cash0, -1, "Least cash to close", fmt$);
    tie(
      (r) => r.safe,
      1,
      "Lowest reported crime",
      (v) => Math.round(v) + " of 100",
    );
    tie(
      (r) => r.c.tax,
      -1,
      "Lowest tax rate",
      (v) => v + "%",
    );
    sum = parts.length
      ? `<p class="cmpsum">${parts.join(" · ")}. A ✓ marks the best value in each row; there is no single winner, so weigh what matters most to you.</p>`
      : "";
  }
  box.innerHTML = `<div class="cmptray"><span class="lbl">Comparing</span>${CMP.map((z) => {
    const c = ZIPP.find((p) => p.zip === z);
    return `<span class="cmpchip">${c.area} ${c.zip}<button type="button" data-cx="${z}" aria-label="Remove ${c.area} ${c.zip}">×</button></span>`;
  }).join("")}
      <button type="button" class="btn sm" id="cmpGo" ${cols.length < 2 ? "disabled" : ""}>${open ? "Hide comparison" : "Compare " + cols.length + " ZIPs"}</button>
      <button type="button" class="btn sm ghost" id="cmpClear">Clear</button>
      ${cols.length < 2 ? `<span class="note" style="margin:0">Pick at least one more with <b>+ Compare</b>.</span>` : ""}</div>
    ${cols.length < 4 ? `<div class="cmpadd"><input id="cmpFind" type="text" list="cmpZips" placeholder="Add any NJ ZIP or town" aria-label="Add a ZIP code or town to compare" autocomplete="off"><button type="button" class="btn sm ghost" id="cmpAdd">Add</button></div>` : ""}
    ${
      open
        ? `${sum}<div class="cmpwrap"><table class="cmptbl"><thead><tr><th scope="col"></th>${cols.map((r) => `<th scope="col">${r.c.area}<small>${r.c.zip} · ${r.c.county} Co.</small></th>`).join("")}</tr></thead><tbody>${body}
      <tr><td></td>${cols.map((r) => `<td><button type="button" class="btn sm" data-cgo="${r.c.zip}">Check a home here →</button></td>`).join("")}</tr></tbody></table></div>
      <p class="note" style="margin-top:8px">${hasInc ? "Payments use your numbers above at each ZIP's typical home value." : "Enter your income above to also see payment share and fit."} Typical values are Zillow's for the whole ZIP, so individual homes will differ. <span class="swipe">Swipe sideways to see every column.</span></p>`
        : ""
    }`;
  if (!document.getElementById("cmpZips")) {
    const dl = document.createElement("datalist");
    dl.id = "cmpZips";
    dl.innerHTML = ZIPP.map((c) => `<option value="${c.area} ${c.zip}">`).join("");
    document.body.appendChild(dl);
  }
  box.querySelectorAll("[data-cx]").forEach((x) => (x.onclick = () => toggleCmp(x.dataset.cx)));
  box.querySelectorAll("[data-cgo]").forEach((x) => (x.onclick = () => buyerToDeal(x.dataset.cgo)));
  const go = $("cmpGo");
  if (go)
    go.onclick = () => {
      CMP_OPEN = !CMP_OPEN;
      renderCmp();
      if (CMP_OPEN) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
  const clr = $("cmpClear");
  if (clr)
    clr.onclick = () => {
      CMP = [];
      CMP_OPEN = false;
      store.set("bcmp", CMP);
      syncCmpBtns();
      renderCmp();
    };
  const add = $("cmpAdd");
  if (add) add.onclick = addCmpFromInput;
  const fi = $("cmpFind");
  if (fi) {
    fi.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addCmpFromInput();
      }
    });
    fi.addEventListener("change", () => {
      if (findZip(fi.value) && /\b0[78]\d{3}\b/.test(fi.value)) addCmpFromInput();
    });
  }
}
function buyerToDeal(zip) {
  const c = ZIPP.find((p) => p.zip === zip);
  if (!c) return;
  const b = readBuyer(),
    d = buyerD(c, b),
    L = LOANS[b.loan] || LOANS.conv;
  setAud("buyer");
  showView("deal");
  if (dealMode !== "own") {
    const btn = document.querySelector('#dealMode button[data-m="own"]');
    if (btn) btn.click();
  }
  $("d-loan").value = b.loan;
  $("d-down").value = b.down;
  $("d-mi").value = L.mi;
  $("d-uf").value = L.uf;
  $("d-rate").value = b.rate;
  $("d-county").value = c.county;
  $("d-zip").value = c.zip;
  $("d-price").value = Math.round((b.price > 0 ? b.price : c.price) / 1000) * 1000;
  $("d-tax").value = c.tax;
  $("d-appr").value = c.appr;
  $("d-gen").value = c.genRate || 0;
  $("d-assess").value = 0;
  if (c.rcInfo && c.rcInfo.cap) $("d-rccap").value = c.rcInfo.cap;
  $("d-ins").value = d.ins;
  $("d-inc").value = b.inc || 0;
  $("d-debt").value = b.debt || 0;
  {
    const oo = computeOwn(d);
    if ($("d-close")) $("d-close").value = +((oo.closeAmt / oo.price) * 100).toFixed(1);
  }
  syncFees();
  renderDeal();
  window.scrollTo({ top: 0 });
  toast(
    b.price > 0
      ? `${c.area}: using your ${fmtK(b.price)} price. Typical home there is ${fmtK(c.price)}.`
      : `${c.area}: typical home ${fmtK(c.price)}. Replace the price with the one you are looking at.`,
  );
}
function renderHeroBuyer(el) {
  const b = { ...readBuyer(), inc: 120000, price: 0, nyc: 0, debt: 0, cash: 0 };
  const pool = buyerRows(b).filter(
    (r) => r.safe >= b.safe && !(b.flood === "yes" && r.c.flood >= 2) && !AGE55[r.c.zip],
  );
  const rows = pool.filter((r) => r.st === "ok");
  const seen = {},
    top = rows
      .sort(BUY_SORT.liv)
      .filter((r) => {
        const k = r.c.area + "|" + r.c.county;
        if (seen[k]) return false;
        seen[k] = 1;
        return true;
      })
      .slice(0, 3);
  el.innerHTML = `<h2>Where a $120k income fits today</h2>
    <p class="hc-sub">Typical home, ${b.down}% down, ${b.rate}% rate${b.safe > 0 ? ", areas with lower reported crime" : ""}. Highest livability scores first.</p>
    ${top.map((r) => `<div class="hc-row"><div><b>${r.c.area} ${r.c.zip}</b><br><small>${r.c.county} Co. · ${fmtK(r.c.price)} typical</small></div><div class="cf">${fmt$(r.o.total)}/mo<small>${pct(r.h, 0)} of income</small></div></div>`).join("")}
    <div class="hc-foot"><b>${rows.length}</b> of ${pool.length} ZIP codes${b.safe > 0 ? " that pass your safety filter" : ""} have a typical home under 28% of this income. <a role="button" tabindex="0" id="hcBuyGo">Use your own numbers →</a></div>`;
  const go = $("hcBuyGo");
  if (go)
    go.onclick = () => {
      const e = $("buyerCard");
      if (e) e.scrollIntoView({ behavior: "smooth", block: "start" });
      const i = $("b-inc");
      if (i) setTimeout(() => i.focus({ preventScroll: true }), 400);
    };
}
function renderHero() {
  const el = $("heroCard");
  if (!el) return;
  if (AUD === "buyer") {
    try {
      renderHeroBuyer(el);
      el.style.display = "";
    } catch (e) {
      el.style.display = "none";
    }
    return;
  }
  if (!AUD) {
    try {
      renderHeroBuyer(el);
      el.style.display = "";
    } catch (e) {
      el.style.display = "none";
    }
    return;
  }
  el.style.display = "";
  try {
    const f = {
      ...getF(),
      budget: 800000,
      cash: 200000,
      down: 25,
      rate: 7.5,
      term: 30,
      minSafe: 30,
      noFlood: false,
      basis: "market",
      level: "zip",
      strategy: "cashflow",
    };
    const all = scoreAll(f).filter(
      (a) => a.fits && a.t.k !== "str" && !a.suspect && a.conf >= 55 && a.safe >= 25,
    );
    const pay = all.filter((a) => a.cf > 0 && a.dscr >= 1.2 && a.holds).length;
    const seen = {},
      top = all
        .sort((a, b) => b.cf - a.cf)
        .filter((a) => {
          if (seen[a.c.zip]) return false;
          seen[a.c.zip] = 1;
          return true;
        })
        .slice(0, 3);
    el.innerHTML = `<h2>Closest to paying for itself today</h2>
      <p class="hc-sub">25% down, 7.5% rate, safer areas, up to $800k.</p>
      ${top.map((a) => `<div class="hc-row"><div><b>${a.c.area} ${a.c.zip}</b><br><small>${a.t.n} · ${fmtK(a.price)}</small></div><div class="cf ${a.cf < 0 ? "neg" : ""}">${a.cf < 0 ? "−" : "+"}${fmt$(Math.abs(a.cf))}/mo<small>${a.holds ? "holds in stress test" : "thin cushion"}</small></div></div>`).join("")}
      <div class="hc-foot">${pay === 0 ? "None pass our full stress test at these settings, so these are the closest." : `Only <b>${pay}</b> of ${all.length} options pass every test.`} <a data-go="#budgetCard" role="button" tabindex="0">Use your own numbers →</a></div>`;
    el.querySelectorAll("[data-go]").forEach(
      (a) =>
        (a.onclick = (e) => {
          e.preventDefault();
          const t = a.dataset.go;
          if (t[0] === "#") {
            const x = document.querySelector(t);
            if (x) x.scrollIntoView({ behavior: "smooth", block: "start" });
          } else showView(t);
        }),
    );
  } catch (e) {
    el.style.display = "none";
  }
}
{
  // buyer inputs: restore, remember, re-rank as the visitor types
  const saved = store.get("binp", {});
  BUY_IDS.forEach((id) => {
    const k = id.slice(2);
    if (saved[k] !== undefined && saved[k] !== "" && !(k === "inc" && !saved[k])) $(id).value = saved[k];
  });
  if (saved.rateManual) MANUAL.add("b-rate");
  else syncBuyerRate();
  const upd = () => {
    buyN = 5;
    try {
      store.set("binp", { ...readBuyer(), rateManual: MANUAL.has("b-rate") });
    } catch (e) {}
    renderBuyer();
  };
  BUY_IDS.forEach((id) =>
    $(id).addEventListener(id === "b-loan" ? "change" : "input", () => {
      if (id === "b-loan") {
        $("b-down").value = { conv: 10, fha: 3.5, va: 0 }[$("b-loan").value];
      }
      upd();
    }),
  );
  $("buyerMore").onclick = () => {
    buyN += 10;
    renderBuyer();
  };
  renderBuyer();
}
renderHero();

document.querySelectorAll(".rchip").forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      const t = $(a.dataset.scroll);
      if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
    }),
);

$("whatIf").onclick = () => {
  const out = $("whatIfOut");
  out.innerHTML = "<p class='note'>Working it out…</p>";
  setTimeout(() => {
    const f0 = getF(),
      rates = [6, 6.5, 7, 7.5, 8],
      downs = [20, 25, 30, 40],
      strat = strategy === "househack" ? "balanced" : strategy;
    const rows = rates
      .map(
        (r) =>
          `<tr><th>${r}%</th>${downs
            .map((d) => {
              const n = scoreAll({ ...f0, rate: r, down: d, strategy: strat, level: "zip" }).filter(
                (a) => a.fits && a.cf > 0 && a.dscr >= 1.2 && a.holds && !a.suspect,
              ).length;
              return `<td class="${n ? "good" : ""}${Math.abs(r - f0.rate) < 0.01 && d === f0.down ? " cur" : ""}">${n}</td>`;
            })
            .join("")}</tr>`,
      )
      .join("");
    out.innerHTML = `<table class="whatif"><thead><tr><th>Interest rate ↓ &nbsp; Down payment →</th>${downs.map((d) => `<th>${d}%</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>
      <p class="note">How many place-and-property combinations fit your budget, cash and safety setting, make money every month, and still do in the stress test. A bigger down payment needs more cash, so some combinations drop out. Your current settings are outlined.</p>`;
  }, 30);
};
// --- welcome & in-text links ---

$("welcomeX").onclick = () => {
  $("welcome").style.display = "none";
  store.set("welcomed", true);
};
document.querySelectorAll("[data-go]").forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      if (a.closest("#leadModal")) closeLead();
      showView(a.dataset.go);
    }),
);
if (leadDone()) $("leadInline").style.display = "none";
