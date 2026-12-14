// 08-deal-buyer-mode.js: Check a home for buyers: ownership costs, own vs rent, verdicts, results.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ---------- Buyer mode: buying to live in the home ----------
// Buyer's closing costs, line by line (NJ: buyer's attorney, lender's and owner's title policies, lender fees, inspections, prepaids).
// The realty transfer fee and the over-$1M "mansion tax" are paid by the seller (since July 10, 2025), so they are not included.
function closeItems(price, loan, rate, taxMo, insYr) {
  const attorney = 1800,
    title = Math.max(1800, Math.round((price * 0.005) / 50) * 50),
    lender = 2200,
    insp = 1000;
  const prepaid = Math.round(taxMo * 2 + insYr + ((loan * rate) / 100 / 365) * 15);
  return { attorney, title, lender, insp, prepaid, total: attorney + title + lender + insp + prepaid };
}
function computeOwn(d, o = {}) {
  const price = o.price != null ? o.price : d.price,
    rate = o.rate != null ? o.rate : d.rate,
    tm = o.taxMult || 1,
    im = o.insMult || 1;
  const downAmt = (price * d.down) / 100,
    base = price - downAmt,
    loan = base * (1 + (d.uf || 0) / 100);
  const pi = pmt(loan, rate, d.term);
  const miOn = d.loan === "fha" || (d.loan === "conv" && d.down < 20);
  const mi = miOn ? (base * (d.mi || 0)) / 100 / 12 : 0;
  const useA = d.assess > 0 && d.gen > 0 && d.price > 0;
  const tax = ((useA ? (d.assess * (price / d.price) * d.gen) / 100 : (price * d.tax) / 100) / 12) * tm;
  const ins = (d.ins / 12) * im + (d.flood || 0) / 12;
  const hoa = d.hoa || 0,
    total = pi + mi + tax + ins + hoa;
  const ci = d.itemClose ? closeItems(price, loan, rate, tax, ins * 12) : null,
    closeAmt = ci ? ci.total : (price * d.close) / 100;
  return {
    ci,
    price,
    downAmt,
    closeAmt,
    base,
    loan,
    rate,
    pi,
    mi,
    miOn,
    tax,
    ins,
    hoa,
    total,
    cash0: downAmt + closeAmt,
    useA,
  };
}
function ownMaxPrice(d, gross, hs = 0.28, as = 0.36) {
  const ok = (p) => {
    const c = computeOwn(d, { price: p });
    return c.total <= hs * gross && c.total + d.debt <= as * gross;
  };
  let lo = 0,
    hi = Math.max(d.price * 4, 2e6);
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) lo = mid;
    else hi = mid;
  }
  return Math.floor(lo / 5000) * 5000;
}
// rough rent-vs-buy: net cost of owning (cash in, bills, upkeep, minus what you'd net on a sale) vs renting (rent, plus 4% a year the down payment would otherwise earn)
function ownVsRent(d, o) {
  const g = d.appr / 100,
    rg = d.rentg / 100,
    eg = d.expg / 100,
    sc = d.sellc / 100,
    mr = o.rate / 1200,
    termM = d.term * 12;
  let bal = o.loan,
    sumOwn = 0,
    sumRent = 0,
    breakEven = null,
    yCost = 0,
    yInt = 0,
    totInt = 0,
    payoff = null;
  const net = {},
    rows = [];
  for (let m = 1; m <= 360; m++) {
    const yr = Math.floor((m - 1) / 12),
      grow = Math.pow(1 + eg, yr);
    const interest = bal * mr,
      princ = m <= termM ? o.pi - interest : 0;
    if (m <= termM) {
      bal = Math.max(0, bal - princ);
      yInt += interest;
      totInt += interest;
    }
    if (payoff == null && bal <= 0.5) payoff = Math.ceil(m / 12);
    const miNow = o.miOn && !(d.loan === "conv" && bal <= 0.78 * o.price) ? o.mi : 0;
    const mCost =
      (m <= termM ? o.pi : 0) + miNow + (o.tax + o.ins + o.hoa) * grow + ((o.price * 0.01) / 12) * grow;
    sumOwn += mCost;
    yCost += mCost;
    sumRent += d.myrent * Math.pow(1 + rg, yr);
    if (m % 12 === 0) {
      const n = m / 12,
        value = o.price * Math.pow(1 + g, n);
      const netOwn = o.cash0 + sumOwn - (value * (1 - sc) - bal),
        netRent = sumRent + o.cash0 * (Math.pow(1.04, n) - 1);
      net[n] = netRent - netOwn;
      if (breakEven == null && net[n] >= 0) breakEven = n;
      rows.push({
        y: n,
        cost: yCost,
        interest: yInt,
        bal,
        value,
        equity: value - bal,
        netSale: value * (1 - sc) - bal,
        vsRent: net[n],
      });
      yCost = 0;
      yInt = 0;
    }
  }
  return { breakEven, net, rows, totInt, payoff };
}
function ownAfford(d, o) {
  const gross = d.inc / 12,
    hasInc = d.inc > 0;
  const h = hasInc ? o.total / gross : null,
    b = hasInc ? (o.total + d.debt) / gross : null;
  const maxP = hasInc ? ownMaxPrice(d, gross) : null;
  let cls = "v-ok",
    tag = "",
    msg = `Add your household income under <b>Your loan and budget</b> to see whether this price fits.`;
  if (hasInc) {
    const hp = pct(h, 0),
      bp = pct(b, 0);
    if (h <= 0.28 && b <= 0.36) {
      cls = "v-good";
      tag = "Under 28% of income";
      msg = `<b>Under 28% of your income.</b> Housing would take about ${hp} of your income, inside the common 28% guide. A rule of thumb, not a lending decision or advice.`;
    } else if (h <= 0.36 && b <= 0.43) {
      cls = "v-ok";
      tag = h > 0.28 ? "28–36% of income" : "Debts over 36% of income";
      msg = `<b>Over 28% of your income.</b> Housing would take about ${hp} of your income, above the usual 28% guide but within what many lenders accept. A price near ${fmt$(maxP)} would keep housing under 28% of your income. A rule of thumb, not a lending decision or advice.`;
    } else {
      cls = "v-bad";
      tag = h > 0.36 ? "Over 36% of income" : "Debts over 43% of income";
      msg = `<b>Over what most lenders allow.</b> Housing would take about ${hp} of your income and all debts ${bp}. Many lenders look for 43% or less. A price near ${fmt$(maxP)} would keep housing under 28% of your income. A rule of thumb, not a lending decision or advice.`;
    }
  }
  return { gross, hasInc, h, b, maxP, cls, tag, msg };
}

