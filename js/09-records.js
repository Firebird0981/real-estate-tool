// 09-records.js: Property tax check, sold comps, portfolio, saved deals, data view.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= PROPERTY TAX CHECK (assessment, Chapter 123) =================
function renderTaxCheck(d, r) {
  const price = d.price,
    eff = d.tax,
    gen = d.gen,
    A = d.assess;
  const L = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
  const look = `Find the assessed value on the listing ("tax assessed value"), the town's tax record or the ${L("https://modiv.rutgers.edu/", "NJ MOD IV property database (Rutgers)")}.`;
  if (!(gen > 0)) {
    $("taxOut").innerHTML = S(
      "Estimated tax / yr",
      fmt$((price * eff) / 100),
      "",
      `${eff}% effective rate × price`,
    );
    $("taxVerdict").innerHTML =
      `<div class="verdict v-ok">Enter a ZIP code to load the town's general tax rate from the NJ Division of Taxation, then add the assessed value. ${look}</div>`;
    return;
  }
  const avg = eff / gen; // effective rate = general rate × average assessment ratio
  const lo = avg * 0.85,
    hi = avg * 1.15;
  if (!(A > 0)) {
    $("taxOut").innerHTML =
      S("Estimated tax / yr", fmt$((price * eff) / 100), "", `${eff}% effective rate`) +
      S("Town average assessment ratio", pct(avg, 1), "", "assessed ÷ market value") +
      S(
        "Typical assessment at this price",
        fmt$(price * avg),
        "",
        `bill ≈ ${fmt$((price * avg * gen) / 100)}/yr`,
      );
    $("taxVerdict").innerHTML =
      `<div class="verdict v-ok">Add the assessed value above to get the actual bill and check it against the town's range. ${look}</div>`;
    return;
  }
  const bill = (A * gen) / 100,
    ratio = A / price;
  let cls = "v-ok",
    msg,
    newA = null;
  if (ratio > hi || (avg < 1 && ratio > 1)) {
    newA = ratio > hi ? price * avg : price;
    const save = ((A - newA) * gen) / 100;
    cls = "v-good";
    msg = `<b>Likely over-assessed.</b> The assessment is ${pct(ratio, 0)} of the price, above the town's range of ${pct(lo, 0)}–${pct(hi, 0)}. If the price is accepted as market value, an appeal could lower the assessment to about ${fmt$(newA)} and save roughly <b>${fmt$(save)}/yr</b>. Underwrite with the current bill until it's won.`;
  } else if (ratio < lo) {
    const up = ((price * avg - A) * gen) / 100;
    cls = "v-bad";
    msg = `<b>Assessed low.</b> The assessment is ${pct(ratio, 0)} of the price, below the town's range of ${pct(lo, 0)}–${pct(hi, 0)}. The town can appeal it, and a revaluation would reset it, raising the bill by about <b>${fmt$(up)}/yr</b> (to ≈${fmt$((price * avg * gen) / 100)}). Consider underwriting with the higher tax.`;
  } else {
    msg = `The assessment (${pct(ratio, 0)} of the price) is inside the town's range of ${pct(lo, 0)}–${pct(hi, 0)}, so an appeal based on the ratio alone is unlikely to win.`;
  }
  $("taxOut").innerHTML =
    S("Actual tax bill / yr", fmt$(bill), "", `${fmt$(A)} × ${gen}% general rate`) +
    S("Estimate from effective rate", fmt$((price * eff) / 100), "", `${eff}% × price`) +
    S(
      "This property's ratio",
      pct(ratio, 1),
      ratio > hi ? "good" : ratio < lo ? "bad" : "",
      "assessed ÷ price",
    ) +
    S("Town range (common level)", `${pct(lo, 0)}–${pct(hi, 0)}`, "", `average ratio ${pct(avg, 1)}`) +
    (newA != null
      ? S("Possible saving / yr", fmt$(((A - newA) * gen) / 100), "good", `assessment → ${fmt$(newA)}`)
      : "");
  $("taxVerdict").innerHTML =
    `<div class="verdict ${cls}">${msg} <span class="note">Uses the 2025 average ratio (effective ÷ general rate); an appeal uses the ratio certified each Oct 1 for the next tax year, and value evidence should be close to the Oct 1 assessment date. Revaluation years have no range. Appeals are due April 1 (May 1 after a town-wide revaluation; Jan 15 in Burlington, Gloucester and Monmouth). ${L("https://www.nj.gov/treasury/taxation/lpt/lpt-appeal.shtml", "How to appeal (NJ Taxation)")}</span></div>`;
}

