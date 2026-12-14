// 07-deal-analyzer.js: Check a home / deal analyzer: inputs and the deal math.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= DEAL ANALYZER =================
const DEAL_IDS = [
  "d-county",
  "d-price",
  "d-units",
  "d-rent",
  "d-rehab",
  "d-arv",
  "d-months",
  "d-adr",
  "d-occ",
  "d-stay",
  "d-cfee",
  "d-ccost",
  "d-supp",
  "d-tax",
  "d-ins",
  "d-hoa",
  "d-maint",
  "d-vac",
  "d-mg",
  "d-util",
  "d-down",
  "d-rate",
  "d-term",
  "d-term2",
  "d-hmltv",
  "d-hmrate",
  "d-refiltv",
  "d-refirate",
  "d-close",
  "d-appr",
  "d-rentg",
  "d-expg",
  "d-hold",
  "d-sellc",
  "d-target",
  "d-beds",
  "d-fed",
  "d-nj",
  "d-land",
  "d-pl",
  "d-zip",
  "d-loan",
  "d-mi",
  "d-uf",
  "d-myrent",
  "d-rc",
  "d-rccap",
  "d-assess",
  "d-gen",
  "d-fz",
  "d-flood",
  "d-pre78",
  "d-fees",
  "d-sqft",
  "d-inc",
  "d-debt",
  "d-repairs",
  "d-rarv",
  "d-credit",
  "d-yb",
];
const STR_IDS = ["d-county", "d-pl", "d-zip", "d-loan", "d-rc", "d-fz", "d-pre78", "d-credit"];
function readDeal() {
  const o = { mode: dealMode };
  DEAL_IDS.forEach((id) => {
    const el = $(id);
    o[id.slice(2)] = STR_IDS.includes(id) ? el.value : +el.value || 0;
  });
  const c = refPlace();
  o.rcInfo = c && c.isZip ? c.rcInfo : null;
  o.rcAuto = rcApplies(o.rcInfo, Math.max(1, o.units));
  o.comps = COMPS.map((x) => ({ ...x }));
  return o;
}
function writeDeal(o) {
  setMode(o.mode);
  DEAL_IDS.forEach((id) => {
    const k = id.slice(2);
    if (o[k] !== undefined) $(id).value = o[k];
  });
  if (o.fees !== undefined) $("d-fees").dataset.manual = "1";
  COMPS = Array.isArray(o.comps) ? o.comps.map((x) => ({ ...x })) : [];
  renderCompTable();
}
// NJ town rental costs: registration (~$100/unit/yr), CO / turnover inspection (~$100 per turnover ≈ $40/unit/yr), lead-safe inspection every 3 yrs or at turnover (~$250 ≈ $85/unit/yr) for pre-1978 buildings
function feeAuto() {
  const u = Math.max(1, +$("d-units").value || 1),
    rented = dealMode === "househack" ? Math.max(0, u - 1) : u,
    str = dealMode === "str";
  const lead = $("d-pre78").value === "yes" ? 85 : 0;
  return str ? 100 + lead : rented * (100 + 40 + lead);
}
function syncFees() {
  if (!$("d-fees").dataset.manual) $("d-fees").value = feeAuto();
}

