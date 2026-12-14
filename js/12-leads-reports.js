// 12-leads-reports.js: Privacy page, lead capture, buyer/investor choice, downloadable deal reports, sharing.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= PRIVACY PAGE FILL =================
(function fillPrivacy() {
  const miss = (t) => `<span class="missing">${t}</span>`;
  document.querySelectorAll(".pv-date").forEach((e) => (e.textContent = CONFIG.PRIVACY_UPDATED));
  document
    .querySelectorAll(".tv-date")
    .forEach((e) => (e.textContent = CONFIG.TERMS_UPDATED || CONFIG.PRIVACY_UPDATED));
  document
    .querySelectorAll(".pv-intro")
    .forEach((e) => (e.innerHTML = CONFIG.OWNER_NAME ? `${CONFIG.OWNER_NAME} ("we") runs` : "We run"));
  document
    .querySelectorAll(".pv-owner")
    .forEach((e) => (e.innerHTML = CONFIG.OWNER_NAME || miss("[add OWNER_NAME in site settings]")));
  document
    .querySelectorAll(".pv-addr")
    .forEach((e) => (e.innerHTML = CONFIG.MAILING_ADDRESS ? "<br>" + CONFIG.MAILING_ADDRESS : ""));
  document
    .querySelectorAll(".pv-email")
    .forEach(
      (e) =>
        (e.innerHTML = CONFIG.CONTACT_EMAIL
          ? `<b>${CONFIG.CONTACT_EMAIL}</b>`
          : miss("[add CONTACT_EMAIL in site settings]")),
    );
})();
// ================= LEADS, REPORTS, SHARING =================
const inArtifact = typeof window.claude === "object" && typeof window.claude.use === "function";
const SIGNUPS_ON = false;
let leadReason = "report",
  leadAfter = null;