function renderOwnVerdict(d, o, a) {
  const box = $("ownVerdict");
  if (!box) return;
  const icons = {
    "v-good":
      '<path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    "v-ok":
      '<path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    "v-bad":
      '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  };
  const z = ($("d-zip").value || "").trim(),
    rate = +(+d.rate).toFixed(2);
  const pill =
    a.hasInc && a.tag
      ? `<span class="ov-pill ${a.cls}"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">${icons[a.cls] || ""}</svg>${a.tag}</span>`
      : "";
  let gauge = "";
  if (a.hasInc) {
    const sh = a.h,
      pos = Math.max(0, Math.min(100, (sh / 0.6) * 100)),
      lab = Math.max(8, Math.min(92, pos));
    gauge = `<div><div class="ov-gauge" role="img" aria-label="Housing would take ${Math.round(sh * 100)}% of your income. The common guide is up to 28%; many lenders allow up to 36%."><div class="ov-gl" style="left:${lab.toFixed(1)}%">You: ${Math.round(sh * 100)}%</div><div class="ov-gm" style="left:${pos.toFixed(1)}%"></div><div class="ov-gb"><i style="width:46.67%;background:var(--bar)"></i><i style="width:13.33%;background:var(--bar2)"></i><i style="flex:1;background:var(--slate,#9aabb6)"></i></div></div>
      <div class="ov-gz"><span style="width:46.67%">Up to 28%</span><span style="width:13.33%;white-space:nowrap">28–36%</span><span style="flex:1;text-align:right">Over 36%</span></div>
      <div class="ov-gn">Share of your monthly income that goes to housing. The usual guide is up to 28%.</div></div>`;
  }
  const sent = a.hasInc
    ? a.msg.replace(/^<b>[^<]*<\/b>\s*/, "")
    : "Add your household income above to see whether this home fits.";
  const rows = [
    ["Mortgage (principal + interest)", o.pi, "var(--v1)"],
    ["Property tax", o.tax, "var(--v2)"],
    [d.flood > 0 ? "Insurance (includes flood)" : "Insurance", o.ins, "var(--v3)"],
  ];
  if (o.miOn) rows.push(["Mortgage insurance", o.mi, "var(--v4)"]);
  if (o.hoa > 0) rows.push(["HOA", o.hoa, "var(--v5)"]);
  const sum = rows.reduce((t, r) => t + r[1], 0) || 1;
  const bar = rows
    .map((r) => `<i style="width:${((r[1] / sum) * 100).toFixed(2)}%;background:${r[2]}"></i>`)
    .join("");
  const leg = rows
    .map(
      (r) =>
        `<div class="ov-row"><u style="background:${r[2]}"></u><span>${r[0]}</span><b>${fmt$(r[1])}</b></div>`,
    )
    .join("");
  box.innerHTML = `<div><div class="ov-eyebrow">YOUR RESULT FOR THIS HOME</div>${pill}
    <div class="ov-pay"><b>${fmt$(o.total)}</b><span>a month</span></div>
    <div class="ov-sub">${fmt$(o.price)} with ${d.down}% down at ${rate}%${z ? ` · ZIP ${z}` : ""}</div></div>
    ${gauge}
    <div class="ov-sent">${sent}</div>
    ${
      a.hasInc
        ? (() => {
            const lm = ownMaxPrice(d, a.gross, 1, 0.43);
            return `<div class="ov-lender"><b>Lender view:</b> many lenders approve total debts up to about 43% of income, which here means a price up to about <b>${fmt$(lm)}</b>. Some loans (FHA especially) go higher with strong credit or savings. "Comfortable" uses the stricter 28% / 36% guide.</div>`;
          })()
        : ""
    }
    <div><div class="ov-eyebrow">WHERE THE ${fmt$(o.total)} GOES EACH MONTH</div><div class="ov-bar">${bar}</div>${leg}</div>
    <div class="ov-cash"><div class="ov-eyebrow">CASH NEEDED UP FRONT</div><div class="n">${fmt$(o.downAmt + o.closeAmt)}</div><div class="d">${fmt$(o.downAmt)} down payment (${d.down}%) plus about ${fmt$(o.closeAmt)} in closing costs.${(() => {
      const sv = AUD === "buyer" && $("b-cash") ? +$("b-cash").value || 0 : 0,
        need = o.downAmt + o.closeAmt;
      return sv > 0
        ? sv >= need
          ? ` <b>You have ${fmt$(sv)} saved, enough with ${fmt$(sv - need)} to spare.</b>`
          : ` <b>You have ${fmt$(sv)} saved, about ${fmt$(need - sv)} short.</b>`
        : "";
    })()}</div></div>
    <div class="ov-note">Estimates from public data, not listings or advice. A lender decides what you actually qualify for.</div>`;
}
function renderOwn(d) {
  const o = computeOwn(d),
    av = ownAfford(d, o),
    { gross, hasInc, h, b, maxP, cls, tag, msg } = av;
  try {
    renderOwnVerdict(d, o, av);
  } catch (e) {
    console.warn(e);
  }
  $("dealVerdict").innerHTML = `<div class="verdict ${cls}">${msg}</div>`;
  const sub = (x) => pct(x / o.total, 0) + " of payment";
  $("dealSummary").innerHTML =
    `<p style="margin:0 0 12px;font-size:15px">At <b>${fmt$(o.price)}</b> with <b>${d.down}% down</b> (${fmt$(o.downAmt)}), your payment would be about <b>${fmt$(o.total)}</b> a month. The loan is ${fmtK(o.loan)} at ${o.rate}% for ${d.term} years.</p>`;
  $("dealOut").innerHTML =
    S("Monthly payment", fmt$(o.total), "", "everything included") +
    S("Mortgage (principal + interest)", fmt$(o.pi), "", sub(o.pi)) +
    S(
      "Property tax",
      fmt$(o.tax),
      "",
      o.useA ? "from assessed value" : `${d.tax}% of price · ${sub(o.tax)}`,
    ) +
    S("Insurance", fmt$(o.ins), "", d.flood > 0 ? "includes flood insurance" : sub(o.ins)) +
    S(
      "PMI / MIP",
      o.miOn ? fmt$(o.mi) : "None",
      "",
      o.miOn
        ? d.loan === "fha"
          ? "FHA mortgage insurance"
          : "ends once you owe under about 78%"
        : d.loan === "va"
          ? "VA loan"
          : "20%+ down",
    ) +
    (o.hoa > 0 ? S("HOA", fmt$(o.hoa)) : "") +
    S("Down payment", fmt$(o.downAmt), "", d.down + "% of price") +
    S("Closing costs", fmt$(o.closeAmt), "", d.close + "% of price");
  {
    const pt = $("dealPillTxt");
    if (pt)
      pt.innerHTML = `${fmt$(o.total)}/mo payment<small>${tag ? tag + " · " : ""}updates as you type</small>`;
  }

  // afford section
  const meter = (label, v, guide, limitTxt, note) => {
    const w = Math.min(100, (v / 0.6) * 100),
      gx = (guide / 0.6) * 100,
      col = v <= guide ? "var(--good)" : v <= limitTxt ? "var(--warn)" : "var(--bad)";
    return `<div><div style="font-size:13px;color:var(--muted);font-weight:600">${label}</div><div style="font-size:26px;font-weight:700;margin:2px 0 6px">${pct(v, 0)}</div>
      <div style="position:relative;height:10px;border-radius:5px;background:var(--line)"><div style="position:absolute;left:0;top:0;height:10px;width:${w}%;border-radius:5px;background:${col}"></div><div style="position:absolute;left:${gx}%;top:-4px;width:2px;height:18px;background:var(--ink)"></div></div>
      <div class="note" style="margin-top:6px">${note}</div></div>`;
  };
  let aff;
  if (hasInc)
    aff = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px">
      ${meter("Housing cost vs. income", h, 0.28, 0.36, "A common guide is 28% (the line).")}
      ${meter("All debts vs. income", b, 0.36, 0.43, "Many lenders look for 43% or less.")}</div>
      <p class="note" style="margin-top:12px">A price near <b>${fmt$(maxP)}</b> would keep housing near 28% of your income and all debts near 36%, with your current down payment, rate and costs.</p>`;
  else
    aff = `<p class="note">Enter your income to compare the payment with it. A common guide is to keep housing near 28% of gross income.</p>`;

  // cash up front
  const cushion = o.total * 3;
  const cash = `<h3 style="margin-top:18px">Cash you need up front</h3><div class="out">
      ${S("Down payment", fmt$(o.downAmt))}${S("Closing costs", fmt$(o.closeAmt))}${S("Cushion: 3 months of payments", fmt$(cushion))}${S("Total to have saved", fmt$(o.cash0 + cushion), "", "closing costs are an estimate")}</div>
      <p class="note" style="margin-top:6px">Also plan for repairs and upkeep: about 1% of the price a year is a common rule, roughly ${fmt$((o.price * 0.01) / 12)} a month. It is not in the payment above.</p>`;

  // scenarios
  const dt = computeOwn(d, { taxMult: 1.1 }).total - o.total,
    di = computeOwn(d, { insMult: 1.25 }).total - o.total,
    dr = computeOwn(d, { rate: d.rate + 1 }).total - o.total;
  const sc = `<h3 style="margin-top:18px">What if costs go up?</h3><div class="out">
      ${S("Property tax rises 10%", "+" + fmt$(dt) + "/mo", "bad")}${S("Insurance rises 25%", "+" + fmt$(di) + "/mo", "bad")}${S("Rate 1 point higher at closing", "+" + fmt$(dr) + "/mo", "bad")}</div>
      <p class="note" style="margin-top:6px">Rates can move before you lock. Taxes and insurance can change after you buy, and some NJ towns rise much more than 10% after a revaluation.</p>`;

  // rent vs buy
  let rvb = "";
  if (d.myrent > 0) {
    const rv = ownVsRent(d, o),
      stay = Math.max(1, Math.min(30, Math.round(d.hold) || 10)),
      nStay = rv.net[stay],
      diff = o.total - d.myrent;
    rvb = `<h3 style="margin-top:18px">Rent or buy?</h3><div class="out">
      ${S("Buying vs. your rent each month", (diff >= 0 ? "+" : "−") + fmt$(Math.abs(diff)), diff > 0 ? "bad" : "good", diff >= 0 ? "more than you pay now" : "less than you pay now")}
      ${S("Break-even point", rv.breakEven ? "About year " + rv.breakEven : "Not in 30 years", rv.breakEven && rv.breakEven <= 7 ? "good" : "", "when buying starts to beat renting")}
      ${S(`If you stay ${stay} year${stay === 1 ? "" : "s"}`, nStay >= 0 ? "Buying ahead" : "Renting ahead", nStay >= 0 ? "good" : "bad", fmt$(Math.abs(nStay)) + " difference")}</div>
      <p class="note" style="margin-top:6px">A rough comparison. It counts price growth (${d.appr}%/yr), rent increases (${d.rentg}%/yr), upkeep at 1% of price, selling costs (${d.sellc}%) and 4% a year the down payment would otherwise earn. Change growth rates under <b>Over the years</b>. Staying a short time usually favors renting.</p>`;
  }

  // town
  const c = refPlace(),
    z = ($("d-zip").value || "").trim();
  let town = "";
  if (c) {
    const bits = [];
    bits.push(S("Property tax rate", d.tax + "%", "", "of the price"));
    if (c.isZip && c.taxChg != null && c.taxChg >= -10)
      bits.push(
        S(
          "Tax rate change, 2024 to 2025",
          (c.taxChg > 0 ? "+" : "") + c.taxChg + "%",
          c.taxChg > 5 ? "bad" : "",
          "typical NJ town +2.8%",
        ),
      );
    if (c.yoy != null)
      bits.push(
        S("Home prices, last 12 months", (c.yoy > 0 ? "+" : "") + c.yoy + "%", c.yoy >= 0 ? "good" : "bad"),
      );
    bits.push(
      S(
        "Flood zone",
        d.fz === "yes" ? "High-risk" : "Not marked high-risk",
        d.fz === "yes" ? "bad" : "",
        "set in costs of owning it",
      ),
    );
    town = `<h3 style="margin-top:18px">About ${c.isZip ? c.area + " (" + c.zip + ")" : d.county + " County"}</h3><div class="out">${bits.join("")}</div>
      <p class="note" style="margin-top:8px"><a href="https://msc.fema.gov/portal/home" target="_blank" rel="noopener noreferrer">FEMA flood map ↗</a> · <a href="https://rc.doe.state.nj.us/" target="_blank" rel="noopener noreferrer">NJ school reports ↗</a> · <a href="https://cde.ucr.cjis.gov/" target="_blank" rel="noopener noreferrer">Crime data ↗</a></p>${listingLinks(z)}`;
  }
  const first = `<div style="margin-top:18px;background:var(--accent2);border-radius:10px;padding:12px 14px;font-size:14px"><b>First home?</b> New Jersey's housing agency offers down payment help of up to $22,000 to some first-time buyers, usually paired with its mortgage. Income, price and location limits apply. <a href="https://www.njhousing.gov/roadhome/" target="_blank" rel="noopener noreferrer">See NJHMFA programs ↗</a></div>`;
  $("ownOut").innerHTML =
    aff +
    cash +
    sc +
    rvb +
    town +
    first +
    `<p class="note" style="margin-top:12px">Estimates only, based on typical NJ costs and what you enter. A lender can tell you what you actually qualify for. Check the Loan Estimate before you commit.</p>`;
  const rn = $("rcNote");
  if (rn) rn.innerHTML = "";
}

function renderPriceCheck() {
  const el = $("priceCheck");
  if (!el) return;
  const z = $("d-zip").value.trim(),
    price = +$("d-price").value,
    c = z.length === 5 && ZIPP.find((x) => x.zip === z),
    sd = c && soldFor(z);
  if (!sd || !(price > 0)) {
    el.innerHTML = "";
    return;
  }
  const sh = soldShare(sd, price);
  el.innerHTML = `<b>Where this price falls:</b> in ${c.taxDistrict}, ${soldShareTxt(sh)} of homes sold in the last 12 months went for less than ${fmt$(price)}. The middle half sold for ${soldRange(sd)}, the median was ${fmtK(sd.p[2])} (${sd.n} sales${sd.few ? "; few sales, so treat this as rough" : ""}). These are town-wide sales of homes and condos of every size and condition, so compare with similar homes, not this alone.`;
}
function renderDeal() {
  try {
    syncLoanDefaults();
  } catch (e) {
    console.warn(e);
  }
  try {
    renderDeal0();
  } finally {
    try {
      syncDealEmpty();
    } catch (e) {}
  }
}
function renderDeal0() {
  try {
    renderPriceCheck();
  } catch (e) {
    console.warn(e);
  }
  const d = readDeal(),
    r = computeDeal(d);
  {
    const zf = $("dealFind");
    if (zf) zf.innerHTML = listingLinks(($("d-zip").value || "").trim());
  }
  ["showAll", "compLinks"].forEach((id) => {
    const el = $(id);
    if (el) el.style.display = d.mode === "own" ? "none" : "";
  });
  if (d.mode === "own") {
    renderOwn(d);
    renderTaxCheck(d, r);
    renderCompCalc();
    return;
  }
  let html = "",
    cls = "v-ok",
    msg = "";
  if (d.mode === "flip") {
    html =
      S("Net profit", fmt$(r.profit), r.profit >= 0 ? "good" : "bad") +
      S("ROI on cash", pct(r.roi), r.roi >= 0.15 ? "good" : r.roi < 0 ? "bad" : "") +
      S("Annualized ROI", pct(r.annROI)) +
      S("Cash needed", fmt$(r.cashIn)) +
      S("All-in cost", fmt$(r.allIn)) +
      S("Holding costs", fmt$(r.hold), "", fmt$(r.monthlyHold) + "/mo") +
      S("Selling costs", fmt$(r.sale), "", "commission + NJ transfer fees") +
      S("70% rule max price", fmt$(r.rule70), d.price <= r.rule70 ? "good" : "bad");
    if (r.profit >= Math.max(30000, d.arv * 0.1) && d.price <= r.rule70) {
      cls = "v-good";
      msg = "Strong flip — healthy profit margin and the price is within the 70% rule.";
    } else if (r.profit > 0) {
      msg = `Thin margin. A ${fmt$(Math.max(0, d.rehab * 0.2))} rehab overrun or a softer sale would ${r.profit < d.rehab * 0.2 ? "wipe out" : "cut into"} the profit. Aim for at least 10% of ARV.`;
    } else {
      cls = "v-bad";
      msg = `Loses money. You'd need to buy at about ${fmt$(r.rule70)} (70% rule) or raise the ARV.`;
    }
  } else if (d.mode === "househack") {
    const u = Math.max(1, d.units),
      ss = r.selfSuff;
    html =
      S(
        "Your cost to live there",
        fmt$(r.hhCost) + "/mo",
        r.hhCost <= d.myrent ? "good" : "bad",
        `after the other ${u - 1} unit${u - 1 === 1 ? "" : "s"} pay rent`,
      ) +
      S(
        "Savings vs. what you pay now",
        fmt$(r.hhSave) + "/mo",
        r.hhSave >= 0 ? "good" : "bad",
        `you pay ${fmt$(d.myrent)} now`,
      ) +
      S(
        "Cash needed",
        fmt$(r.cashIn),
        "",
        `${d.down}% down + ${d.close}% closing${r.fixUp > 0 ? ` + ${fmtK(r.fixUp)} repairs` : ""}`,
      ) +
      S(
        "Mortgage + insurance / mo",
        fmt$(r.debt),
        "",
        `${fmtK(r.loan)} loan${d.uf ? ` incl. ${d.uf}% fee` : ""} · MI ${fmt$(r.mi || 0)}/mo`,
      ) +
      S(
        "FHA self-sufficiency test",
        ss ? (ss.pass ? "Pass" : "Fail") : "n/a",
        ss ? (ss.pass ? "good" : "bad") : "",
        ss
          ? `75% of rents ${fmt$(ss.have)} vs payment ${fmt$(ss.need)}`
          : d.loan !== "fha"
            ? "FHA loans only"
            : "only 3–4 unit buildings",
      ) +
      S("Cash flow after you move out", fmt$(r.cf), r.cf >= 0 ? "good" : "bad", "all units rented") +
      S("Cash-on-cash after move-out", pct(r.coc), r.coc >= 0.08 ? "good" : r.coc < 0 ? "bad" : "") +
      S("DSCR after move-out", r.dscr.toFixed(2), r.dscr >= 1.25 ? "good" : r.dscr < 1 ? "bad" : "") +
      S(
        `IRR (${r.H}-yr hold)`,
        isNaN(r.irr) ? "—" : pct(r.irr),
        r.irr >= 0.12 ? "good" : r.irr < 0.05 ? "bad" : "",
        "year 1 counts the rent you save",
      ) +
      S(
        `Total profit at year ${r.H}`,
        fmtK(r.profit),
        r.profit >= 0 ? "good" : "bad",
        "after selling costs",
      ) +
      S("Cap rate", pct(r.cap, 2)) +
      S("Gross rent, all units / mo", fmt$(r.gross));
    const tx = r.y1.tax;
    html +=
      S("Depreciation / yr", fmt$((r.dep * (u - 1)) / u), "", "rented units only while you live there") +
      S(
        "After-tax IRR",
        isNaN(r.irrAT) ? "—" : pct(r.irrAT),
        r.irrAT >= 0.09 ? "good" : "",
        fmtK(r.profitAT) + " after-tax profit",
      );
    if (u < 2) {
      cls = "v-bad";
      msg = "House hacking needs 2–4 units (or renting out rooms of a single-family home). Set Units to 2–4.";
    } else if (u > 4) {
      cls = "v-bad";
      msg =
        "Owner-occupied FHA, VA and low-down-payment conventional loans only cover 1–4 units. A 5+ unit building needs a commercial loan.";
    } else if (r.hhCost <= 0) {
      cls = "v-good";
      msg = `You'd live for free — the other units cover everything and leave ${fmt$(-r.hhCost)}/mo. After you move out it cash flows ${fmt$(r.cf)}/mo.`;
    } else if (r.hhSave >= 0) {
      cls = r.cf >= 0 ? "v-good" : "v-ok";
      msg = `You'd pay ${fmt$(r.hhCost)}/mo to live there, ${fmt$(r.hhSave)} less than now, while building equity. After you move out: ${fmt$(r.cf)}/mo cash flow.`;
    } else {
      cls = r.cf >= 0 ? "v-ok" : "v-bad";
      msg = `Living there costs ${fmt$(-r.hhSave)}/mo more than you pay now. ${r.cf >= 0 ? `It does cash flow ${fmt$(r.cf)}/mo once you move out.` : "It also loses money once you move out — negotiate the price or look for higher rents."}`;
    }
    if (ss && !ss.pass)
      msg += ` <b>Fails FHA's self-sufficiency test</b> — FHA won't lend on this 3–4 unit at this price; try a conventional 5%-down loan or a lower price (see Max offer).`;
    if (u >= 2 && u <= 3)
      msg += ` Note: NJ's Anti-Eviction Act generally doesn't cover owner-occupied buildings with two or fewer rental units, so tenant protections change once you move out.`;
  } else {
    html =
      S("Monthly cash flow", fmt$(r.cf), r.cf >= 0 ? "good" : "bad") +
      S("Cash-on-cash", pct(r.coc), r.coc >= 0.08 ? "good" : r.coc < 0 ? "bad" : "") +
      S("Cap rate", pct(r.cap, 2)) +
      S("DSCR", r.dscr.toFixed(2), r.dscr >= 1.25 ? "good" : r.dscr < 1 ? "bad" : "") +
      S(
        `IRR (${r.H}-yr hold)`,
        isNaN(r.irr) ? (r.trueCashIn <= 0 ? "∞" : "—") : pct(r.irr),
        r.irr >= 0.12 ? "good" : r.irr < 0.05 ? "bad" : "",
      ) +
      S(
        `Total profit at year ${r.H}`,
        fmtK(r.profit),
        r.profit >= 0 ? "good" : "bad",
        "after selling costs",
      ) +
      S(
        d.mode === "brrrr" ? "Cash left in deal" : "Cash needed",
        fmt$(r.trueCashIn),
        d.mode === "brrrr" && r.trueCashIn <= 0 ? "good" : "",
      ) +
      S("NOI / mo", fmt$(r.noi)) +
      S("Mortgage / mo", fmt$(r.debt), "", `${r.rate}% · ${r.term}-yr · ${fmtK(r.loan)} loan`) +
      S("Gross revenue / mo", fmt$(r.gross)) +
      (d.mode === "str"
        ? S("Nights booked / yr", Math.round(r.nights), "", Math.round(r.stays) + " stays")
        : S("Rent-to-price", pct(r.rentToPrice, 2), "", "1% rule target")) +
      S("Break-even occupancy", pct(clamp(r.breakEven, 0, 9), 0), r.breakEven > 0.95 ? "bad" : "");
    if (d.mode === "brrrr") {
      html +=
        S("Refi cash-out", fmt$(r.cashOut), "", `${fmtK(r.refiLoan)} new loan`) +
        S("Rehab-phase cash", fmt$(r.cashInitial));
    }
    const tx = r.y1.tax;
    html +=
      S("After-tax cash flow (yr 1)", fmt$(r.y1.atcf / 12) + "/mo", r.y1.atcf >= 0 ? "good" : "bad") +
      S("Depreciation / yr", fmt$(r.dep), "", "27.5-yr schedule") +
      S(
        "Year-1 income tax",
        tx < 0 ? fmt$(-tx) + " saved" : tx > 0 ? fmt$(tx) + " owed" : "$0",
        tx <= 0 ? "good" : "",
        r.y1.taxable < 0 && d.pl !== "yes" ? "loss suspended to sale" : "taxable " + fmt$(r.y1.taxable),
      ) +
      S(
        `After-tax IRR`,
        isNaN(r.irrAT) ? "—" : pct(r.irrAT),
        r.irrAT >= 0.09 ? "good" : "",
        fmtK(r.profitAT) + " after-tax profit",
      );
    if (r.cf >= 0 && r.coc >= 0.08 && r.dscr >= 1.25) {
      cls = "v-good";
      msg =
        "Above common benchmarks — positive cash flow, 8%+ cash-on-cash return and a 1.25+ DSCR. Benchmarks are rules of thumb, not a prediction or advice.";
    } else if (r.cf >= 0) {
      msg =
        "Near benchmarks — cash-flow positive but returns are thin. The max offer below shows a price that meets them.";
    } else if (r.irr >= 0.1) {
      msg = `Depends on appreciation — loses ${fmt$(-r.cf)}/mo now but projects a ${pct(r.irr)} IRR, which assumes values keep rising and you can carry the loss.`;
    } else {
      cls = "v-bad";
      msg = "Below benchmarks at this price. See the max offer below for a price that meets them.";
    }
    if (d.mode === "brrrr" && r.trueCashIn <= 0)
      msg += " You pull all your cash back out at refinance — an infinite cash-on-cash return.";
  }
  const g = dealGrade(d, r);
  $("dealOut").innerHTML = html;
  renderSummary(d, r, g);
  {
    const pt = $("dealPillTxt");
    if (pt) {
      const head =
        d.mode === "flip"
          ? `Profit ${fmt$(r.profit)}`
          : d.mode === "househack"
            ? `${r.hhSave >= 0 ? "Saves" : "Costs"} ${fmt$(Math.abs(r.hhSave))}/mo vs renting`
            : `${fmt$(r.cf)}/mo cash flow`;
      pt.innerHTML = `${head}<small>Grade ${g.grade} · updates as you type</small>`;
    }
  }
  $("dealVerdict").innerHTML = `<div class="verdict ${cls}">${msg}</div>`;
  // rent sanity check vs county market & HUD
  const c = refPlace();
  if (c && (d.mode === "rental" || d.mode === "brrrr" || d.mode === "househack")) {
    const fmr = d.beds >= 3 ? c.fmr3 : d.beds <= 1 ? Math.round(c.fmr2 * 0.85) : c.fmr2;
    const mkt = Math.round(c.rent * (d.beds >= 3 ? 1.2 : d.beds <= 1 ? 0.87 : 1.05));
    const diff = d.rent / mkt - 1;
    $("rentCheck").innerHTML =
      `${c.isZip ? c.area + " " + c.zip : d.county} reference for a ${d.beds}-bed unit: market ≈ ${fmt$(mkt)} (Zillow) · HUD ${c.isZip && c.safmr ? "Small Area " : ""}FMR ${fmt$(fmr)}${c.isZip ? (c.rentSrc === "zillow" ? " (market rent = Zillow observed rent, Oct 2026)" : " (ZIP market rent estimated; no Zillow rent index here)") : ""}. Your rent is ${diff >= 0 ? "+" : ""}${pct(diff, 0)} vs market${diff > 0.15 ? ' — <b class="bad">verify with local rental comps</b>' : ""}.`;
  }
  // rent control + cost notes
  const ri = d.rcInfo;
  $("rcNote").innerHTML =
    d.mode === "str"
      ? ""
      : ri
        ? ri.legacy
          ? `${ri.town}: rent control ${ri.rule}.`
          : `<b>${ri.town} has rent control</b> — ${ri.rule}${ri.min ? `; applies to buildings with ${ri.min}+ units` : "; coverage varies (often 3+ units, with owner-occupied exemptions)"}. ${r.rcOn ? `Rent growth is capped at ${Math.min(d.rentg, d.rccap)}%/yr in the projection.` : "Not applied to this deal — set Rent control to Yes if it covers this building."} Many towns let rent reset to market when a tenant leaves; newly built buildings are exempt for up to 30 years. <a href="https://rentcheckme.com/new-jersey-rent-control" target="_blank" rel="noopener">Town list ↗</a>`
        : r.rcOn
          ? `Rent growth capped at ${Math.min(d.rentg, d.rccap)}%/yr for rent control.`
          : c && c.isZip
            ? `${c.taxDistrict} is not on the list of NJ towns with rent control.`
            : "Enter a ZIP to check the town for rent control.";
  const fee = feeAuto(),
    cz = c || {};
  $("costNote").innerHTML =
    `Town rental fees estimate ${fmt$(fee)}/yr: registration ≈$100 per rented unit, certificate of occupancy inspection at each turnover ≈$40/unit/yr${$("d-pre78").value === "yes" ? ", lead-safe inspection every 3 years or at turnover ≈$85/unit/yr" : ""}. Towns range from $30 to $200+ a unit — check yours.` +
    (d.fz === "yes"
      ? ` Flood: the NJ average NFIP policy is about $1,011/yr; high-risk homes often pay more — get a quote at <a href="https://www.floodsmart.gov/" target="_blank" rel="noopener">FloodSmart ↗</a>.`
      : cz.flood >= 2
        ? ` ${cz.county || cz.c} County has notable flood exposure — check the FEMA map (link below).`
        : "") +
    (r.taxSrc === "assessment"
      ? ` Property tax uses the assessed value × ${d.gen}% general rate = ${fmt$((d.assess * d.gen) / 100)}/yr.`
      : "");
  renderMaxOffer(d, r);
  if (d.mode !== "flip") {
    renderProjection(r);
    renderStress(d);
    renderSens(d);
  }
  renderTaxCheck(d, r);
  renderCompCalc();
}

function dealGrade(d, r) {
  let pts = 0;
  const why = [];
  if (d.mode === "flip") {
    const margin = r.profit / d.arv;
    pts = margin >= 0.15 ? 4 : margin >= 0.1 ? 3 : margin >= 0.05 ? 2 : margin > 0 ? 1 : 0;
    if (d.price <= r.rule70) pts = Math.min(4, pts + 1);
    else pts = Math.min(pts, 3);
    why.push(
      `${pct(margin, 0)} profit margin on ARV`,
      d.price <= r.rule70 ? "within 70% rule" : "over 70% rule",
    );
  } else if (d.mode === "househack") {
    const save = d.myrent > 0 ? r.hhSave / d.myrent : r.hhCost <= 0 ? 1 : 0,
      coc = isFinite(r.coc) ? r.coc : 1;
    pts += save >= 0.5 ? 1 : save >= 0.2 ? 0.75 : save >= 0 ? 0.5 : 0;
    pts += r.cf >= 0 ? 1 : r.cf >= -200 ? 0.5 : 0;
    pts += coc >= 0.08 ? 1 : coc >= 0.04 ? 0.5 : 0;
    pts += r.irrAT >= 0.1 ? 1 : r.irrAT >= 0.06 ? 0.5 : 0;
    if (r.selfSuff && !r.selfSuff.pass) pts = Math.min(pts, 2);
    if (d.units < 2 || d.units > 4) pts = Math.min(pts, 1);
    why.push(
      `${fmt$(r.hhCost)}/mo to live there (${r.hhSave >= 0 ? fmt$(r.hhSave) + " saved" : fmt$(-r.hhSave) + " more"})`,
      `${fmt$(r.cf)}/mo after move-out`,
      `${pct(coc, 1)} CoC after move-out`,
      `${isNaN(r.irrAT) ? "—" : pct(r.irrAT)} after-tax IRR`,
    );
    if (r.selfSuff && !r.selfSuff.pass) why.push("fails FHA self-sufficiency");
  } else {
    const coc = isFinite(r.coc) ? r.coc : 1;
    pts += r.cf >= 0 ? 1 : 0;
    pts += coc >= 0.08 ? 1 : coc >= 0.04 ? 0.5 : 0;
    pts += r.dscr >= 1.25 ? 1 : r.dscr >= 1.0 ? 0.5 : 0;
    pts += r.irrAT >= 0.1 || (!isFinite(r.irrAT) && r.trueCashIn <= 0) ? 1 : r.irrAT >= 0.06 ? 0.5 : 0;
    why.push(
      r.cf >= 0 ? "positive cash flow" : "negative cash flow",
      `${pct(coc, 1)} cash-on-cash`,
      `DSCR ${r.dscr.toFixed(2)}`,
      `${isNaN(r.irrAT) ? "∞" : pct(r.irrAT)} after-tax IRR`,
    );
  }
  const grade = pts >= 3.75 ? "A" : pts >= 3 ? "B" : pts >= 2 ? "C" : pts >= 1 ? "D" : "F";
  const col = { A: "var(--good)", B: "var(--good)", C: "var(--warn)", D: "var(--bad)", F: "var(--bad)" }[
    grade
  ];
  return { grade, col, why: why.join(" · ") };
}

function renderMaxOffer(d, r) {
  if (d.mode === "flip") {
    $("maxHint").textContent =
      "Highest price that still leaves your target profit. The 70% rule is the classic quick check.";
    const target = Math.max(30000, d.arv * 0.1);
    const solve = (fn) => {
      let lo = 0,
        hi = d.arv * 1.2;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (fn(mid)) lo = mid;
        else hi = mid;
      }
      return lo;
    };
    const p10 = solve((p) => computeDeal({ ...d, price: p }).profit >= target);
    const p0 = solve((p) => computeDeal({ ...d, price: p }).profit >= 0);
    $("maxOut").innerHTML =
      S("70% rule", fmt$(r.rule70)) +
      S(`For ${fmtK(target)} profit`, fmt$(p10)) +
      S("Break-even price", fmt$(p0)) +
      S(
        "Your price vs max",
        fmt$(d.price - p10),
        d.price <= p10 ? "good" : "bad",
        d.price <= p10 ? "room to spare" : "over target",
      );
    return;
  }
  $("maxHint").textContent =
    "Highest price you could pay and still hit your target, holding rent, rate and other inputs fixed.";
  const tgt = d.target / 100;
  const solve = (fn) => {
    let lo = 1000,
      hi = Math.max(d.price * 4, 3e6);
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (fn(mid)) lo = mid;
      else hi = mid;
    }
    return lo;
  };
  const priceKey = d.mode === "brrrr" ? "price" : "price";
  const pT = solve((p) => {
    const x = computeDeal({ ...d, [priceKey]: p });
    return x.coc >= tgt;
  });
  const p0 = solve((p) => computeDeal({ ...d, [priceKey]: p }).cf >= 0);
  const pD = solve((p) => computeDeal({ ...d, [priceKey]: p }).dscr >= 1.25);
  const hh =
    d.mode === "househack"
      ? (() => {
          const pM = solve((p) => computeDeal({ ...d, price: p }).hhCost <= d.myrent);
          const pS =
            d.loan === "fha" && d.units >= 3
              ? solve((p) => computeDeal({ ...d, price: p }).selfSuff.pass)
              : null;
          return (
            S("Live for no more than you pay now", fmt$(pM), d.price <= pM ? "good" : "bad") +
            (pS ? S("Pass FHA self-sufficiency", fmt$(pS), d.price <= pS ? "good" : "bad") : "")
          );
        })()
      : "";
  $("maxOut").innerHTML =
    hh +
    S(
      `For ${d.target}% cash-on-cash${d.mode === "househack" ? " (after move-out)" : ""}`,
      fmt$(pT),
      d.price <= pT ? "good" : "bad",
    ) +
    S("For $0 cash flow", fmt$(p0), d.price <= p0 ? "good" : "bad") +
    S("For 1.25 DSCR (lenders)", fmt$(pD), d.price <= pD ? "good" : "bad") +
    S("Your price", fmt$(d.price), "", d.price <= pT ? "meets target" : `${fmt$(d.price - pT)} over target`);
}