// Core: returns year-1 operating picture + financing for a given input set
function computeDeal(d) {
  d = {
    fed: 24,
    nj: 6.37,
    land: 30,
    pl: "no",
    beds: 2,
    loan: "fha",
    mi: 0.55,
    uf: 1.75,
    myrent: 2200,
    rc: "auto",
    rccap: 3,
    rcAuto: false,
    assess: 0,
    gen: 0,
    fz: "no",
    flood: 0,
    pre78: "yes",
    fees: 0,
    term: 30,
    term2: 30,
    ...d,
  };
  d.term = clamp(Math.round(d.term) || 30, 5, 40);
  d.term2 = clamp(Math.round(d.term2) || 30, 5, 40);
  const m = d.mode,
    r = { mode: m };
  const units = Math.max(1, d.units);
  // property tax: assessed value × town general rate when known, otherwise value × effective rate
  const useAssess = d.assess > 0 && d.gen > 0;
  const taxYr = (v) => (useAssess ? (d.assess * d.gen) / 100 : (v * d.tax) / 100);
  r.taxSrc = useAssess ? "assessment" : "rate";
  r.flood = d.flood / 12;
  r.fees = d.fees / 12;
  if (m === "flip") {
    const hmLoan = ((d.price + d.rehab) * d.hmltv) / 100;
    const monthlyHold =
      taxYr(d.price) / 12 + d.ins / 12 + d.flood / 12 + d.util + (hmLoan * d.hmrate) / 100 / 12;
    const hold = monthlyHold * d.months;
    const closing = (d.price * d.close) / 100;
    const sale = (d.arv * d.sellc) / 100 + njRTF(d.arv) + njGradFee(d.arv);
    const profit = d.arv - d.price - d.rehab - closing - hold - sale;
    const cashIn = d.price + d.rehab + closing + hold - hmLoan;
    const roi = profit / cashIn;
    Object.assign(r, {
      hmLoan,
      monthlyHold,
      hold,
      closing,
      sale,
      profit,
      cashIn,
      roi,
      annROI: Math.pow(Math.max(0, 1 + roi), 12 / Math.max(1, d.months)) - 1,
      rule70: d.arv * 0.7 - d.rehab,
      allIn: d.price + d.rehab + closing + hold,
    });
    return r;
  }
  // revenue
  let gross;
  if (m === "str") {
    const nights = (365 * d.occ) / 100,
      stays = nights / Math.max(1, d.stay);
    r.nights = nights;
    r.stays = stays;
    gross = (d.adr * nights + d.cfee * stays) / 12;
    r.strCosts = (d.ccost * stays) / 12 + gross * 0.03 + d.supp; // cleaning + platform fee + supplies
    r.vacancy = 0;
  } else {
    gross = units * d.rent;
    r.vacancy = (gross * d.vac) / 100;
    r.strCosts = 0;
  }
  const fixUp = m === "rental" || m === "househack" ? Math.max(0, d.repairs || 0) : 0; // repairs paid in cash before renting
  const value =
    m === "brrrr"
      ? d.arv
      : (fixUp > 0 || m === "rental" || m === "househack") && (d.rarv || 0) > d.price
        ? d.rarv
        : d.price;
  r.fixUp = fixUp;
  const eff = gross - r.vacancy;
  r.gross = gross;
  r.eff = eff;
  r.value = value;
  r.taxes = taxYr(value) / 12;
  r.ins = d.ins / 12;
  r.hoa = d.hoa;
  r.util = d.util;
  r.maint = (gross * d.maint) / 100;
  r.mgmt = (eff * d.mg) / 100;
  r.opex = r.taxes + r.ins + r.hoa + r.util + r.maint + r.mgmt + r.strCosts + r.flood + r.fees;
  r.noi = eff - r.opex;
  if (m === "brrrr") {
    const hmLoan = ((d.price + d.rehab) * d.hmltv) / 100;
    const closing = (d.price * d.close) / 100;
    const monthlyHold =
      taxYr(d.price) / 12 + d.ins / 12 + d.flood / 12 + d.util + (hmLoan * d.hmrate) / 100 / 12;
    const hold = monthlyHold * d.months;
    const cashInitial = d.price + d.rehab + closing + hold - hmLoan;
    const refiLoan = (d.arv * d.refiltv) / 100,
      refiClose = refiLoan * 0.02;
    const cashOut = refiLoan - refiClose - hmLoan;
    const cashLeft = cashInitial - cashOut;
    Object.assign(r, { hmLoan, closing, hold, cashInitial, refiLoan, refiClose, cashOut, cashLeft });
    r.loan = refiLoan;
    r.rate = d.refirate;
    r.cashIn = Math.max(cashLeft, 1);
    r.trueCashIn = cashLeft;
  } else if (m === "househack") {
    const base = d.price * (1 - d.down / 100);
    r.baseLoan = base;
    r.loan = base * (1 + d.uf / 100);
    r.rate = d.rate;
    r.mi = (base * d.mi) / 100 / 12;
    r.cashIn = (d.price * d.down) / 100 + (d.price * d.close) / 100 + fixUp;
    r.trueCashIn = r.cashIn;
  } else {
    r.loan = d.price * (1 - d.down / 100);
    r.rate = d.rate;
    r.cashIn = (d.price * d.down) / 100 + (d.price * d.close) / 100 + fixUp;
    r.trueCashIn = r.cashIn;
  }
  r.term = m === "brrrr" ? d.term2 : d.term;
  r.pi = pmt(r.loan, r.rate, r.term);
  r.debt = r.pi + (r.mi || 0);
  r.cf = r.noi - r.debt;
  if (m === "househack") {
    // while you live there: only the other units are rented
    const rentedEff = Math.max(0, units - 1) * d.rent * (1 - d.vac / 100);
    r.rentedEff = rentedEff;
    r.ownOpex = r.taxes + r.ins + r.hoa + r.util + r.flood + r.fees + r.maint + (rentedEff * d.mg) / 100;
    r.hhCost = r.ownOpex + r.debt - rentedEff;
    r.hhSave = d.myrent - r.hhCost;
    r.piti = r.pi + (r.mi || 0) + r.taxes + r.ins + r.hoa;
    r.selfSuff =
      units >= 3 && d.loan === "fha"
        ? { have: 0.75 * gross, need: r.piti, pass: 0.75 * gross >= r.piti }
        : null;
  }
  r.coc = r.trueCashIn <= 0 ? Infinity : (r.cf * 12) / r.cashIn;
  r.cap = (r.noi * 12) / value;
  r.dscr = r.debt ? r.noi / r.debt : 99;
  r.grm = d.price / (gross * 12);
  r.rentToPrice = gross / d.price;
  r.breakEven = (r.opex - r.mgmt + r.debt) / (gross * (1 - d.mg / 100) || 1); // share of full rent that must be collected to break even: repairs are fixed, management scales with rent collected
  // projection
  r.rcOn = m !== "str" && (d.rc === "yes" || (d.rc === "auto" && d.rcAuto));
  const H = clamp(Math.round(d.hold), 1, 30),
    a = d.appr / 100,
    e = d.expg / 100;
  const g = r.rcOn ? Math.min(d.rentg, d.rccap) / 100 : d.rentg / 100;
  r.g = g;
  const fixed0 = r.taxes + r.ins + r.hoa + r.util + r.flood + r.fees + (m === "str" ? d.supp : 0);
  const varPct = m === "str" ? d.maint / 100 + 0.03 : d.maint / 100;
  // income-tax model
  const ordRate = (d.fed + d.nj) / 100;
  const costBasis = (m === "brrrr" ? d.price + d.rehab : d.price + fixUp) + (d.price * d.close) / 100;
  r.dep = (costBasis * (1 - d.land / 100)) / 27.5;
  const years = [];
  let cum = 0,
    cumAT = 0,
    suspended = 0,
    depTaken = 0,
    prevBal = r.loan,
    cumPrinc = 0,
    cumInt = 0,
    prevVal = value;
  r.value0 = value;
  for (let y = 1; y <= H; y++) {
    const occ = m === "househack" && y === 1 ? Math.max(0, units - 1) / units : 1; // year 1: you live in one unit
    const gFull = gross * Math.pow(1 + g, y - 1),
      gy = gFull * occ;
    const vac = m === "str" ? 0 : (gy * d.vac) / 100;
    const effy = gy - vac;
    const cleaning = m === "str" ? ((d.ccost * r.stays) / 12) * Math.pow(1 + e, y - 1) : 0;
    const opy = fixed0 * Math.pow(1 + e, y - 1) + gFull * varPct + (effy * d.mg) / 100 + cleaning;
    const payFrac = clamp((r.term * 12 - 12 * (y - 1)) / 12, 0, 1); // share of this year the loan is still being paid
    const noiy = effy - opy,
      cfy = (noiy - r.debt * payFrac) * 12;
    const saved = occ < 1 ? d.myrent * 12 : 0; // rent you no longer pay elsewhere
    cum += cfy + saved;
    const val = value * Math.pow(1 + a, y),
      bal = balanceAfter(r.loan, r.rate, r.term, 12 * y);
    const princ = prevBal - bal,
      interest = (r.pi + (r.mi || 0)) * 12 * payFrac - princ;
    prevBal = bal;
    cumPrinc += princ;
    cumInt += interest;
    const apprY = val - prevVal;
    prevVal = val;
    const depY = (y <= 27 ? r.dep : 0) * occ;
    depTaken += depY;
    let taxable = noiy * 12 - interest * occ - depY,
      tax;
    if (taxable < 0 && d.pl !== "yes") {
      suspended += -taxable;
      tax = 0;
    } else if (taxable > 0 && suspended > 0) {
      const use = Math.min(suspended, taxable);
      suspended -= use;
      tax = (taxable - use) * ordRate;
    } else tax = taxable * ordRate; // negative = tax savings against other income
    const atcf = cfy - tax;
    cumAT += atcf;
    const saleCost = (val * d.sellc) / 100 + njRTF(val) + njGradFee(val);
    years.push({
      y,
      rent: gy * 12,
      noi: noiy * 12,
      cf: cfy,
      saved,
      cum,
      val,
      bal,
      equity: val - bal,
      net: val - bal - saleCost,
      saleCost,
      interest,
      taxable,
      tax,
      atcf,
      cumAT,
      princ,
      cumPrinc,
      cumInt,
      apprY,
      paidPct: r.loan > 0 ? 1 - bal / r.loan : 1,
      profit: cum + (val - bal - saleCost) - r.trueCashIn,
    });
  }
  const last = years[H - 1];
  // tax at sale
  const adjBasis = costBasis - depTaken;
  const gain = Math.max(0, last.val - last.saleCost - adjBasis - suspended);
  const recap = Math.min(depTaken, gain);
  r.saleTax = recap * (0.25 + d.nj / 100) + (gain - recap) * (0.15 + d.nj / 100);
  r.netAfterTax = last.net - r.saleTax;
  const flows = [-r.trueCashIn, ...years.map((yr, i) => yr.cf + yr.saved + (i === H - 1 ? last.net : 0))];
  const flowsAT = [
    -r.trueCashIn,
    ...years.map((yr, i) => yr.atcf + yr.saved + (i === H - 1 ? r.netAfterTax : 0)),
  ];
  r.years = years;
  r.H = H;
  r.irr = r.trueCashIn > 0 ? irr(flows) : NaN;
  r.irrAT = r.trueCashIn > 0 ? irr(flowsAT) : NaN;
  r.y1 = years[0];
  const savedAll = years.reduce((s, y) => s + y.saved, 0);
  r.profitAT = last.cumAT + savedAll + r.netAfterTax - r.trueCashIn;
  r.profit = last.cum + last.net - r.trueCashIn;
  r.multiple = r.trueCashIn > 0 ? (last.cum + last.net) / r.trueCashIn : Infinity;
  r.ppd = principalPaid(r.loan, r.rate, r.term, 12);
  r.totRet = (r.cf * 12 + value * a + r.ppd) / r.cashIn;
  return r;
}