const leadDone = () => store.get("lead", null);
// ---- who is this visitor? "buyer" (home to live in) or "investor" (rental); remembered, and tagged on every lead ----
const AUD_OFFER = {
  investor: {
    btn: "Free monthly report",
    inT: "Get the free NJ Investor Report — monthly",
    inD: "The ZIP codes with the best cash flow, biggest price moves, and new Section 8 rents, delivered once a month. No spam; unsubscribe anytime.",
    title: "Get the free NJ Investor Report",
    sub: "Monthly: best cash-flow ZIPs, biggest price moves and new Section 8 rents.",
    types: [
      "New investor (0–1 properties)",
      "Growing investor (2–9)",
      "Experienced (10+)",
      "Real estate agent / lender",
      "Homebuyer",
    ],
    cl: "Counties I'm targeting (optional)",
    ph: "e.g. Middlesex, Ocean",
    ok: "Email me the monthly report and occasional NJ investing updates.",
  },
  buyer: {
    btn: "Free buyer update",
    inT: "Get the free NJ Home Buyer Update — monthly",
    inD: "Where mortgage rates moved, which NJ towns changed their property-tax rate the most, and first-time buyer programs, once a month. No spam; unsubscribe anytime.",
    title: "Get the free NJ Home Buyer Update",
    sub: "Monthly: mortgage rate moves, towns with the biggest property-tax changes, and NJ first-time buyer programs.",
    types: ["First-time buyer", "Moving up or relocating to NJ", "Real estate agent / lender", "Investor"],
    cl: "Towns or counties I'm looking in (optional)",
    ph: "e.g. Montclair, Bergen County",
    ok: "Email me the monthly home buyer update and occasional NJ home-buying news.",
  },
};
let AUD = store.get("aud", null);
if (AUD !== "buyer" && AUD !== "investor") AUD = null;
function setAud(a, save = true) {
  const prev = AUD;
  AUD = a;
  if (save) store.set("aud", a);
  document.body.dataset.aud = a || "";
  document
    .querySelectorAll("#audSeg button")
    .forEach((b) => b.classList.toggle("on", !!a && b.dataset.a === a));
  try {
    if (!zSortTouched) $("z-sort").value = a === "buyer" ? "v2" : "cf";
  } catch (e) {}
  try {
    placeQuick(a === "buyer");
  } catch (e) {
    console.warn(e);
  }
  try {
    const mr = $("d-myrent");
    if (a === "buyer" && mr.value === "2200" && !mr.dataset.t) mr.value = "0";
    else if (a !== "buyer" && mr.value === "0" && !mr.dataset.t) mr.value = "2200";
    // investors should not land on the "buy to live here" plan a buyer left behind
    if (a !== "buyer" && prev === "buyer" && dealMode === "own") {
      const rb = document.querySelector('#dealMode button[data-m="rental"]');
      if (rb) rb.click();
    }
    if (save && prev !== a && typeof renderDeal === "function") renderDeal();
  } catch (e) {
    console.warn(e);
  }
  if (save && prev !== a) {
    try {
      renderHero();
      renderBuyer();
      renderZips();
    } catch (e) {
      console.warn(e);
    }
  }
  const o = AUD_OFFER[a || "investor"],
    set = (id, v) => {
      const e = $(id);
      if (e) e.textContent = v;
    };
  set("hdrSubscribe", a ? o.btn : "Free monthly report");
  set("leadInT", a ? o.inT : "Get the free NJ monthly update");
  set(
    "leadInD",
    a
      ? o.inD
      : "Mortgage rates, price and rent moves, and new public data for New Jersey, once a month. No spam; unsubscribe anytime.",
  );
}
function openLead(reason, after) {
  /* sign-ups paused: no email capture; just run the follow-up (e.g. the download) */
  if (typeof SIGNUPS_ON === "undefined" || !SIGNUPS_ON) {
    if (after) after();
    return;
  }
  if (reason === "report" && AUD === "buyer") reason = "report-buyer";
  const aud = /buyer/.test(reason) ? "buyer" : "investor",
    o = AUD_OFFER[aud];
  leadReason = reason;
  leadAfter = after || null;
  $("leadTitle").textContent =
    reason === "download-buyer"
      ? "Download your home buyer report"
      : reason === "download"
        ? "Download your deal report"
        : o.title;
  $("leadSub").textContent =
    reason === "download-buyer"
      ? "Enter your email to download this report. We may also send the free monthly NJ Home Buyer Update (unsubscribe anytime)."
      : reason === "download"
        ? "Enter your email to download this report. You'll also get the free monthly NJ Investor Report (unsubscribe anytime)."
        : o.sub;
  $("l-type").innerHTML = o.types.map((t) => `<option>${t}</option>`).join("");
  $("l-cl").textContent = o.cl;
  $("l-counties").placeholder = o.ph;
  $("l-ok-t").textContent = o.ok;
  $("leadMsg").textContent = "";
  $("leadModal").classList.add("on");
  $("leadModal").setAttribute("aria-hidden", "false");
  setTimeout(() => $("l-email").focus(), 50);
}
function closeLead() {
  $("leadModal").classList.remove("on");
  $("leadModal").setAttribute("aria-hidden", "true");
}
async function saveLead(lead) {
  // 1) inside claude.ai: the artifact's own database (works for signed-in viewers)
  if (inArtifact) {
    try {
      const db = await window.claude.use("db");
      if (db) {
        const user = await window.claude.use("user");
        let id = null;
        try {
          id = user && (await user.id());
        } catch (e) {}
        const key = id || "anon_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        await db.doc("leads/" + key).set(lead);
        return true;
      }
    } catch (e) {
      console.warn("db save failed", e);
    }
  }
  // 2) self-hosted: your form endpoint (Formspree etc.)
  if (CONFIG.FORM_ENDPOINT) {
    try {
      const r = await fetch(CONFIG.FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(lead),
      });
      if (r.ok) return true;
    } catch (e) {
      console.warn("form post failed", e);
    }
  }
  return false;
}
$("leadForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const lead = {
    email: $("l-email").value.trim(),
    name: $("l-name").value.trim(),
    type: $("l-type").value,
    counties: $("l-counties").value.trim(),
    source: leadReason,
    audience: /buyer/.test(leadReason) ? "buyer" : "investor",
    consent: $("l-ok").checked,
    at: new Date().toISOString(),
  };
  if (!/^\S+@\S+\.\S+$/.test(lead.email)) {
    $("leadMsg").textContent = "Please enter a valid email.";
    return;
  }
  $("leadBtn").disabled = true;
  $("leadMsg").textContent = "Sending…";
  const ok = await saveLead(lead);
  $("leadBtn").disabled = false;
  store.set("lead", { email: lead.email, at: lead.at }); // don't ask the same visitor twice
  if (ok) {
    $("leadMsg").innerHTML = '<span class="good">You\'re in — watch your inbox.</span>';
  } else {
    $("leadMsg").innerHTML = CONFIG.CONTACT_EMAIL
      ? `Couldn't send automatically. Email <b>${CONFIG.CONTACT_EMAIL}</b> to subscribe.`
      : "Saved on this device.";
  }
  setTimeout(
    () => {
      closeLead();
      const f = leadAfter;
      leadAfter = null;
      if (f) f();
    },
    ok ? 900 : 2200,
  );
});
$("leadX").onclick = closeLead;
$("leadModal").addEventListener("click", (e) => {
  if (e.target.id === "leadModal") closeLead();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLead();
});
document.querySelectorAll("[data-lead]").forEach((b) => (b.onclick = () => openLead(b.dataset.lead)));
$("hdrSubscribe").onclick = () => openLead("report");
{
  const toDeal = (aud, mode) => {
    setAud(aud);
    showView("deal");
    const btn = document.querySelector(`#dealMode button[data-m="${mode}"]`);
    if (btn && dealMode !== mode && !(mode === "rental" && dealMode !== "own")) btn.click(); // switching only when needed keeps the visitor's own inputs
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  $("enBuy").onclick = () => {
    setAud("buyer");
    showView("find");
    const e = $("buyerCard");
    if (e) e.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  $("enBuyCheck").onclick = () => toDeal("buyer", "own");
  $("enCheck").onclick = () => toDeal("investor", "rental");
  $("enFind").onclick = () => {
    setAud("investor");
    showView("find");
    const e = $("budgetCard");
    if (e) e.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  document
    .querySelectorAll("#dealMode button")
    .forEach((b) => b.addEventListener("click", () => setAud(b.dataset.m === "own" ? "buyer" : "investor")));
  setAud(AUD, false);
  document.querySelectorAll("#audSeg button").forEach((b) => (b.onclick = () => setAud(b.dataset.a)));
  document.querySelectorAll("[data-pick]").forEach(
    (b) =>
      (b.onclick = () => {
        setAud(b.dataset.pick);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }),
  );
}

// --- downloadable deal report (HTML file that opens in any browser and prints to PDF) ---
const REPORT_CSS = `@page{size:letter;margin:.4in}*{box-sizing:border-box}body{font:11px/1.38 -apple-system,Segoe UI,Arial,sans-serif;color:#1b1f24;max-width:8.1in;margin:14px auto;padding:0 14px}
.bar{display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px}.bar button{font:600 13px Arial;padding:8px 14px;border-radius:8px;border:1px solid #0f5c4d;background:#0f5c4d;color:#fff;cursor:pointer}
.top{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #0f5c4d;padding-bottom:7px}.brand{color:#0f5c4d;font-weight:700;font-size:11px;letter-spacing:.04em;text-transform:uppercase}
h1{font:700 19px Georgia,serif;margin:1px 0 0}.grade{font:700 34px Georgia,serif;color:#0f5c4d;line-height:1}.gl{font-size:9px;color:#5f6670;text-align:center}
h2{font-size:11.5px;margin:10px 0 4px;color:#0f5c4d;text-transform:uppercase;letter-spacing:.03em}.why{margin:7px 0 0;font-size:11.5px}
.tiles{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:8px}.tile{border:1px solid #e4e0d6;border-radius:7px;padding:5px 7px;background:#faf9f5}.tile span{display:block;font-size:8.5px;color:#5f6670;line-height:1.2}.tile b{font-size:13px}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:0 18px}table{border-collapse:collapse;width:100%}td,th{padding:3px 5px;border-bottom:1px solid #ece8de;text-align:left;vertical-align:top}td:last-child,th:not(:first-child){text-align:right}
th{font-size:9px;color:#5f6670}tr.sum td{font-weight:700;background:#f3f1ea}.good{color:#1d7a4a}.bad{color:#a3262a}.muted{color:#5f6670;font-size:9.5px;font-weight:400}.scen td:first-child{width:46%}
.sv{border-radius:7px;padding:6px 8px;margin:0 0 5px;border:1px solid #e4e0d6;font-size:10.5px}.sv.ok{background:#e8f4ec}.sv.mid{background:#fdf3e0}.sv.bad{background:#fbe9e9}
ul{margin:0;padding-left:15px;font-size:10px}li{margin:1px 0}p{margin:2px 0}.lg{display:flex;gap:14px;font-size:9.5px;color:#5f6670;margin-top:2px}.lg i{display:inline-block;width:14px;height:3px;margin-right:4px;vertical-align:middle}.p2{break-before:page;margin-top:26px}.p30 td,.p30 th{padding:1.2px 5px;font-size:9.5px}@media print{.p2{margin-top:0}}.foot{margin-top:9px;border-top:1px solid #e4e0d6;padding-top:5px}
@media print{.bar{display:none}body{margin:0;padding:0;max-width:none}}`;
function ownReportHTML(d, auto) {
  const o = computeOwn(d),
    A = ownAfford(d, o),
    pl = ownPlace(d),
    rv = ownVsRent(d, o),
    ys = rv.rows;
  const T = (k, v, cls) => `<div class="tile"><span>${k}</span><b class="${cls || ""}">${v}</b></div>`;
  const tr = (k, v, cls) => `<tr><td>${k}</td><td class="${cls || ""}">${v}</td></tr>`;
  const neg = (v) => (v < 0 ? "bad" : "good"),
    fitCls = A.cls === "v-good" ? "good" : A.cls === "v-bad" ? "bad" : "";
  const cushion = o.total * 3,
    prep = new Date().toLocaleDateString();
  const tiles =
    T("Purchase price", fmt$(o.price)) +
    T("Down payment", fmt$(o.downAmt) + " (" + d.down + "%)") +
    T("Monthly payment", fmt$(o.total)) +
    T("Cash to have saved", fmt$(o.cash0 + cushion)) +
    T("Housing / income", A.hasInc ? pct(A.h, 0) : "—", fitCls) +
    T("28%-guide price", A.hasInc ? fmt$(A.maxP) : "add income");
  const pay = `<h2>Monthly payment</h2><table>
    ${tr("Mortgage (principal + interest)", fmt$(o.pi))}${tr("Property tax" + (o.useA ? " (from assessed value)" : ` (${d.tax}% of price)`), fmt$(o.tax))}
    ${tr("Homeowners insurance" + (d.flood > 0 ? " incl. flood" : ""), fmt$(o.ins))}${tr(d.loan === "fha" ? "FHA mortgage insurance (MIP)" : "PMI", o.miOn ? fmt$(o.mi) : "None")}
    ${o.hoa > 0 ? tr("HOA", fmt$(o.hoa)) : ""}<tr class="sum"><td>Total each month</td><td>${fmt$(o.total)}</td></tr></table>
    <p class="muted">${LOAN_NAME[d.loan] || d.loan} loan of ${fmt$(o.loan)} at ${o.rate}% for ${d.term} years${d.uf > 0 ? `, including a ${d.uf}% upfront fee` : ""}.${o.miOn && d.loan === "conv" ? " PMI ends once you owe under about 78% of the price." : ""}</p>`;
  const cash = `<h2>Cash you need up front</h2><table>${tr("Down payment", fmt$(o.downAmt))}${tr(`Closing costs (about ${d.close}%)`, fmt$(o.closeAmt))}${tr("Cushion: 3 months of payments", fmt$(cushion))}
    <tr class="sum"><td>Total to have saved</td><td>${fmt$(o.cash0 + cushion)}</td></tr></table>
    <p class="muted">Also budget about 1% of the price a year for repairs and upkeep, roughly ${fmt$((o.price * 0.01) / 12)} a month. It is not in the payment above.</p>`;
  const aff = A.hasInc
    ? `<h2>Can you afford it?</h2><table>${tr("Household income", fmt$(d.inc) + "/yr")}${tr("Other monthly debts", fmt$(d.debt))}
      ${tr("Housing cost vs. income (guide 28%)", pct(A.h, 0), A.h <= 0.28 ? "good" : A.h <= 0.36 ? "" : "bad")}${tr("All debts vs. income (lenders often 43%)", pct(A.b, 0), A.b <= 0.36 ? "good" : A.b <= 0.43 ? "" : "bad")}
      ${tr("28%-guide price (28% / 36%)", fmt$(A.maxP))}</table><div class="sv ${A.cls === "v-good" ? "ok" : A.cls === "v-bad" ? "bad" : "mid"}" style="margin-top:5px">${A.msg}</div>`
    : `<h2>Can you afford it?</h2><p class="muted">No income was entered, so the payment is not compared with income. A common guide is to keep housing near 28% of gross income and all debts near 36%.</p>`;
  const dt = computeOwn(d, { taxMult: 1.1 }).total - o.total,
    di = computeOwn(d, { insMult: 1.25 }).total - o.total,
    dr = computeOwn(d, { rate: d.rate + 1 }).total - o.total;
  const whatif = `<h2>What if costs go up?</h2><table>${tr("Property tax rises 10%", "+" + fmt$(dt) + "/mo", "bad")}${tr("Insurance rises 25%", "+" + fmt$(di) + "/mo", "bad")}${tr("Rate 1 point higher at closing", "+" + fmt$(dr) + "/mo", "bad")}</table>
    <p class="muted">Some NJ towns rise much more than 10% after a revaluation.</p>`;
  let rvb = "";
  if (d.myrent > 0) {
    const stay = Math.max(1, Math.min(30, Math.round(d.hold) || 10)),
      nStay = rv.net[stay],
      diff = o.total - d.myrent;
    rvb = `<h2>Rent or buy?</h2><table>${tr("Your rent now", fmt$(d.myrent) + "/mo")}${tr("Buying vs. your rent each month", (diff >= 0 ? "+" : "−") + fmt$(Math.abs(diff)), diff > 0 ? "bad" : "good")}
      ${tr("Break-even point", rv.breakEven ? "About year " + rv.breakEven : "Not in 30 years")}${tr(`If you stay ${stay} year${stay === 1 ? "" : "s"}`, (nStay >= 0 ? "Buying ahead by " : "Renting ahead by ") + fmt$(Math.abs(nStay)), neg(nStay))}</table>
      <p class="muted">Rough: counts price growth ${d.appr}%/yr, rent increases ${d.rentg}%/yr, upkeep 1%, selling costs ${d.sellc}% and 4% a year the down payment could earn instead.</p>`;
  }
  const c = pl.z || findPlace(d.county);
  let town = "";
  if (c) {
    town = `<h2>About ${pl.z ? pl.z.area + " (" + pl.z.zip + ")" : d.county + " County"}</h2><table>${tr("Property tax rate", d.tax + "% of price")}
      ${c.isZip && c.taxChg != null && c.taxChg >= -10 ? tr("Tax rate change, 2024 to 2025", (c.taxChg > 0 ? "+" : "") + c.taxChg + "% (typical NJ town +2.8%)", c.taxChg > 5 ? "bad" : "") : ""}
      ${c.yoy != null ? tr("Home prices, last 12 months", (c.yoy > 0 ? "+" : "") + c.yoy + "%") : ""}${tr("Flood zone", d.fz === "yes" ? "High-risk" : "Not marked high-risk", d.fz === "yes" ? "bad" : "")}</table>`;
  }
  const chk = `<h2>Before you sign</h2><ul><li>Get preapproved and compare Loan Estimates from two or three lenders.</li><li>Home inspection, plus radon and, in older NJ homes, an oil-tank sweep and sewer-line scope.</li>
    <li>A written insurance quote (and a flood quote if the home is in or near a flood zone).</li><li>The town's assessed value and last tax bill; ask whether a revaluation is coming.</li>
    <li>Your attorney reviews the contract during NJ's 3-business-day attorney review period.</li><li>Compare the Closing Disclosure with your Loan Estimate at least 3 days before closing.</li></ul>`;
  const first = `<div class="sv mid" style="margin-top:8px"><b>First home?</b> NJHMFA offers down payment help of up to $22,000 to some first-time buyers, usually with its mortgage. Income, price and location limits apply. njhousing.gov/roadhome</div>`;
  // page 2: owning over 30 years
  const W = 720,
    Hh = 165,
    P = { l: 56, r: 10, t: 10, b: 22 };
  const maxV = Math.max(...ys.map((y) => Math.max(y.value, y.bal, o.loan))),
    minV = 0;
  const X = (i) => P.l + (W - P.l - P.r) * (i / (ys.length - 1 || 1)),
    Y = (v) => P.t + (Hh - P.t - P.b) * (1 - (v - minV) / (maxV - minV || 1));
  const ln = (k, col, dash) =>
    `<polyline fill="none" stroke="${col}" stroke-width="2" ${dash ? `stroke-dasharray="${dash}"` : ""} points="${ys.map((y, i) => X(i).toFixed(1) + "," + Y(y[k]).toFixed(1)).join(" ")}"/>`;
  const tk = [0, 0.25, 0.5, 0.75, 1].map((t) => minV + (maxV - minV) * t);
  const svg = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img">${tk.map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e4e0d6"/><text x="${P.l - 5}" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#5f6670">${fmtK(v)}</text>`).join("")}
    ${ys.map((y, i) => (y.y === 1 || y.y % 5 === 0 ? `<text x="${X(i).toFixed(1)}" y="${Hh - 6}" text-anchor="middle" font-size="9" fill="#5f6670">Y${y.y}</text>` : "")).join("")}
    ${ln("value", "#0f5c4d")}${ln("bal", "#a3262a", "5 4")}${ln("equity", "#2b7fbf")}</svg>
    <div class="lg"><span><i style="background:#0f5c4d"></i>Home value</span><span><i style="background:#a3262a"></i>Loan balance</span><span><i style="background:#2b7fbf"></i>Your equity</span></div>`;
  const hasR = d.myrent > 0,
    at = (n) => ys[Math.min(ys.length, n) - 1];
  const rows30 = ys
    .map(
      (y) =>
        `<tr><td>${y.y}</td><td>${fmt$(y.cost)}</td><td>${fmt$(y.interest)}</td><td>${fmtK(y.bal)}</td><td>${fmtK(y.value)}</td><td>${fmtK(y.equity)}</td><td class="${neg(y.netSale)}">${fmtK(y.netSale)}</td>${hasR ? `<td class="${neg(y.vsRent)}">${y.vsRent >= 0 ? "Buy +" : "Rent +"}${fmtK(Math.abs(y.vsRent))}</td>` : ""}</tr>`,
    )
    .join("");
  const page2 = `<div class="p2"><div class="top"><div><div class="brand">${CONFIG.brand} · Home buyer report · page 2</div><h1>Owning it over 30 years · ${pl.short}</h1><div class="muted">Purchase ${fmt$(o.price)} · ${d.down}% down · prepared ${prep}</div></div></div>
    <div class="tiles" style="grid-template-columns:repeat(4,1fr)">${T("Equity after 5 years", fmt$(at(5).equity))}${T("Equity after 10 years", fmt$(at(10).equity))}${T("Interest over the loan", fmt$(rv.totInt))}${T("Loan paid off", rv.payoff ? "Year " + rv.payoff : "After year 30")}</div>
    <h2>Value, loan and equity</h2>${svg}
    <h2>Year by year</h2><table class="p30"><tr><th>Year</th><th>Cost of owning / yr</th><th>Interest / yr</th><th>Loan</th><th>Value</th><th>Equity</th><th>Net if sold</th>${hasR ? "<th>Buy vs. rent so far</th>" : ""}</tr>${rows30}</table>
    <p class="muted" style="margin-top:6px"><b>Assumptions:</b> price growth ${d.appr}%/yr · taxes, insurance and HOA grow ${d.expg}%/yr · upkeep 1% of price a year · selling costs ${d.sellc}% · fixed-rate ${d.term}-year loan.${hasR ? ` Rent ${fmt$(d.myrent)}/mo growing ${d.rentg}%/yr; "Buy vs. rent so far" also counts 4% a year the down payment and closing costs could have earned.` : ""} "Cost of owning" is mortgage, PMI, tax, insurance, HOA and upkeep. "Net if sold" is value minus loan and selling costs, before any tax on the sale.</p>
    <p class="muted">Projections extend today's assumptions and are not forecasts. Not financial, tax, legal or lending advice. Made with ${CONFIG.brand}${CONFIG.SITE_URL ? " · " + CONFIG.SITE_URL : ""}.</p></div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${CONFIG.brand} — Home buyer report</title>
<style>${REPORT_CSS}.big{font:700 26px Georgia,serif;color:#0f5c4d;line-height:1;text-align:right}</style></head><body>
<div class="bar"><button onclick="window.print()">Print / Save as PDF</button></div>
<div class="top"><div><div class="brand">${CONFIG.brand} · Home buyer report</div><h1>Buying to live in · ${pl.label}</h1><div class="muted">Prepared ${prep} · market data as of ${NJ.updated}</div></div><div><div class="big">${fmt$(o.total)}</div><div class="gl">per month${A.tag ? " · " + A.tag : ""}</div></div></div>
<p class="why">At ${fmt$(o.price)} with ${d.down}% down, the payment would be about ${fmt$(o.total)} a month.${A.hasInc ? " " + A.msg.replace(/<[^>]+>/g, "") : ""}</p>
<div class="tiles">${tiles}</div>
<div class="cols"><div>${pay}${cash}${whatif}</div><div>${aff}${rvb}${town}</div></div>${chk}${first}
<div class="foot"><p class="muted"><b>Assumptions:</b> tax ${d.tax}% · insurance ${fmt$(d.ins)}/yr${d.flood > 0 ? ` + flood ${fmt$(d.flood)}/yr` : ""} · closing ${d.close}% · ${o.miOn ? `mortgage insurance ${d.mi}%/yr · ` : ""}price growth ${d.appr}%/yr.</p>
<p class="muted">Estimates from public data and what you entered, not financial, legal or lending advice. A lender decides what you qualify for; check the Loan Estimate before you commit. Home values © Zillow, Inc.; tax rates: NJ Division of Taxation; rates: Freddie Mac. Made with ${CONFIG.brand}${CONFIG.SITE_URL ? " · " + CONFIG.SITE_URL : ""}.</p></div>${page2}${auto ? "<scr" + "ipt>window.onload=function(){setTimeout(function(){window.print()},350)}</scr" + "ipt>" : ""}</body></html>`;
}
function reportHTML(d, r, auto) {
  const g = dealGrade(d, r),
    name = {
      rental: "Buy & hold rental",
      househack: "House hack",
      brrrr: "BRRRR",
      flip: "Fix & flip",
      str: "Short-term rental",
    }[d.mode];
  const place = d.zip ? `${d.zip} · ${d.county} County` : `${d.county} County`;
  const T = (k, v, cls) => `<div class="tile"><span>${k}</span><b class="${cls || ""}">${v}</b></div>`;
  const neg = (v) => (v < 0 ? "bad" : "good");
  let tiles,
    body = "",
    page2 = "";
  if (d.mode === "flip") {
    tiles =
      T("Purchase price", fmt$(d.price)) +
      T("Rehab", fmt$(d.rehab)) +
      T("After-repair value", fmt$(d.arv)) +
      T("Net profit", fmt$(r.profit), neg(r.profit)) +
      T("ROI on cash", pct(r.roi), neg(r.roi)) +
      T("Cash needed", fmt$(r.cashIn));
    body = `<div class="cols"><div><h2>Costs</h2><table>${[
      ["Holding costs (" + d.months + " months)", fmt$(r.hold)],
      ["Closing costs", fmt$(r.closing)],
      ["Selling costs (incl. NJ transfer fees)", fmt$(r.sale)],
      ["70% rule max price", fmt$(r.rule70)],
      ["Annualized ROI", pct(r.annROI)],
    ]
      .map(([k, v]) => `<tr><td>${k}</td><td><b>${v}</b></td></tr>`)
      .join("")}</table></div><div></div></div>`;
  } else {
    const hh = d.mode === "househack";
    tiles =
      T("Purchase price", fmt$(d.price)) +
      T("Cash needed", fmt$(r.trueCashIn)) +
      T(hh ? "Cash flow / mo (after move-out)" : "Cash flow / mo", fmt$(r.cf), neg(r.cf)) +
      T("Cash-on-cash", isFinite(r.coc) ? pct(r.coc) : "—", neg(r.coc)) +
      T("Cap rate", pct(r.cap, 2)) +
      T("DSCR", r.dscr >= 90 ? "—" : r.dscr.toFixed(2), r.dscr < 1 ? "bad" : "good");
    const rowsM = [
      ["Gross " + (d.mode === "str" ? "revenue" : "rent"), r.gross],
      ["Vacancy", -r.vacancy],
      ["Property tax", -r.taxes],
      ["Insurance", -r.ins],
      ["Maintenance & capex", -r.maint],
      ["Management", -r.mgmt],
      ["HOA", -r.hoa],
      ["Owner-paid utilities", -r.util],
      ["Town fees, flood, STR costs", -(r.fees + r.flood + r.strCosts)],
    ].filter((x) => Math.abs(x[1]) > 0.5);
    const inc = `<h2>Monthly income and expenses</h2><table>${rowsM.map(([k, v]) => `<tr><td>${k}</td><td>${fmt$(v)}</td></tr>`).join("")}
      <tr class="sum"><td>Net operating income</td><td>${fmt$(r.noi)}</td></tr><tr><td>Mortgage (${r.rate}%, ${r.term}-yr)</td><td>${fmt$(-r.debt)}</td></tr>
      <tr class="sum"><td>Cash flow</td><td class="${neg(r.cf)}">${fmt$(r.cf)}</td></tr></table>`;
    const fin = `<h2>Financing and returns</h2><table>
      <tr><td>Loan amount</td><td>${fmt$(r.loan)}</td></tr><tr><td>Down payment</td><td>${hh || d.mode === "rental" || d.mode === "str" ? d.down + "%" : "refinance at " + d.refiltv + "% of value"}</td></tr>
      <tr><td>Rate · term</td><td>${r.rate}% · ${r.term} years</td></tr><tr><td>IRR (${r.H}-yr)</td><td>${isNaN(r.irr) ? "—" : pct(r.irr)}</td></tr>
      <tr><td>After-tax IRR</td><td>${isNaN(r.irrAT) ? "—" : pct(r.irrAT)}</td></tr><tr><td>Profit at year ${r.H}, after sale costs</td><td>${fmt$(r.profit)}</td></tr>
      ${hh ? `<tr><td>Your cost to live there / mo</td><td>${fmt$(r.hhCost)}</td></tr><tr><td>Savings vs. current housing / mo</td><td>${fmt$(r.hhSave)}</td></tr>` : ""}</table>`;
    let st = "";
    try {
      renderStress(d);
    } catch (e) {}
    if (LAST_STRESS) {
      st = `<h2>Stress test</h2><div class="sv ${LAST_STRESS.cls}">${LAST_STRESS.msg}</div><table class="scen"><tr><th>Scenario</th><th>${LAST_STRESS.hh ? "Saved vs. renting / mo" : "Cash flow / mo"}</th><th>Cash-on-cash</th><th>DSCR</th></tr>${LAST_STRESS.rows
        .map(
          (x) =>
            `<tr><td><b>${x.n}</b><br><span class="muted">${x.d}</span></td><td class="${neg(x.m)}"><b>${fmt$(x.m)}</b></td><td>${x.coc === null ? "—" : pct(x.coc, 1)}</td><td>${x.dscr >= 90 ? "—" : x.dscr.toFixed(2)}</td></tr>`,
        )
        .join("")}</table>
        ${LAST_STRESS.reserve ? `<p class="muted"><b>Reserve to keep:</b> about ${fmt$(LAST_STRESS.reserve)}, which is what a bad year would cost out of pocket.</p>` : ""}`;
    }
    const r30 = computeDeal({ ...d, hold: 30 });
    const proj = `<h2>Projection snapshot <span class="muted">(full 30 years on page 2)</span></h2><table class="proj"><tr><th>Year</th><th>Cash flow / yr</th><th>Value</th><th>Loan</th><th>Equity</th></tr>${r30.years
      .filter((y) => [1, 5, 10, 20, 30].includes(y.y))
      .map(
        (y) =>
          `<tr><td>${y.y}</td><td class="${neg(y.cf)}">${fmt$(y.cf)}</td><td>${fmtK(y.val)}</td><td>${fmtK(y.bal)}</td><td>${fmtK(y.equity)}</td></tr>`,
      )
      .join("")}</table>`;
    const L = ((LAST_STRESS && LAST_STRESS.localL) || []).slice(0, 5);
    const notes = [
      ...L,
      ...(r.rcOn
        ? [
            `Rent control applies: rent growth is capped at ${Math.min(d.rentg, d.rccap)}% a year in this model.`,
          ]
        : []),
      ...(d.pre78 === "yes"
        ? ["Built before 1978: NJ lead-safe certification is required at tenant turnover."]
        : []),
    ];
    const risk = notes.length
      ? `<h2>Risks and local notes</h2><ul>${notes.map((x) => `<li>${x}</li>`).join("")}</ul>`
      : "";
    body = `<div class="cols"><div>${inc}${fin}</div><div>${st}${proj}${risk}</div></div>`;
    const ys = r30.years,
      W = 720,
      Hh = 165,
      P = { l: 56, r: 10, t: 10, b: 22 };
    const maxV = Math.max(...ys.map((y) => Math.max(y.val, y.cum))),
      minV = Math.min(0, ...ys.map((y) => y.cum));
    const X = (i) => P.l + (W - P.l - P.r) * (i / (ys.length - 1 || 1)),
      Y = (v) => P.t + (Hh - P.t - P.b) * (1 - (v - minV) / (maxV - minV || 1));
    const ln = (k, col, dash) =>
      `<polyline fill="none" stroke="${col}" stroke-width="2" ${dash ? `stroke-dasharray="${dash}"` : ""} points="${ys.map((y, i) => X(i).toFixed(1) + "," + Y(y[k]).toFixed(1)).join(" ")}"/>`;
    const tk = [0, 0.25, 0.5, 0.75, 1].map((t) => minV + (maxV - minV) * t);
    const svg = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img">${tk.map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e4e0d6"/><text x="${P.l - 5}" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#5f6670">${fmtK(v)}</text>`).join("")}
      ${ys.map((y, i) => (y.y === 1 || y.y % 5 === 0 ? `<text x="${X(i).toFixed(1)}" y="${Hh - 6}" text-anchor="middle" font-size="9" fill="#5f6670">Y${y.y}</text>` : "")).join("")}
      ${ln("val", "#0f5c4d")}${ln("bal", "#a3262a", "5 4")}${ln("equity", "#2b7fbf")}${ln("cum", "#8a6d1d", "2 3")}</svg>
      <div class="lg"><span><i style="background:#0f5c4d"></i>Property value</span><span><i style="background:#a3262a"></i>Loan balance</span><span><i style="background:#2b7fbf"></i>Equity</span><span><i style="background:#8a6d1d"></i>Cumulative cash flow</span></div>`;
    const rows30 = ys
      .map(
        (y) =>
          `<tr><td>${y.y}</td><td>${fmtK(y.rent)}</td><td>${fmtK(y.noi)}</td><td class="${neg(y.cf)}">${fmt$(y.cf)}</td><td class="${neg(y.cum)}">${fmtK(y.cum)}</td><td>${fmtK(y.val)}</td><td>${fmtK(y.bal)}</td><td>${fmtK(y.equity)}</td><td>${fmtK(y.net)}</td></tr>`,
      )
      .join("");
    const last = ys[ys.length - 1];
    page2 = `<div class="p2"><div class="top"><div><div class="brand">${CONFIG.brand} · Rental deal report · page 2</div><h1>30-year projection · ${place}</h1><div class="muted">${name} · purchase ${fmt$(d.price)} · prepared ${new Date().toLocaleDateString()}</div></div></div>
      <div class="tiles" style="grid-template-columns:repeat(4,1fr)">${T("Equity at year 30", fmt$(last.equity))}${T("Cumulative cash flow, 30 yrs", fmt$(last.cum), neg(last.cum))}${T("Property value, year 30", fmt$(last.val))}${T("Net if sold at year 30", fmt$(last.net), neg(last.net))}</div>
      <h2>Value, loan and equity</h2>${svg}
      <h2>Year by year</h2><table class="p30"><tr><th>Year</th><th>Rent / yr</th><th>NOI / yr</th><th>Cash flow / yr</th><th>Cumulative cash flow</th><th>Value</th><th>Loan</th><th>Equity</th><th>Net if sold</th></tr>${rows30}</table>
      <p class="muted" style="margin-top:6px"><b>Assumptions:</b> price growth ${d.appr}%/yr · rent growth ${d.rentg}%/yr${r30.rcOn ? ` (capped at ${Math.min(d.rentg, d.rccap)}% for rent control)` : ""} · expense growth ${d.expg}%/yr · selling costs ${d.sellc}% plus NJ realty transfer fees · "Net if sold" is value minus loan minus selling costs, before income tax on the sale. Fixed-rate loan; the loan balance falls on a ${r30.term}-year schedule.${d.mode === "househack" ? " Year 1 is while you live there, so its cash flow is your own housing cost after the tenants' rent." : ""}</p>
      <p class="muted">Projections extend today's assumptions 30 years and are not forecasts. Rents, taxes, insurance, repairs, rates and values will change. Not financial, tax, legal or brokerage advice. Made with ${CONFIG.brand}${CONFIG.SITE_URL ? " · " + CONFIG.SITE_URL : ""}.</p></div>`;
  }
  const chk = `<h2>Verify before closing</h2><p class="muted">Rent roll or signed leases · professional inspection · written insurance quote · the town's assessed value and tax bill · NJ rental registration and certificate-of-occupancy rules · lender's own underwriting${d.mode === "househack" ? " · FHA/lender owner-occupancy rules" : ""}.</p>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${CONFIG.brand} — ${name} report</title>
<style>${REPORT_CSS}</style></head><body>
<div class="bar"><button onclick="window.print()">Print / Save as PDF</button></div>
<div class="top"><div><div class="brand">${CONFIG.brand} · Rental deal report</div><h1>${name} · ${place}</h1><div class="muted">Prepared ${new Date().toLocaleDateString()} · market data as of ${NJ.updated}</div></div><div><div class="grade">${g.grade}</div><div class="gl">deal grade</div></div></div>
<p class="why">${g.why.charAt(0).toUpperCase() + g.why.slice(1)}</p><div class="tiles">${tiles}</div>${body}${chk}
<div class="foot"><p class="muted"><b>Assumptions:</b> tax ${d.tax}% · insurance ${fmt$(d.ins)}/yr · vacancy ${d.vac}% · management ${d.mg}% · maintenance ${d.maint}% · appreciation ${d.appr}%/yr · rent growth ${d.rentg}%/yr · closing ${d.close}%.</p>
<p class="muted">Estimates from public data, not financial, tax, legal or brokerage advice; verify with local comps and licensed professionals. Stress scenarios are rules of thumb, not predictions. Home values © Zillow, Inc.; Section 8 rents: HUD; income and rents: U.S. Census Bureau; tax rates: NJ Division of Taxation; crime: NJ State Police UCR; rates: Freddie Mac. Made with ${CONFIG.brand}${CONFIG.SITE_URL ? " · " + CONFIG.SITE_URL : ""}.</p></div>${page2}${auto ? "<scr" + "ipt>window.onload=function(){setTimeout(function(){window.print()},350)}</scr" + "ipt>" : ""}</body></html>`;
}
async function downloadReport() {
  const d = readDeal(),
    r = computeDeal(d),
    html = d.mode === "own" ? ownReportHTML(d) : reportHTML(d, r);
  const filename = `${CONFIG.brand.replace(/\s+/g, "-")}-${d.mode}-${(d.zip || d.county).replace(/\s+/g, "-")}.html`;
  if (inArtifact) {
    try {
      const dl = await window.claude.use("downloads");
      if (dl) {
        await dl.save({ filename, data: html });
        return;
      }
    } catch (e) {
      console.warn(e);
      toast("Download was cancelled");
      return;
    }
  }
  try {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (e) {
    copyText(summaryFor(d));
    toast("Download blocked — summary copied instead");
  }
}
const dlReason = () => (dealMode === "own" ? "download-buyer" : "download");
$("dlReport").onclick = () => {
  if (leadDone()) downloadReport();
  else openLead(dlReason(), downloadReport);
};
async function pdfReport() {
  const d = readDeal(),
    r = computeDeal(d),
    html = d.mode === "own" ? ownReportHTML(d, true) : reportHTML(d, r, true);
  if (!inArtifact) {
    try {
      const w = window.open("", "_blank");
      if (w) {
        w.document.open();
        w.document.write(html);
        w.document.close();
        return;
      }
    } catch (e) {}
  }
  toast("Opening the report file. Use its Print / Save as PDF button.");
  downloadReport();
}
$("pdfReport").onclick = () => {
  if (leadDone()) pdfReport();
  else openLead(dlReason(), pdfReport);
};

document.querySelectorAll("#launcher [data-go]").forEach(
  (b) =>
    (b.onclick = () => {
      const g = b.dataset.go;
      if (g[0] === "#") {
        const e = document.querySelector(g) || document.querySelector("#v-find .card:nth-of-type(3)");
        if (e) e.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        showView(g);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }),
);

$("shortCsv").onclick = exportShort;
function renderAccuracy() {
  const SCJ_N = ZIPP.filter((z) => z.schD).length,
    n = ZIPP.length,
    zr = ZIPP.filter((z) => z.rentSrc === "zillow").length,
    tc = ZIPP.filter((z) => z.crimeKind === "t").length,
    sc = ZIPP.filter((z) => z.crimeKind === "s").length,
    cc = ZIPP.length - tc - sc;
  $("accBody").innerHTML = `
  <p>This tool is a <b>screening</b> tool. It tells you where to look and what to expect; it does not replace pricing a real building. Here is what is measured, what is modeled, and how far off each can be.</p>
  <table><thead><tr><th>Input</th><th>Where it comes from</th><th>How reliable</th></tr></thead><tbody>
  <tr><td>Property tax rate</td><td>NJ Division of Taxation, 2025, every town</td><td><b>High.</b> Official. Your bill can differ after a reassessment.</td></tr>
  <tr><td>Home value and 1-year growth</td><td>Zillow Home Value Index, all ZIPs</td><td><b>High</b> for a typical home. It describes single-family homes and condos, not buildings with several units.</td></tr>
  <tr><td>Rent</td><td>Zillow asking rents for ${zr} of ${n} ZIPs. The rest blend HUD rents, home values and Census median rent</td><td><b>Observed: good. Modeled: about 9% average error</b> (10-fold test against the 258 ZIPs that have Zillow rents; Census rent shaved the error from 9.8% to 9.3%). By county, average error runs from about 7% (Essex, Union, Mercer, Hudson) to 12–14% (Burlington, Ocean, Camden); the model runs high in Morris (+8%), Burlington (+6%) and Atlantic (+6%) and low in Essex (−5%). We tried other versions of the formula and none beat it. In the same test, 8 in 10 modeled ZIPs landed within ±10% (Mercer) to ±25% (Camden) of Zillow's rent, and the app shows that range for modeled ZIPs. Zillow's single-family and multi-family rent series exist only for metros, so the 2–4 and 5+ unit rent multipliers could not be checked against local data. Rent changes over 12% in a ZIP are flagged as probably noise.</td></tr>
  <tr><td>Rent and price by property type</td><td>Census survey of NJ households, 2019–2023 (44,822 renters and 119,171 owners, Census microdata)</td><td><b>Checked against a statewide sample.</b> Compared with the typical NJ renter, a 3-bedroom house rents for about 1.3× (2 bedrooms 1.05×, 4 bedrooms 1.5×), a 2-bedroom unit in a 2–4 unit building about 1.0×, and a typical unit in a 5+ unit building about 0.95×. Those give the rent multipliers used: 1.3× (3-bedroom house), 3.0× (three units), 5.7× (six units). House prices: owners of 3-bedroom houses report values about 0.90× the typical owner's, 2 bedrooms 0.77×, 4 bedrooms 1.23×, and that sets the house price guess. These are statewide ratios, so single towns can differ. They are rents tenants pay now (including utilities) and values owners report, so they are ratios applied to Zillow's numbers, not levels. Condo values and rents cannot be separated in this data and keep their guesses (0.70× value, 0.95× rent). 2–4 and 5+ unit prices are still modeled.</td></tr>
  <tr><td>Vacancy, income, building counts</td><td>Census ACS 2024, by ZIP: share of rentals empty, household income, number of 2–4 and 5+ unit buildings</td><td><b>High for the count, medium for vacancy.</b> Small ZIPs are noisy, so vacancy is pulled toward the NJ norm. Counts include owner and rented buildings. Census does not say which are for sale.</td></tr>
  <tr><td>Price of 2–4 unit and 5+ unit buildings</td><td>Modeled from home values and rents, with a minimum price per unit</td><td><b>Low to medium. Not checked against real sales.</b> The state's sales file does not say how many units a building has, and the apartment class had only 249 usable sales in the year across all of NJ, so it cannot replace the model town by town. Could be off 25% or more. The listing links open pre-filtered to the break-even price so you can check against real asking prices.</td></tr>
  <tr><td>Short-term rental income</td><td>Modeled, no booking data</td><td><b>Low.</b> Check local STR rules and real comps.</td></tr>
  <tr><td>Recent sale prices</td><td>NJ Division of Taxation SR-1A records of recorded sales: arm's-length class 2 sales, Nov 2025 to Oct 2026, by town</td><td><b>High for the town's price range.</b> Official records of every recorded sale; towns' median sale prices track Zillow's typical value (middle town: 0.99 times, and 80% of towns between 0.86 and 1.14). It is <b>town-wide, not ZIP-level</b> (the public file has no ZIP), mixes condos and houses of all sizes, and has no condition or bedroom count. Small towns have few sales.</td></tr>
  <tr><td>Crime and safety score</td><td>NJ State Police Uniform Crime Reports, 2023 and 2024 pooled, by town: own-town figures for ${tc} ZIPs, a State Police patrol-area estimate for ${sc}, county average for ${cc}</td><td><b>Medium to high for the town, low for a block.</b> Checked against the FBI's 2024 town figures for 86 towns (correlation 0.99 violent, 0.97 property). Small towns are pulled toward their county, and towns where shoppers or visitors inflate the per-resident rate are flagged. These are police-reported crimes divided by residents; they cannot see which blocks are safe. The safety score is a rank among NJ ZIPs (65% violent, 35% property), not an absolute measure.</td></tr>
  <tr><td>Schools</td><td>NJ Dept. of Education School Performance Reports, district level, 2023–24 and 2024–25: ${SCJ_N} ZIPs matched to their own district, county middle score for the rest</td><td><b>Medium to high for the district, low for one school.</b> A district's average hides strong and weak schools. For ${ZIPP.filter((z) => z.schD && z.schD.hs).length} ZIPs whose elementary district has no high school, the regional high school (found from the state's school-district boundary map) is blended in, about 30%; the rest of such ZIPs still show the elementary district only, and ZIPs that cover several towns can send students elsewhere. Towns with many private-school students, like Lakewood, look worse than their families' experience.</td></tr>
  <tr><td>Flood insurance</td><td>FEMA National Flood Insurance Program policies by ZIP (about 118,000 NJ policies, Oct 2025 to Aug 2026) divided by Census housing units, times the ZIP's average premium</td><td><b>Medium.</b> It shows how many homes in the ZIP buy federal flood cover, which tracks mapped flood zones, but private flood policies and uninsured homes are missing, and it cannot tell you whether one house is in a flood zone. County-level flood ratings still drive the county tab.</td></tr>
  <tr><td>Homeowner insurance, maintenance, vacancy</td><td>Percent-of-price estimates with per-unit minimums, plus extra vacancy in higher-crime areas</td><td><b>Medium.</b> Old buildings cost more.</td></tr>
  <tr><td>Mortgage</td><td>Your rate and down payment. Buildings with 5+ units use commercial terms (25% down, 25 years, +0.75%)</td><td><b>High</b> if your rate is right.</td></tr>
  </tbody></table>
  <h3>How the ranking works</h3>
  <ul>
    <li>Each place and property type is scored on <b>absolute</b> returns (cash-on-cash, cap rate, total return) plus safety and livability, so a "70" always means about the same thing.</li>
    <li>30% of the return score comes from a <b>stress test</b>: rents 8% lower and the interest rate 1 point higher.</li>
    <li>Scores drop for very high crime, 55+ communities, rent control, <b>low data confidence</b>, and yields so high they are probably a data mismatch.</li>
    <li>"Live in / house hack" ranks on what living there costs compared with renting a similar place, using FHA terms (3.5% down plus mortgage insurance).</li>
  </ul>
  <h3>What it cannot see</h3>
  <p>The building's condition, the exact street, actual leases, a reassessment after you buy, local rent-control details, and the price a seller will accept. Use <b>Analyze a deal</b> on a real listing before you make an offer.</p>`;
}
renderAccuracy();