var PROJ_YEAR = null,
  PROJ_ALL = false,
  PROJ_R = null;
function renderProjection(r) {
  PROJ_R = r;
  const ys = r.years,
    H = r.H;
  if (PROJ_YEAR == null || PROJ_YEAR > H) PROJ_YEAR = H;
  const hh = r.mode === "househack";
  // ---- the year picker and the four totals
  const yv = ys[PROJ_YEAR - 1],
    cfTot = yv.cum,
    gain = yv.val - r.value0;
  const cashIn = r.trueCashIn > 0 ? r.trueCashIn : 0;
  const multiple = cashIn > 0 ? (cashIn + yv.profit) / cashIn : null;
  $("projSum").innerHTML = `
    <label class="projpick"><span>See the totals after <b>year <span id="projYlab">${PROJ_YEAR}</span></b> of ${H}</span>
      <input type="range" id="projY" min="1" max="${H}" step="1" value="${PROJ_YEAR}" aria-label="Year to show"></label>
    <div class="projtiles">
      <div class="pt"><span class="pl"><i style="background:var(--bar)"></i>${hh ? "Cash flow + rent saved" : "Cash flow collected"}</span><b class="${cfTot >= 0 ? "" : "bad"}">${fmt$(cfTot)}</b><span class="ps">${fmt$(yv.cf / 12)}/mo in year ${PROJ_YEAR}</span></div>
      <div class="pt"><span class="pl"><i style="background:var(--bar2)"></i>Loan paid off</span><b>${fmt$(yv.cumPrinc)}</b><span class="ps">${yv.bal < 1 ? "Loan fully paid off" : `${Math.round(yv.paidPct * 100)}% of the loan · ${fmt$(yv.bal)} left`}</span></div>
      <div class="pt"><span class="pl"><i style="background:var(--bar3)"></i>Value growth</span><b class="${gain >= 0 ? "" : "bad"}">${fmt$(gain)}</b><span class="ps">worth about ${fmtK(yv.val)}</span></div>
      <div class="pt big"><span class="pl">Total profit if you sold</span><b class="${yv.profit >= 0 ? "good" : "bad"}">${fmt$(yv.profit)}</b><span class="ps">${cashIn > 0 ? `Your ${fmtK(cashIn)} grows to about ${fmtK(cashIn + yv.profit)}${multiple ? ` (${multiple.toFixed(1)}×)` : ""}` : "after selling costs"} · before income tax</span></div>
    </div>
    <p class="note" style="margin:8px 0 0">By year ${PROJ_YEAR} you'd have paid ${fmt$(yv.cumPrinc + yv.cumInt)} in loan payments: <b>${fmt$(yv.cumPrinc)}</b> went to paying down the loan and ${fmt$(yv.cumInt)} to interest${r.mi ? " and mortgage insurance" : ""}.${yv.bal < 1 ? " The loan is fully paid off." : ""}</p>`;
  const sl = $("projY");
  sl.oninput = () => {
    PROJ_YEAR = +sl.value;
    renderProjection(PROJ_R);
    const n = $("projY");
    if (n) n.focus();
  };

  // ---- chart 1: what you make each year (stacked bars)
  const narrow = window.innerWidth < 600;
  const W = narrow ? 360 : 640,
    Hh = narrow ? 200 : 230,
    P = { l: narrow ? 46 : 56, r: 8, t: 14, b: 26 },
    n = ys.length;
  const pos = ys.map((y) => Math.max(0, y.cf + y.saved) + Math.max(0, y.princ) + Math.max(0, y.apprY)),
    neg = ys.map((y) => Math.min(0, y.cf + y.saved) + Math.min(0, y.apprY));
  const maxB = Math.max(1, ...pos),
    minB = Math.min(0, ...neg);
  const X = (i) => P.l + ((W - P.l - P.r) * (i + 0.5)) / n,
    bw = Math.max(3, Math.min(28, ((W - P.l - P.r) / n) * 0.7));
  const Y = (v) => P.t + (Hh - P.t - P.b) * (1 - (v - minB) / (maxB - minB || 1));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => minB + (maxB - minB) * t);
  const seg = (i, v0, v1, col, lab) =>
    v1 === v0
      ? ""
      : `<rect x="${X(i) - bw / 2}" y="${Math.min(Y(v0), Y(v1))}" width="${bw}" height="${Math.max(1, Math.abs(Y(v0) - Y(v1)))}" fill="${col}"><title>${lab}</title></rect>`;
  const bars = ys
    .map((y, i) => {
      const c = y.cf + y.saved;
      let up = 0,
        dn = 0,
        out = "";
      const add = (v, col, lab) => {
        if (v >= 0) {
          out += seg(i, up, up + v, col, lab);
          up += v;
        } else {
          out += seg(i, dn, dn + v, col, lab);
          dn += v;
        }
      };
      add(c, "var(--bar)", `Year ${y.y} cash flow ${fmt$(c)}`);
      add(y.princ, "var(--bar2)", `Year ${y.y} loan paid down ${fmt$(y.princ)}`);
      add(y.apprY, "var(--bar3)", `Year ${y.y} value growth ${fmt$(y.apprY)}`);
      return (
        out +
        (y.y === PROJ_YEAR
          ? `<rect x="${X(i) - bw / 2 - 3}" y="${P.t}" width="${bw + 6}" height="${Hh - P.t - P.b}" fill="none" stroke="var(--ink)" stroke-width="1.5" rx="3"/>`
          : "")
      );
    })
    .join("");
  const every = Math.ceil(n / (narrow ? 6 : 10));
  const lbl = (i, y) =>
    n <= (narrow ? 6 : 12) || i % every === 0 || i === n - 1
      ? `<text x="${X(i)}" y="${Hh - 8}" text-anchor="middle" font-size="11" fill="var(--muted)">Y${y.y}</text>`
      : "";
  const svg1 = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img" aria-label="What you make each year: cash flow, loan paid down and value growth">
    ${ticks.map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${fmtK(v)}</text>`).join("")}
    <line x1="${P.l}" x2="${W - P.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--muted)"/>
    ${bars}${ys.map((y, i) => lbl(i, y)).join("")}</svg>`;

  // ---- chart 2: the loan shrinking while the value grows (equity is the gap)
  const maxV = Math.max(r.loan, ...ys.map((y) => y.val)),
    H2 = narrow ? 190 : 210;
  const X2 = (i) => P.l + (W - P.l - P.r) * (n === 1 ? 0.5 : i / (n - 1));
  const Y2 = (v) => P.t + (H2 - P.t - P.b) * (1 - v / (maxV || 1));
  const pts = (k) => ys.map((y, i) => X2(i) + "," + Y2(y[k])).join(" ");
  const eqArea =
    ys.map((y, i) => X2(i) + "," + Y2(y.val)).join(" ") +
    " " +
    ys
      .slice()
      .reverse()
      .map((y, j) => X2(n - 1 - j) + "," + Y2(y.bal))
      .join(" ");
  const ti = PROJ_YEAR - 1;
  const svg2 = `<svg viewBox="0 0 ${W} ${H2}" width="100%" role="img" aria-label="Property value and loan balance over time">
    ${[0, 0.25, 0.5, 0.75, 1]
      .map((t) => maxV * t)
      .map(
        (v) =>
          `<line x1="${P.l}" x2="${W - P.r}" y1="${Y2(v)}" y2="${Y2(v)}" stroke="var(--line)"/><text x="${P.l - 6}" y="${Y2(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${fmtK(v)}</text>`,
      )
      .join("")}
    <polygon points="${eqArea}" fill="var(--bar)" opacity=".16"/>
    <polyline fill="none" stroke="var(--bar3)" stroke-width="2.5" points="${pts("val")}"/>
    <polyline fill="none" stroke="var(--bar2)" stroke-width="2.5" points="${pts("bal")}"/>
    <line x1="${X2(ti)}" x2="${X2(ti)}" y1="${P.t}" y2="${H2 - P.b}" stroke="var(--ink)" stroke-dasharray="3 3"/>
    ${ys.map((y, i) => (n <= (narrow ? 6 : 12) || i % every === 0 || i === n - 1 ? `<text x="${X2(i)}" y="${H2 - 8}" text-anchor="middle" font-size="11" fill="var(--muted)">Y${y.y}</text>` : "")).join("")}</svg>`;

  $("projChart").innerHTML = `
    <h3 class="projh">What you make each year</h3>
    <div class="legend"><span><i style="background:var(--bar)"></i>${hh ? "Cash flow (plus rent saved in year 1)" : "Cash flow in your pocket"}</span><span><i style="background:var(--bar2)"></i>Loan paid down</span><span><i style="background:var(--bar3)"></i>Value growth</span></div>
    ${svg1}
    <p class="note" style="margin:4px 0 14px">Cash flow is money you can spend. Loan paydown and value growth build wealth you collect when you sell or refinance.</p>
    <h3 class="projh">Your loan shrinking while the value grows</h3>
    <div class="legend"><span><i style="background:var(--bar3)"></i>Property value</span><span><i style="background:var(--bar2)"></i>Loan balance</span><span><i style="background:var(--bar);opacity:.35"></i>Your equity</span></div>
    ${svg2}`;

  // ---- year-by-year table
  const show = PROJ_ALL ? ys : ys.filter((y) => y.y <= 5 || y.y % 5 === 0 || y.y === H || y.y === PROJ_YEAR);
  $("projTable").innerHTML =
    `<thead><tr><th>Year</th><th>Cash flow</th><th>Loan paid down</th><th>Interest paid</th><th>Loan left</th><th>Paid off</th><th>Value</th><th>Equity</th><th>Profit if sold</th><th>After-tax cash flow</th></tr></thead>
  <tbody>${show.map((y) => `<tr${y.y === PROJ_YEAR ? ' class="projsel"' : ""}><td>${y.y}</td><td class="${y.cf >= 0 ? "good" : "bad"}">${fmt$(y.cf)}</td><td>${fmt$(y.princ)}</td><td>${fmt$(y.interest)}</td><td>${y.bal < 1 ? "Paid off" : fmtK(y.bal)}</td><td>${Math.round(y.paidPct * 100)}%</td><td>${fmtK(y.val)}</td><td>${fmtK(y.equity)}</td><td class="${y.profit >= 0 ? "good" : "bad"}">${fmtK(y.profit)}</td><td class="${y.atcf >= 0 ? "good" : "bad"}">${fmt$(y.atcf)}</td></tr>`).join("")}</tbody>
  <tfoot><tr><td colspan="10" style="text-align:left;white-space:normal" class="note">${r.mode === "househack" ? `Year 1 is while you live there: cash flow is your own housing cost after the tenants' rent (you also stop paying ${fmt$(r.y1.saved / 12)}/mo elsewhere, which the IRR counts). ` : ""}${r.rcOn ? `Rent growth capped at ${(r.g * 100).toFixed(1)}%/yr for rent control. ` : ""}Year ${r.H} sale: est. taxes on sale ${fmt$(r.saleTax)} (depreciation recapture + capital gains + NJ) → after-tax proceeds ${fmt$(r.netAfterTax)}.</td></tr></tfoot>`;
  $("projAll").textContent = PROJ_ALL ? "Show fewer years" : `Show all ${H} years`;
  $("projAll").hidden = H <= 7;
}

var LAST_STRESS = null;
function renderStress(d) {
  const hh = d.mode === "househack",
    rk = d.mode === "brrrr" ? "refirate" : "rate",
    str = d.mode === "str";
  const metric = (r) => (hh ? r.hhSave : r.cf);
  const shock = (sh) => {
    const x = { ...d };
    if (str) x.adr = d.adr * (1 - (sh.rent || 0));
    else x.rent = d.rent * (1 - (sh.rent || 0));
    if (sh.vac) {
      if (str) x.occ = Math.max(0, d.occ - sh.vac * 100);
      else x.vac = d.vac + sh.vac * 100;
    }
    x[rk] = d[rk] + (sh.rate || 0);
    if (sh.tax) {
      x.tax = d.tax * (1 + sh.tax);
      if (d.assess > 0 && d.gen > 0) x.gen = d.gen * (1 + sh.tax);
    }
    if (sh.ins) x.ins = d.ins * (1 + sh.ins);
    if (sh.maint) x.maint = d.maint * (1 + sh.maint);
    return computeDeal(x);
  };
  const SC = [
    { n: "As entered", sh: {}, d: "Your numbers, no surprises" },
    { n: "Mild", sh: { rent: 0.04, rate: 0.5 }, d: "Rent −4%, rate +0.5 pt" },
    {
      n: "Moderate",
      sh: { rent: 0.08, rate: 1, vac: 0.03, tax: 0.05 },
      d: "Rent −8%, rate +1 pt, 3 pts more vacancy, taxes +5%",
    },
    {
      n: "Bad year",
      sh: { rent: 0.15, rate: 2, vac: 0.06, tax: 0.1, ins: 0.25, maint: 0.5 },
      d: "Rent −15%, rate +2 pts, 6 pts more vacancy, taxes +10%, insurance +25%, repairs +50%",
    },
  ];
  let tc = null;
  try {
    const pc = refPlace();
    if (pc && pc.isZip && pc.taxChg != null) tc = pc.taxChg / 100;
  } catch (e) {}
  if (tc != null) {
    const mod = Math.max(0.05, Math.min(0.1, tc)),
      bad = Math.max(0.1, Math.min(0.2, tc));
    SC[2].sh.tax = mod;
    SC[3].sh.tax = bad;
    SC[2].d = `Rent −8%, rate +1 pt, 3 pts more vacancy, taxes +${Math.round(mod * 100)}%`;
    SC[3].d = `Rent −15%, rate +2 pts, 6 pts more vacancy, taxes +${Math.round(bad * 100)}%, insurance +25%, repairs +50%`;
  }
  const res = SC.map((c) => ({ c, r: shock(c.sh) }));
  const base = metric(res[0].r),
    sev = metric(res[3].r),
    mod = metric(res[2].r),
    mild = metric(res[1].r);
  const passes = [mild, mod, sev].filter((v) => v >= 0).length;
  const lab = hh ? "cost vs. renting" : "cash flow";
  const reserve = sev < 0 ? Math.round((-sev * 12) / 100) * 100 : 0;
  let cls, msg;
  if (base < 0) {
    cls = "bad";
    msg = `<b>Already negative before any stress.</b> At these numbers the deal loses ${fmt$(-base)}/mo. Lower the price or check the rent before testing further.`;
  } else if (passes === 3) {
    cls = "ok";
    msg = `<b>Holds up in all three stress scenarios.</b> Even in a bad year it ${sev >= 0 ? `still ${hh ? "saves" : "clears"} ${fmt$(sev)}/mo` : ""}. That is real room for error.`;
  } else if (passes === 2) {
    cls = "mid";
    msg = `<b>Survives a mild and a moderate downturn, but not a bad year.</b> In a bad year it loses ${fmt$(-sev)}/mo (about ${fmt$(reserve)} over a year). Keep that much in reserve.`;
  } else if (passes === 1) {
    cls = "mid";
    msg = `<b>Fragile.</b> It works only in a mild downturn. A moderate one costs ${fmt$(Math.max(0, -mod))}/mo and a bad year ${fmt$(-sev)}/mo (about ${fmt$(reserve)} a year). Treat this as a bet, or negotiate the price down.`;
  } else {
    cls = "bad";
    msg = `<b>Fails every stress scenario.</b> Positive today, but even a mild downturn turns it negative. There is almost no room for error.`;
  }
  const rows = res
    .map((x, i) => {
      const m = metric(x.r),
        cc = isFinite(x.r.coc) ? x.r.coc : null;
      return `<tr class="${i === 0 ? "base" : ""}"><td><b>${x.c.n}</b><span class="note">${x.c.d}</span></td><td class="${m >= 0 ? "good" : "bad"}"><b>${fmt$(m)}</b></td><td>${cc === null ? "—" : pct(cc, 1)}</td><td>${x.r.dscr >= 90 ? "—" : x.r.dscr.toFixed(2)}</td></tr>`;
    })
    .join("");
  // one risk at a time
  const singles = [
    { n: "Rent falls 10%", sh: { rent: 0.1 } },
    { n: str ? "Occupancy drops 10 pts" : "Vacancy up 8 pts", sh: { vac: str ? 0.1 : 0.08 } },
    { n: "Rate 2 pts higher", sh: { rate: 2 } },
    { n: "Property tax +10%", sh: { tax: 0.1 } },
    { n: "Insurance +25%", sh: { ins: 0.25 } },
    { n: "Repairs +50%", sh: { maint: 0.5 } },
  ]
    .map((x) => ({ ...x, hit: base - metric(shock(x.sh)) }))
    .sort((a, b) => b.hit - a.hit);
  const mx = Math.max(...singles.map((x) => x.hit), 1);
  const top = singles[0];
  const hurt = singles
    .map(
      (x) =>
        `<div class="hr"><span>${x.n}</span><span class="bar"><i style="width:${Math.max(2, Math.round((Math.max(0, x.hit) / mx) * 100))}%"></i></span><span class="v">−${fmt$(Math.max(0, x.hit))}/mo</span></div>`,
    )
    .join("");
  let local = "",
    localL = [];
  try {
    const c = refPlace(),
      L = [];
    if (c && c.isZip) {
      if (c.yoy != null)
        L.push(
          `Home prices in ${c.area} ${c.zip} moved <b>${c.yoy > 0 ? "+" : ""}${c.yoy}%</b> in the last year${c.yoy < 0 ? `, so this market is already soft` : ""}.`,
        );
      if (c.rentYoY != null) L.push(rentYoyLine(c));
      if (c.taxChg != null) {
        const h = TAXH[c.zip];
        L.push(
          c.taxChg < -10
            ? `Property tax rate in ${c.area}: <b>${h[0].toFixed(2)} to ${h[1].toFixed(2)}</b> per $100 (2024 to 2025). The big drop is almost certainly a revaluation, not a tax cut, so do not expect lower bills.`
            : `Property tax rate in ${c.area}: <b>${h[0].toFixed(2)} to ${h[1].toFixed(2)}</b> per $100 (2024 to 2025, <b>${c.taxChg > 0 ? "+" : ""}${c.taxChg}%</b>; the typical NJ town: +2.8%).`,
        );
      }
      if (c.vacObs != null)
        L.push(
          `Census: <b>${(c.vacObs * 100).toFixed(1)}%</b> of rentals here are empty and for rent (median NJ ZIP: 2.1%; the 90th percentile ZIP: 8.2%).`,
        );
      if (c.rentSrc !== "zillow") {
        const rr = rentRange(c);
        L.push(
          `Rent here is <b>modeled, not observed</b>: likely ${fmt$(rr.lo)} to ${fmt$(rr.hi)} (±${Math.round(rr.e * 100)}% in ${c.county} County testing), so the moderate rent drop is about the size of the estimate error alone. Check real rents for this block.`,
        );
      }
    }
    localL = L;
    if (L.length)
      local = `<h3 class="stress-h">Local check${c.area ? " · " + c.area : ""}</h3><ul class="note" style="margin:6px 0 0 18px;padding:0;line-height:1.55">${L.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  } catch (e) {}
  LAST_STRESS = {
    hh,
    cls,
    msg,
    reserve,
    localL,
    top,
    rows: res.map((x) => ({
      n: x.c.n,
      d: x.c.d,
      m: metric(x.r),
      coc: isFinite(x.r.coc) ? x.r.coc : null,
      dscr: x.r.dscr,
    })),
  };
  $("stressOut").innerHTML = `<div class="sverdict ${cls}" role="status">${msg}</div>
    <div class="tablewrap"><table class="scen"><thead><tr><th>Scenario</th><th>${hh ? "Saved vs. renting / mo" : "Cash flow / mo"}</th><th>Cash-on-cash</th><th>DSCR</th></tr></thead><tbody>${rows}</tbody></table></div>
    <h3 class="stress-h">What hurts this deal most</h3>
    <p class="hint">Each risk on its own. The longest bar is the one to check hardest before you buy: ${top.hit > 0 ? `<b>${top.n.toLowerCase()}</b> would cost you ${fmt$(top.hit)}/mo.` : "none of these move the result."}</p>
    <div class="hurt">${hurt}</div>
    ${local}
    ${reserve ? `<p class="note" style="margin-top:12px"><b>Reserve to keep:</b> about ${fmt$(reserve)}. That is what a bad year would cost out of pocket, on top of the cash you put in at closing.</p>` : ""}`;
}
function renderSens(d) {
  const rateD = [-1, -0.5, 0, 0.5, 1],
    revD = [-0.15, -0.1, -0.05, 0, 0.05, 0.1];
  const rateKey = d.mode === "brrrr" ? "refirate" : "rate";
  const cell = (dr, dv) => {
    const x = { ...d, [rateKey]: d[rateKey] + dr };
    if (d.mode === "str") x.adr = d.adr * (1 + dv);
    else x.rent = d.rent * (1 + dv);
    return computeDeal(x).cf;
  };
  const vals = revD.map((dv) => rateD.map((dr) => cell(dr, dv))),
    mx = Math.max(...vals.flat().map(Math.abs)) || 1;
  const bg = (v) =>
    v >= 0
      ? `rgba(29,122,74,${0.12 + (0.5 * Math.abs(v)) / mx})`
      : `rgba(163,38,42,${0.12 + (0.5 * Math.abs(v)) / mx})`;
  $("sensTable").innerHTML =
    `<thead><tr><th>${d.mode === "str" ? "Nightly rate" : "Rent"} ↓ / Rate →</th>${rateD.map((dr) => `<th>${(d[rateKey] + dr).toFixed(2)}%</th>`).join("")}</tr></thead>
    <tbody>${revD.map((dv, i) => `<tr><td style="text-align:left">${dv === 0 ? "<b>As entered</b>" : (dv > 0 ? "+" : "") + Math.round(dv * 100) + "%"}</td>${vals[i].map((v, j) => `<td style="background:${bg(v)};${dv === 0 && rateD[j] === 0 ? "font-weight:700;outline:2px solid var(--ink);outline-offset:-2px" : ""}">${fmt$(v)}</td>`).join("")}</tr>`).join("")}</tbody>`;
}