// ================= SOLD COMPS =================
function renderCompTable() {
  if (!COMPS.length) {
    $("compTable").innerHTML =
      `<tbody><tr><td class="note" style="text-align:left">No sales added yet — paste sold listings or tap “+ Add a sale”.</td></tr></tbody>`;
    renderCompCalc();
    return;
  }
  $("compTable").innerHTML =
    `<thead><tr><th>Address</th><th>Sold price ($)</th><th>Sq ft</th><th>Beds</th><th>Sold</th><th>$ / sq ft</th><th></th></tr></thead><tbody>${COMPS.map(
      (c, i) => `<tr>
    <td><input data-ci="${i}" data-ck="addr" value="${(c.addr || "").replace(/"/g, "&quot;")}" style="min-width:170px"></td>
    <td><input data-ci="${i}" data-ck="price" type="number" step="1000" value="${c.price || ""}" style="width:110px"></td>
    <td><input data-ci="${i}" data-ck="sqft" type="number" step="10" value="${c.sqft || ""}" style="width:80px"></td>
    <td><input data-ci="${i}" data-ck="beds" type="number" step="1" value="${c.beds || ""}" style="width:56px"></td>
    <td><input data-ci="${i}" data-ck="date" value="${(c.date || "").replace(/"/g, "&quot;")}" style="width:96px" placeholder="MM/YYYY"></td>
    <td>${c.price > 0 && c.sqft > 0 ? fmt$(c.price / c.sqft) : "—"}</td>
    <td><button class="btn sm ghost" data-cdel="${i}">✕</button></td></tr>`,
    ).join("")}</tbody>`;
  document.querySelectorAll("[data-ci]").forEach((inp) =>
    inp.addEventListener("change", () => {
      const c = COMPS[+inp.dataset.ci],
        k = inp.dataset.ck;
      c[k] = ["price", "sqft", "beds"].includes(k) ? +inp.value || 0 : inp.value;
      renderCompTable();
    }),
  );
  document.querySelectorAll("[data-cdel]").forEach(
    (b) =>
      (b.onclick = () => {
        COMPS.splice(+b.dataset.cdel, 1);
        renderCompTable();
      }),
  );
  renderCompCalc();
}
const median = (a) => {
  const s = [...a].sort((x, y) => x - y),
    n = s.length;
  return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN;
};
function renderCompCalc() {
  const ok = COMPS.filter((c) => c.price > 0 && c.sqft > 0),
    sq = +$("d-sqft").value || 0;
  if (ok.length < 1) {
    $("compOut").innerHTML = "";
    $("compVerdict").innerHTML = "";
    return;
  }
  const ppsf = ok.map((c) => c.price / c.sqft),
    med = median(ppsf),
    lo = Math.min(...ppsf),
    hi = Math.max(...ppsf);
  const medPrice = median(ok.map((c) => c.price));
  let html =
    S(
      "Median $ / sq ft",
      fmt$(med),
      "",
      `${ok.length} sale${ok.length > 1 ? "s" : ""} · range ${fmt$(lo)}–${fmt$(hi)}`,
    ) + S("Median sold price", fmtK(medPrice));
  let v = "";
  if (sq > 0) {
    const val = med * sq,
      subj = dealMode === "brrrr" || dealMode === "flip" ? +$("d-arv").value : +$("d-price").value;
    html +=
      S("Value from comps", fmtK(val), "", `${fmtK(lo * sq)}–${fmtK(hi * sq)}`) +
      S(
        dealMode === "brrrr" || dealMode === "flip" ? "Your ARV vs comps" : "Your price vs comps",
        pct(subj / val - 1, 0),
        subj <= val ? "good" : "bad",
      );
    const diff = subj / val - 1;
    v =
      dealMode === "brrrr" || dealMode === "flip"
        ? `<div class="verdict ${diff > 0.05 ? "v-bad" : "v-ok"}">${diff > 0.05 ? `Your ARV is ${pct(diff, 0)} above what these sales support — lenders appraise off comps like these.` : "Your ARV is in line with these sales."} <button class="btn sm" id="compUseArv" style="margin-left:6px">Use ${fmtK(val)} as ARV</button></div>`
        : `<div class="verdict ${diff > 0.05 ? "v-bad" : diff < -0.05 ? "v-good" : "v-ok"}">${diff > 0.05 ? `You'd pay ${pct(diff, 0)} more than these sales support — expect an appraisal gap.` : diff < -0.05 ? `The price is ${pct(-diff, 0)} below what these sales support.` : "The price is in line with these sales."}</div>`;
    if (ok.length < 3) v += `<p class="note">Use at least 3 sales for a reliable read.</p>`;
  } else
    v = `<p class="note">Enter this property's living area (sq ft) above to turn the comps into a value.</p>`;
  $("compOut").innerHTML = html;
  $("compVerdict").innerHTML = v;
  const b = $("compUseArv");
  if (b)
    b.onclick = () => {
      $("d-arv").value = Math.round((med * sq) / 1000) * 1000;
      renderDeal();
      toast("ARV set from comps");
    };
}
function parseComps(t) {
  const out = [],
    n = (x) => +String(x).replace(/[^0-9.]/g, "");
  const re = /\$\s?(\d{1,3}(?:,\d{3}){1,2})(?!\s*\/\s*mo)/g;
  let m;
  const hits = [];
  while ((m = re.exec(t))) {
    const v = n(m[1]);
    if (v >= 50000) hits.push({ i: m.index, v });
  }
  hits.forEach((hh, k) => {
    const seg = t.slice(Math.max(0, hh.i - 160), hits[k + 1] ? hits[k + 1].i : hh.i + 260);
    const sq = seg.match(/([\d,]{3,6})\s*(?:sq\.?\s*ft|sqft)/i),
      bd = seg.match(/(\d+)\s*(?:bd|bds|beds?)\b/i);
    const ad = seg.match(/\d{1,6}\s+[A-Za-z0-9.'\- ]{3,40}?(?:,\s*[A-Za-z .'-]+)?,\s*NJ\s*0[78]\d{3}/);
    const dt = seg.match(/sold\s*(?:on\s*)?(\d{1,2}\/\d{1,2}\/\d{2,4}|[A-Z][a-z]{2,8}\.? \d{1,2},? \d{4})/i);
    if (sq)
      out.push({
        addr: ad ? ad[0].trim() : "",
        price: hh.v,
        sqft: n(sq[1]),
        beds: bd ? n(bd[1]) : "",
        date: dt ? dt[1] : "",
      });
  });
  const seen = new Set();
  return out
    .filter((c) => {
      const k = c.price + "|" + c.sqft;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 8);
}
async function aiComps(text) {
  if (!inArtifact) return null;
  try {
    const sample = await window.claude.use("sample");
    if (!sample) return null;
    const v = await sample.json(
      `From this list of SOLD New Jersey homes, extract up to 8 recent sales. Reply with ONLY JSON: {"comps":[{"address":text,"soldPrice":number,"sqft":number,"beds":number,"soldDate":text}]} using null when unknown; skip homes for sale or rentals.\n\n${text.slice(0, 12000)}`,
      { modelTier: "quick" },
    );
    if (!v || !Array.isArray(v.comps)) return null;
    return v.comps
      .filter((c) => c && +c.soldPrice > 0)
      .map((c) => ({
        addr: c.address || "",
        price: +c.soldPrice,
        sqft: +c.sqft || 0,
        beds: +c.beds || "",
        date: c.soldDate || "",
      }));
  } catch (e) {
    console.warn("sample comps", e);
    return null;
  }
}