function setMode(m) {
  dealMode = m;
  if ($("modeHelp")) $("modeHelp").textContent = MODE_HELP[m] || "";
  document.querySelectorAll("#dealMode button").forEach((b) => b.classList.toggle("on", b.dataset.m === m));
  document.querySelectorAll("#v-deal .mode-only").forEach((el) => {
    el.style.display = el.dataset.modes.split(" ").includes(m)
      ? el.classList.contains("grid")
        ? "grid"
        : "block"
      : "none";
  });
}
const gLabel = (l) => {
  if (G_LABELS[l]) return G_LABELS[l];
  if (/^IRR/.test(l)) return "irr";
  if (/^Total profit/.test(l)) return "totret";
  if (/^Cash needed|^Cash left/.test(l)) return "coc";
  if (/cash-on-cash/i.test(l)) return "coc";
  return null;
};
// one-line plain-English meaning, shown under a number in "Explain as I go" mode
const PLAIN = [
  [
    /^Monthly payment/,
    "Everything you pay each month to own it: the loan, property tax, insurance, mortgage insurance and any HOA.",
  ],
  [
    /^PMI/,
    "Insurance that protects the lender when you put down less than 20% (conventional) or on any FHA loan.",
  ],
  [/^Down payment/, "The part of the price you pay up front instead of borrowing."],
  [/^Closing costs/, "Lender, title, legal and other fees paid when you buy."],
  [/^Monthly cash flow/, "What's left each month after every bill and the mortgage."],
  [/^Cash-on-cash after/, "Yearly cash flow after you move out ÷ the cash you put in."],
  [/^Cash-on-cash/, "Yearly cash flow ÷ the cash you put in. 8%+ is solid."],
  [/^Cap rate/, "Yearly return if you'd paid all cash. Compares buildings fairly."],
  [/^DSCR/, "Rent left after costs ÷ the mortgage. Lenders want 1.25 or more."],
  [/^IRR/, "Average yearly return over the whole time you own it, sale included."],
  [/^After-tax IRR/, "The same yearly return after income taxes."],
  [/^Total profit/, "Everything you'd make by the sale, minus the cash you put in."],
  [
    /^Cash needed|^Cash left in deal/,
    "Down payment plus closing costs, plus any repairs you pay for up front — what you need in the bank.",
  ],
  [/^NOI/, "Rent minus costs, before the mortgage."],
  [/^Mortgage/, "Monthly loan payment (principal + interest)."],
  [/^Break-even occupancy/, "How full it must be just to cover the bills."],
  [/^Rent-to-price/, "Monthly rent ÷ price. The classic target is 1%."],
  [/^Net profit/, "What you keep after you sell and pay every cost."],
  [/^ROI on cash/, "Profit ÷ the cash you put in."],
  [/^Your cost to live there/, "Your share of the mortgage and bills after tenants pay rent."],
  [/^Cash flow after you move out/, "What it earns once every unit, including yours, is rented."],
  [/^FHA self-sufficiency/, "FHA's rule for 3–4 unit buildings: 75% of rents must cover the payment."],
  [/^Gross revenue/, "All rent or booking income before any costs."],
  [/^Holding costs/, "Loan interest, taxes and bills while you renovate."],
  [/^70% rule/, "Classic flip limit: 70% of resale value minus repairs."],
];
const plainFor = (l) => {
  const p = PLAIN.find(([re]) => re.test(l));
  return p ? p[1] : "";
};
const S = (l, val, cls = "", sub = "") =>
  `<div class="stat"><div class="l">${l}${gLabel(l) ? gq(gLabel(l)) : ""}</div><div class="v ${cls}">${val}</div>${sub ? `<div class="note">${sub}</div>` : ""}${plainFor(l) ? `<div class="plain">${plainFor(l)}</div>` : ""}</div>`;