const LOAN_NAME = { fha: "FHA", conv: "Conventional", va: "VA" };
function ownPlace(d) {
  const z = d.zip && ZIPP.find((p) => p.zip === String(d.zip).trim());
  return {
    z,
    label: z ? `${z.area} (${z.zip}), ${d.county} County` : `${d.county} County`,
    short: z ? `${z.zip} ${z.area}` : d.county,
  };
}
function ownSummary(d) {
  const o = computeOwn(d),
    A = ownAfford(d, o),
    pl = ownPlace(d);
  let s = `Buying a home to live in — ${pl.label}\nPrice: ${fmt$(o.price)} · ${d.down}% down (${fmt$(o.downAmt)}) · ${LOAN_NAME[d.loan] || d.loan} loan ${o.rate}%, ${d.term} years\n`;
  s += `Monthly payment: ${fmt$(o.total)} (mortgage ${fmt$(o.pi)} · property tax ${fmt$(o.tax)} · insurance ${fmt$(o.ins)}${o.miOn ? ` · PMI/MIP ${fmt$(o.mi)}` : ""}${o.hoa > 0 ? ` · HOA ${fmt$(o.hoa)}` : ""})\n`;
  s += `Cash to have saved: ${fmt$(o.cash0 + o.total * 3)} (down payment, ~${d.close}% closing costs, 3 months of payments)\n`;
  if (A.hasInc)
    s += `Affordability: housing ${pct(A.h, 0)} of income · all debts ${pct(A.b, 0)} · ${A.tag} · 28%-guide price near ${fmt$(A.maxP)}\n`;
  if (d.myrent > 0) {
    const rv = ownVsRent(d, o);
    s += `Rent vs. buy (rent now ${fmt$(d.myrent)}/mo): break-even ${rv.breakEven ? "about year " + rv.breakEven : "not within 30 years"}\n`;
  }
  return s + `(${CONFIG.brand} — estimates, not financial advice)`;
}
const summaryFor = (d) => (d.mode === "own" ? ownSummary(d) : dealSummary(d, computeDeal(d)));
function dealSummary(d, r) {
  const modeName = {
    rental: "Buy & hold rental",
    househack: "House hack",
    brrrr: "BRRRR",
    flip: "Fix & flip",
    str: "Short-term rental",
  }[d.mode];
  let s = `${modeName} — ${d.county}\nPrice: ${fmt$(d.price)}${r.fixUp > 0 ? ` · Repairs: ${fmt$(r.fixUp)}${d.rarv > d.price ? ` · Value after repairs: ${fmt$(d.rarv)}` : ""}` : ""}\n`;
  if (d.mode === "flip")
    s += `Rehab: ${fmt$(d.rehab)} · ARV: ${fmt$(d.arv)} · ${d.months} months\nNet profit: ${fmt$(r.profit)} · ROI: ${pct(r.roi)} · Annualized: ${pct(r.annROI)}\nCash needed: ${fmt$(r.cashIn)} · 70% rule max: ${fmt$(r.rule70)}`;
  else
    s += `Gross revenue: ${fmt$(r.gross)}/mo · NOI: ${fmt$(r.noi)}/mo · Mortgage: ${fmt$(r.debt)}/mo\nCash flow: ${fmt$(r.cf)}/mo · Cash-on-cash: ${pct(r.coc)} · Cap rate: ${pct(r.cap, 2)} · DSCR: ${r.dscr.toFixed(2)}\nIRR (${r.H}-yr): ${isNaN(r.irr) ? "n/a" : pct(r.irr)} · Profit at exit: ${fmt$(r.profit)}\nCash in deal: ${fmt$(r.trueCashIn)}`;
  if (d.mode === "househack")
    s += `\nLiving there: ${fmt$(r.hhCost)}/mo (vs ${fmt$(d.myrent)} now) · ${d.loan.toUpperCase()} ${d.down}% down${r.selfSuff ? ` · FHA self-sufficiency: ${r.selfSuff.pass ? "pass" : "FAIL"}` : ""}\n(cash flow above is after you move out)`;
  if (r.rcOn) s += `\nRent control: rent growth capped at ${Math.min(d.rentg, d.rccap)}%/yr`;
  if (d.mode !== "flip")
    s += `\nAfter-tax: ${fmt$(r.y1.atcf / 12)}/mo yr-1 · after-tax IRR ${isNaN(r.irrAT) ? "n/a" : pct(r.irrAT)} · depreciation ${fmt$(r.dep)}/yr`;
  s += `\nDeal grade: ${dealGrade(d, r).grade}`;
  return s + "\n(Garden State Yield — estimates, not financial advice)";
}