// ================= PORTFOLIO =================
function monthsSince(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return 0;
  const [y, m] = ym.split("-").map(Number),
    n = new Date();
  return Math.max(0, (n.getFullYear() - y) * 12 + (n.getMonth() + 1 - m));
}
function portRow(s) {
  const d = { fed: 24, nj: 6.37, land: 30, pl: "no", ...s.d },
    r = computeDeal(d),
    mo = monthsSince(s.bought),
    t = mo / 12;
  const a = d.appr / 100,
    value = s.curVal > 0 ? s.curVal : r.value * Math.pow(1 + a, t);
  const bal = balanceAfter(r.loan, r.rate, r.term, mo),
    yi = clamp(Math.floor(t), 0, r.years.length - 1),
    yr = r.years[yi];
  const stillLiving = d.mode === "househack" && mo < 12;
  const cf = stillLiving ? -r.hhCost : yr.cf / 12,
    noi = stillLiving ? r.rentedEff - r.ownOpex : yr.noi / 12;
  const ppd = bal - balanceAfter(r.loan, r.rate, r.term, mo + 12),
    equity = value - bal;
  const roe = equity > 0 ? ((stillLiving ? r.hhSave : cf) * 12 + ppd + value * a) / equity : NaN;
  const cashOut = value * 0.75 - bal,
    newPmt = pmt(value * 0.75, NJ.mortgage30 || 7, 30);
  return {
    s,
    d,
    r,
    mo,
    value,
    bal,
    equity,
    cf,
    noi,
    debt: r.debt,
    ppd,
    roe,
    cashOut,
    newPmt,
    newCf: noi - newPmt,
    stillLiving,
  };
}
function renderPortfolio() {
  const owned = SAVED.map((s, i) => ({ s, i })).filter(
    (x) => x.s.owned && x.s.d.mode !== "flip" && x.s.d.mode !== "own",
  );
  if (!owned.length) {
    $("portOut").innerHTML = "";
    $("portTable").innerHTML = "";
    $("portSignals").innerHTML =
      `<div class="empty-state">No owned properties yet. In the list below, tick <b>Owned</b> next to a deal you bought.</div>`;
    return;
  }
  const rows = owned.map((x) => ({ ...portRow(x.s), i: x.i }));
  const sum = (k) => rows.reduce((t, x) => t + (x[k] || 0), 0);
  const V = sum("value"),
    B = sum("bal"),
    E = sum("equity"),
    CI = rows.reduce((t, x) => t + x.r.trueCashIn, 0);
  const rent = rows.filter((x) => !x.stillLiving),
    live = rows.filter((x) => x.stillLiving);
  const CF = rent.reduce((t, x) => t + x.cf, 0),
    NOI = rent.reduce((t, x) => t + x.noi, 0),
    DS = rent.reduce((t, x) => t + x.debt, 0);
  const ROE =
    E > 0
      ? rows.reduce(
          (t, x) => t + (x.stillLiving ? x.r.hhSave : x.cf) * 12 + x.ppd + (x.value * x.d.appr) / 100,
          0,
        ) / E
      : NaN;
  const roeTxt = (x) => (x.equity < 0.05 * x.value ? '<span class="note">low equity</span>' : pct(x.roe));
  $("portOut").innerHTML =
    S("Properties", rows.length) +
    S("Portfolio value", fmtK(V)) +
    S("Loans", fmtK(B), "", `LTV ${pct(B / V, 0)}`) +
    S("Equity", fmtK(E), "good") +
    S(
      "Cash flow / mo",
      rent.length ? fmt$(CF) : "—",
      rent.length ? (CF >= 0 ? "good" : "bad") : "",
      live.length ? `rentals only · you live in ${live.length}` : "",
    ) +
    (live.length
      ? S(
          "Your housing cost / mo",
          fmt$(live.reduce((t, x) => t - x.cf, 0)),
          "",
          "house hack, after tenants' rent",
        )
      : "") +
    S(
      "Portfolio DSCR",
      DS ? (NOI / DS).toFixed(2) : "—",
      NOI / DS >= 1.25 ? "good" : NOI / DS < 1 ? "bad" : "",
    ) +
    S(
      "Return on equity",
      E > 0.05 * V ? pct(ROE) : "—",
      ROE >= 0.08 ? "good" : ROE < 0.05 ? "bad" : "",
      "cash flow + paydown + appreciation ÷ equity",
    ) +
    S("Cash you put in", fmtK(CI));
  $("portTable").innerHTML =
    `<thead><tr><th>Property</th><th>Bought</th><th>Value today ($)</th><th>Loan</th><th>Equity</th><th>Cash flow/mo</th><th>ROE</th></tr></thead><tbody>${rows
      .map(
        (x) => `<tr>
    <td><b>${x.s.name}</b></td>
    <td><input type="month" data-pb="${x.i}" value="${x.s.bought || ""}" style="width:140px"></td>
    <td><input type="number" data-pv="${x.i}" step="5000" value="${x.s.curVal || ""}" placeholder="${Math.round(x.value / 1000) * 1000}" style="width:120px"></td>
    <td>${fmtK(x.bal)}</td><td>${fmtK(x.equity)}</td><td class="${x.cf >= 0 ? "good" : "bad"}">${fmt$(x.cf)}${x.stillLiving ? ' <span class="note">(your cost; you live there)</span>' : ""}</td><td>${roeTxt(x)}</td></tr>`,
      )
      .join("")}</tbody>`;
  const sig = [];
  rows.forEach((x) => {
    if (x.cashOut > 25000)
      sig.push(
        `<li><b>${x.s.name}:</b> a cash-out refinance to 75% of value could free about <b>${fmtK(x.cashOut * 0.98)}</b> after ~2% costs; at today's ~${NJ.mortgage30}% rate the new payment (${fmt$(x.newPmt)}/mo) would leave ${fmt$(x.newCf)}/mo cash flow${x.newCf < 0 ? ' — <span class="bad">negative, so it only makes sense if you put the cash to better use</span>' : ""}.</li>`,
      );
    if (x.roe < 0.05 && x.equity > 100000)
      sig.push(
        `<li><b>${x.s.name}:</b> ${fmtK(x.equity)} of equity is earning only ${pct(x.roe)} a year. Consider a <b>1031 exchange</b> — sell and roll the equity into a bigger or better-yielding property without paying tax now (identify the replacement within 45 days, close within 180).${gq("1031")}</li>`,
      );
    if (!x.stillLiving && x.noi / x.debt < 1)
      sig.push(
        `<li><b>${x.s.name}:</b> income doesn't cover the mortgage (DSCR ${(x.noi / x.debt).toFixed(2)}) — review rents and expenses.</li>`,
      );
    if (x.stillLiving)
      sig.push(
        `<li><b>${x.s.name}:</b> you've lived there ${x.mo} month${x.mo === 1 ? "" : "s"} — owner-occupied loans expect at least 12, so you can move out and rent your unit in about ${12 - x.mo} month${12 - x.mo === 1 ? "" : "s"}.</li>`,
      );
  });
  $("portSignals").innerHTML = sig.length
    ? `<h3 style="margin-top:6px">Opportunities &amp; warnings</h3><ul class="sig">${sig.join("")}</ul>`
    : `<p class="note">No refinance, 1031 or coverage flags right now.</p>`;
  document.querySelectorAll("[data-pb]").forEach(
    (inp) =>
      (inp.onchange = () => {
        SAVED[+inp.dataset.pb].bought = inp.value;
        store.set("saved", SAVED);
        renderPortfolio();
      }),
  );
  document.querySelectorAll("[data-pv]").forEach(
    (inp) =>
      (inp.onchange = () => {
        SAVED[+inp.dataset.pv].curVal = +inp.value || 0;
        store.set("saved", SAVED);
        renderPortfolio();
      }),
  );
}