const MODE_HELP = {
  own: "Buying a home to live in. See the full monthly payment, whether it fits your income, the cash you need up front, and what happens if costs rise.",
  rental:
    "Buy a home, rent it to a tenant for the long term, and keep what's left after the mortgage and bills.",
  househack:
    "Live in one unit of a 2–4 family home and rent out the others. It needs the smallest down payment.",
  brrrr: "Buy a fixer-upper, renovate it, rent it out, then refinance to pull most of your cash back out.",
  flip: "Buy a fixer-upper, renovate it and sell it within months for a profit.",
  str: "Rent it by the night on Airbnb or Vrbo. More income, more work, and many NJ towns limit it.",
};
const STRAT_HELP = {
  cashflow: "Ranks places by monthly income first — good if you want the rent to pay you now.",
  balanced: "Weighs monthly income, long-term growth, safety and livability evenly. A good place to start.",
  appreciation: "Favors places where values grow fastest, even if the rent barely covers costs.",
  househack: "For living in the property: favors 2–4 family homes with a low owner-occupant down payment.",
};
const GRADE_WORD = {
  A: "Well above benchmarks",
  B: "Above benchmarks",
  C: "Near benchmarks",
  D: "Below benchmarks",
  F: "Doesn't meet benchmarks at this price",
};
function renderSummary(d, r, g) {
  const M = (v) => fmt$(Math.abs(v));
  let story = "",
    rows = [],
    left,
    leftLabel = "You keep / mo";
  if (d.mode === "flip") {
    const other = r.closing + r.hold;
    story = `You'd buy for <b>${fmt$(d.price)}</b>, spend <b>${fmt$(d.rehab)}</b> fixing it up and about ${fmt$(other)} on closing, loan interest and bills, then sell for <b>${fmt$(d.arv)}</b>. After ${fmt$(r.sale)} in agent and NJ transfer fees you'd ${r.profit >= 0 ? `<b>keep ${M(r.profit)}</b>` : `<b>lose ${M(r.profit)}</b>`}, using ${fmt$(r.cashIn)} of your own cash.`;
    const max = Math.max(d.arv, d.price + d.rehab + other + r.sale);
    rows = [
      ["Sale price", [[d.arv, "var(--accent)"]], d.arv, max],
      [
        "Your costs",
        [
          [d.price, "var(--harbor)"],
          [d.rehab, "var(--bar2)"],
          [other + r.sale, "var(--slate)"],
        ],
        d.price + d.rehab + other + r.sale,
        max,
      ],
    ];
    left = r.profit;
    leftLabel = "Profit";
  } else if (d.mode === "househack") {
    const u = Math.max(1, d.units),
      inn = r.rentedEff,
      outC = r.ownOpex,
      outM = r.debt;
    story = `While you live there, ${u - 1 === 1 ? "the other unit brings" : `the other ${u - 1} units bring`} in about <b>${fmt$(inn)}</b> a month. ${r.hhCost > 0 ? `The mortgage (${fmt$(outM)}) and bills (${fmt$(outC)}) come to more than that, so your own cost to live there is <b>${fmt$(r.hhCost)}</b> a month` : `That covers the mortgage (${fmt$(outM)}) and bills (${fmt$(outC)}) with <b>${fmt$(-r.hhCost)}</b> to spare, so you'd live there for free`} — ${r.hhSave >= 0 ? `<b>${fmt$(r.hhSave)} less</b> than` : `<b>${M(r.hhSave)} more</b> than`} the ${fmt$(d.myrent)} you pay now. Once you move out and rent your unit too, it would ${r.cf >= 0 ? `earn <b>${fmt$(r.cf)}</b>` : `lose <b>${M(r.cf)}</b>`} a month. You'd need <b>${fmt$(r.cashIn)}</b> up front.`;
    const max = Math.max(inn, outC + outM);
    rows = [
      ["Rent coming in", [[inn, "var(--accent)"]], inn, max],
      [
        "Going out",
        [
          [outC, "var(--slate)"],
          [outM, "var(--harbor)"],
        ],
        outC + outM,
        max,
      ],
    ];
    left = -r.hhCost;
    leftLabel = "Your cost / mo";
  } else {
    const inn = r.eff,
      outC = r.opex,
      outM = r.debt,
      who = d.mode === "str" ? "Guests" : "Tenants";
    story = `${who} would pay about <b>${fmt$(r.gross)}</b> a month${d.mode === "str" ? " averaged over the year" : ` (${fmt$(inn)} after allowing for empty months)`}. Property tax, insurance, repairs and other bills take <b>${fmt$(outC)}</b>, and the mortgage takes <b>${fmt$(outM)}</b>. That ${r.cf >= 0 ? `leaves you <b>${fmt$(r.cf)} a month</b>` : `leaves you <b>${M(r.cf)} a month short</b> — money you'd pay from your own pocket`}.`;
    const cashTxt =
      d.mode === "brrrr"
        ? r.trueCashIn <= 0
          ? `After the refinance you'd get all your cash back out (${fmt$(-r.trueCashIn)} extra).`
          : `After the refinance, <b>${fmt$(r.trueCashIn)}</b> of your cash stays in the deal.`
        : `You'd need <b>${fmt$(r.cashIn)}</b> up front for the down payment and closing costs${r.fixUp > 0 ? `, plus ${fmt$(r.fixUp)} for repairs` : ""}.`;
    const ret = isNaN(r.irr)
      ? ""
      : ` Counting rent, the loan being paid down, rising value and selling after ${r.H} years, that works out to about <b>${pct(r.irr)} a year</b>${r.irr >= 0.1 ? ", which is a solid return" : r.irr >= 0.05 ? ", a modest return" : ", which is weak — a savings account may do better"}.`;
    story += ` ${cashTxt}${ret}`;
    const max = Math.max(inn, outC + outM);
    rows = [
      [d.mode === "str" ? "Bookings in" : "Rent coming in", [[inn, "var(--accent)"]], inn, max],
      [
        "Going out",
        [
          [outC, "var(--slate)"],
          [outM, "var(--harbor)"],
        ],
        outC + outM,
        max,
      ],
    ];
    left = r.cf;
  }
  const bar = ([lab, segs, tot, max]) =>
    `<div class="fr"><span>${lab}</span><div class="trk">${segs.map(([v, c]) => `<i style="width:${(Math.max(0, v) / (max || 1)) * 100}%;background:${c}"></i>`).join("")}</div><span>${fmt$(tot)}</span></div>`;
  const key =
    d.mode === "flip"
      ? [
          ["var(--harbor)", "Purchase"],
          ["var(--bar2)", "Repairs"],
          ["var(--slate)", "Closing, holding & selling"],
        ]
      : [
          ["var(--slate)", "Taxes, insurance, repairs & bills"],
          ["var(--harbor)", "Mortgage"],
        ];
  $("dealSummary").innerHTML = `<div class="summary">
    <div class="plate g-${g.grade}" role="img" aria-label="Deal grade ${g.grade}"><small>DEAL GRADE</small><b>${g.grade}</b><em>Garden State</em></div>
    <div><div class="gword">${GRADE_WORD[g.grade]}</div><div class="why">${g.why}</div><p class="story">${story}</p></div>
  </div>
  <div class="flow">${rows.map(bar).join("")}
    <div class="fr left"><span>${leftLabel}</span><div></div><span class="${left >= 0 ? "good" : "bad"}">${left < 0 ? "−" : ""}${fmt$(Math.abs(left))}</span></div></div>
  <div class="flowkey">${key.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join("")}</div>`;
}