// ================= SAVED DEALS =================
function renderSaved() {
  $("savedCount").textContent = SAVED.length ? `(${SAVED.length})` : "";
  renderPortfolio();
  if (!SAVED.length) {
    $("savedList").innerHTML =
      `<div class="empty-state">No saved deals yet. Analyze a property and tap <b>Save deal</b>.</div>`;
    return;
  }
  const rows = SAVED.map((s, i) => ({ s, i }))
    .filter((x) => x.s.d.mode !== "own")
    .map((x) => ({ ...x, r: computeDeal(x.s.d) }));
  const homes = SAVED.map((s, i) => ({ s, i })).filter((x) => x.s.d.mode === "own");
  const homesHTML = !homes.length
    ? ""
    : `<h3 style="margin:${rows.length ? "22px" : "0"} 0 8px">Homes to live in</h3><div class="tablewrap"><table class="wide"><thead><tr><th>Home</th><th>Price</th><th>Down</th><th>Payment/mo</th><th>Cash to have saved</th><th>Housing / income</th><th>Fit</th><th>Rent vs. buy</th><th></th></tr></thead><tbody>
  ${homes
    .map(({ s, i }) => {
      const d = s.d,
        o = computeOwn(d),
        A = ownAfford(d, o),
        rv = d.myrent > 0 ? ownVsRent(d, o) : null;
      return `<tr><td><b>${s.name}</b><div class="note">${ownPlace(d).label}</div></td><td>${fmtK(o.price)}</td><td>${d.down}%</td><td><b>${fmt$(o.total)}</b></td><td>${fmtK(o.cash0 + o.total * 3)}</td>
    <td>${A.hasInc ? pct(A.h, 0) : "—"}</td><td class="${A.cls === "v-good" ? "good" : A.cls === "v-bad" ? "bad" : ""}">${A.tag || '<span class="note">add income</span>'}</td>
    <td>${rv ? (rv.breakEven ? "Break-even yr " + rv.breakEven : "Renting cheaper 30 yrs") : "—"}</td>
    <td><div class="btns" style="flex-wrap:nowrap"><button class="btn sm" data-open="${i}">Open</button><button class="btn sm ghost" data-copy="${i}">Copy</button><button class="btn sm ghost" data-del="${i}">✕</button></div></td></tr>`;
    })
    .join("")}
  </tbody></table></div>`;
  $("savedList").innerHTML =
    (!rows.length
      ? ""
      : `<div class="tablewrap"><table class="wide"><thead><tr><th>Owned</th><th>Deal</th><th>Grade</th><th>Strategy</th><th>Price</th><th>Cash in</th><th>Cash flow/mo</th><th>CoC</th><th>Cap</th><th>IRR / ROI</th><th>Profit</th><th></th></tr></thead><tbody>
  ${rows
    .map(({ s, r, i }) => {
      const g = dealGrade({ fed: 24, nj: 6.37, land: 30, pl: "no", ...s.d }, r);
      return `<tr><td>${s.d.mode === "flip" ? "" : `<input type="checkbox" data-own="${i}" ${s.owned ? "checked" : ""} aria-label="I own this property">`}</td><td><b>${s.name}</b><div class="note">${s.d.county}</div></td><td style="font:700 18px 'Barlow Semi Condensed',sans-serif;color:${g.col}">${g.grade}</td>
    <td>${{ rental: "Rental", househack: "House hack", brrrr: "BRRRR", flip: "Flip", str: "STR" }[s.d.mode]}</td>
    <td>${fmtK(s.d.price)}</td>
    <td>${fmtK(s.d.mode === "flip" ? r.cashIn : r.trueCashIn)}</td>
    <td class="${(r.cf ?? 0) >= 0 ? "good" : "bad"}">${s.d.mode === "flip" ? "—" : fmt$(r.cf)}</td>
    <td>${s.d.mode === "flip" ? "—" : pct(r.coc)}</td>
    <td>${s.d.mode === "flip" ? "—" : pct(r.cap, 2)}</td>
    <td>${s.d.mode === "flip" ? pct(r.roi) + " ROI" : isNaN(r.irr) ? "—" : pct(r.irr)}</td>
    <td class="${r.profit >= 0 ? "good" : "bad"}">${fmtK(r.profit)}</td>
    <td><div class="btns" style="flex-wrap:nowrap"><button class="btn sm" data-open="${i}">Open</button><button class="btn sm ghost" data-copy="${i}">Copy</button><button class="btn sm ghost" data-del="${i}">✕</button></div></td></tr>`;
    })
    .join("")}
  </tbody></table></div>`) + homesHTML;
  document.querySelectorAll("[data-open]").forEach(
    (b) =>
      (b.onclick = () => {
        writeDeal(SAVED[+b.dataset.open].d);
        showView("deal");
        renderDeal();
      }),
  );
  document.querySelectorAll("[data-own]").forEach(
    (b) =>
      (b.onchange = () => {
        const s = SAVED[+b.dataset.own];
        s.owned = b.checked;
        if (b.checked && !s.bought) {
          const n = new Date(s.at || Date.now());
          s.bought = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`;
        }
        store.set("saved", SAVED);
        renderSaved();
      }),
  );
  document.querySelectorAll("[data-del]").forEach(
    (b) =>
      (b.onclick = () => {
        SAVED.splice(+b.dataset.del, 1);
        store.set("saved", SAVED);
        renderSaved();
      }),
  );
  document.querySelectorAll("[data-copy]").forEach(
    (b) =>
      (b.onclick = () => {
        const s = SAVED[+b.dataset.copy];
        copyText(s.name + "\n" + summaryFor(s.d));
      }),
  );
}
function copyText(t) {
  try {
    navigator.clipboard.writeText(t).then(
      () => toast("Report copied"),
      () => toast("Copy blocked by browser"),
    );
  } catch (e) {
    toast("Copy blocked by browser");
  }
}

// ================= DATA VIEW =================
const DCOLS = [
  ["price", "Typical value", 5000],
  ["appr", "1-yr growth %", 0.1],
  ["rent", "Typical rent", 25],
  ["inv", "For sale", 10],
  ["tax", "Tax %", 0.05],
  ["vio", "Violent/1k", 0.1],
  ["prop", "Property/1k", 0.5],
  ["inc", "Income", 1000],
  ["fmr2", "FMR 2BR", 25],
  ["fmr3", "FMR 3BR", 25],
  ["sch", "Schools", 1],
  ["job", "Jobs", 1],
  ["amen", "Amenities", 1],
  ["str", "STR factor", 0.1],
  ["flood", "Flood 0-2", 1],
  ["rc", "Rent ctrl 0-2", 1],
];
function renderData() {
  const rows = ALL();
  $("dataTable").innerHTML =
    `<thead><tr><th>Place</th>${DCOLS.map((d) => `<th>${d[1]}</th>`).join("")}<th></th></tr>
  <tr><th style="font-weight:500">Source</th>${DCOLS.map((d) => {
    const s = PROVENANCE[d[0]];
    return `<th style="font-weight:500;white-space:normal;min-width:84px"><span class="pill ${s === "Estimate" ? "w" : ""}" style="font-size:10.5px">${s}</span></th>`;
  }).join("")}<th></th></tr></thead>
  <tbody>${rows.map((c) => `<tr><td>${c.c}${c.town ? ` <span class="note">(${c.county})</span>` : ""}${c.crimeSrc ? ` <span class="pill">${c.crimeSrc} crime</span>` : ""}</td>${DCOLS.map((d) => `<td class="edit"><input type="number" step="${d[2]}" value="${c[d[0]]}" data-c="${c.c}" data-k="${d[0]}"></td>`).join("")}<td>${c.town ? `<button class="btn sm ghost" data-rmtown="${c.c}">✕</button>` : ""}</td></tr>`).join("")}</tbody>`;
  document.querySelectorAll("#dataTable input").forEach(
    (inp) =>
      (inp.onchange = () => {
        const c = findPlace(inp.dataset.c);
        c[inp.dataset.k] = +inp.value;
        persist();
        renderAll(false);
      }),
  );
  document.querySelectorAll("[data-rmtown]").forEach(
    (b) =>
      (b.onclick = () => {
        TOWNS = TOWNS.filter((t) => t.c !== b.dataset.rmtown);
        persist();
        renderAll();
      }),
  );
}
function persist() {
  store.set("data3", DATA);
  store.set("towns", TOWNS);
}
