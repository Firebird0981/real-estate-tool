// 04-underwriting.js: The rental underwriting model (uwCalc, underwrite, confidence, scoring).
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= FIND: UNDERWRITING =================
// Cost and price floors keep cheap markets honest: a $130k house still costs about $1,500 a year to insure and $1,800 to maintain,
// and a 3-family building does not sell for the price of one cheap house.
const FLOORS = {
  sfh: { price: 110000, maint: 1800, ins: 1500, util: 0 },
  condo: { price: 75000, maint: 900, ins: 600, util: 0 },
  mf24: { price: 110000, maint: 1500, ins: 1100, util: 85 }, // per unit; util = owner-paid water, sewer, trash, common electric ($/unit/month)
  mf5: { price: 85000, maint: 1500, ins: 900, util: 110 },
  str: { price: 130000, maint: 2400, ins: 2000, util: 0 },
};
const LONGRUN_APPR = 3.5; // long-run NJ price growth used to calm one-year swings
// Underwriting assumptions used by uwCalc. They are estimates, not advice. Rates and shares are fractions (0.25 = 25%)
// unless the name says otherwise.
const UW = {
  COMMERCIAL_MIN_DOWN: 0.25, // buildings with 5+ units are financed commercially: at least 25% down
  COMMERCIAL_RATE_ADD: 0.75, // ...at a rate this many points above the home-loan rate
  COMMERCIAL_MAX_TERM: 25, // ...and a loan term of at most this many years
  FHA_DOWN: 0.035, // house hack: FHA loan with 3.5% down
  FHA_RATE_DISCOUNT: 0.5, // ...priced about half a point below the conventional rate
  FHA_UPFRONT_MIP: 0.0175, // ...with 1.75% upfront mortgage insurance, added to the loan
  FHA_ANNUAL_MIP: 0.0055, // ...and 0.55% a year mortgage insurance, paid monthly
  HOUSEHACK_SFH_RENT_SHARE: 0.4, // house hack in a single-family home: only about 40% of its rent (a room or basement)
  FLOOD_TOWN_INS_FACTOR: 0.25, // town-level rows: insurance rises 25% for each flood-risk step
  STR_SELF_MGMT_COST: 0.05, // self-managed short-term rental still costs about 5% of income (cleaning, supplies)
  MIN_VACANCY: 0.01, // vacancy never goes below 1%
  SAFETY_NEUTRAL: 55, // safety score at or above this adds no extra vacancy
  SAFETY_MAX_VACANCY: 0.05, // extra vacancy and unpaid rent in the least safe areas
  RENTAL_FEE_PER_UNIT_YR: 225, // $ a year per rented unit: NJ town registration, CO and lead-safe inspections
  CLOSING_COST: 0.03, // closing costs, share of price
  DAY_ONE_RESERVES: 0.015, // day-one repairs and reserves, share of price
  APPR_RECENT_WEIGHT: 0.55, // appreciation estimate: weight on the ZIP's latest one-year change...
  APPR_LONGRUN_WEIGHT: 0.45, // ...and on the long-run NJ average
  APPR_MAX: 6, // yearly appreciation (%) is capped at 6 before the property type's own adjustment
};
const lin = (v, lo, hi) => clamp((v - lo) / (hi - lo), 0, 1) * 100;
// Buildings with several units sell on their rent, not just on what a house nearby is worth. Price = half "home value × a size factor",
// half "a year of market rent × a rent multiple" (7 to 11.5, rising with area safety; 11 is a cap rate near 5.5%). Not checked against real sales.
const grm = (c) => 7 + (4.5 * safeEq(c)) / 100; // rent multiple: about 7 years of rent in the riskiest areas up to 11.5 in the safest (investors demand higher yields where risk is higher)
function modelPrice(c, t) {
  const fl = FLOORS[t.k],
    byValue = c.price * t.pm;
  if (t.k === "mf24" || t.k === "mf5") {
    const byRent = typeRent(c, t, "market") * 12 * grm(c);
    return Math.max(0.5 * byValue + 0.5 * byRent, fl.price * t.units);
  }
  return Math.max(byValue, fl.price * t.units);
}
// One year of numbers for one place (c), property type (t) and set of buyer inputs (f).
// o holds optional stress-test overrides: price, rentMult, rateAdd (points), vacAdd, taxMult, insMult, maintMult.
// Returns monthly figures (gross rent, effective rent, taxes, insurance, maintenance, management, fees, operating
// costs, NOI, debt payment, cash flow), the loan, cash needed up front, and the assumed yearly appreciation.
function uwCalc(c, t, f, o) {
  o = o || {};
  const fl = FLOORS[t.k],
    safe = safeEq(c);
  const price = o.price ?? modelPrice(c, t);
  let gross = typeRent(c, t, f.basis) * (o.rentMult || 1);
  const tM = o.taxMult || 1,
    iM = o.insMult || 1,
    mM = o.maintMult || 1;
  let down = f.down / 100,
    rate = f.rate + (o.rateAdd || 0),
    term = f.term,
    hh = false,
    mipUp = 0,
    mipAnn = 0;
  if (t.k === "mf5") {
    down = Math.max(down, UW.COMMERCIAL_MIN_DOWN);
    rate += UW.COMMERCIAL_RATE_ADD;
    term = Math.min(term, UW.COMMERCIAL_MAX_TERM);
  } // 5+ units are financed with commercial loans
  if (f.strategy === "househack" && (t.k === "mf24" || t.k === "sfh")) {
    hh = true;
    down = UW.FHA_DOWN;
    rate = Math.max(0, f.rate - UW.FHA_RATE_DISCOUNT) + (o.rateAdd || 0);
    mipUp = UW.FHA_UPFRONT_MIP;
    mipAnn = UW.FHA_ANNUAL_MIP;
    // you live in one unit of a 2-4 family, so only the other units pay rent
    gross = t.k === "mf24" ? (gross * (t.units - 1)) / t.units : UW.HOUSEHACK_SFH_RENT_SHARE * gross;
  }
  const flood = c.isZip ? 1 : 1 + UW.FLOOD_TOWN_INS_FACTOR * (c.flood || 0),
    floodAddM = c.isZip ? (c.floodAdd || 0) / 12 : 0;
  const vac = Math.max(
    UW.MIN_VACANCY,
    (o.vacAdd || 0) +
      t.vac +
      (t.k === "str"
        ? 0
        : clamp((UW.SAFETY_NEUTRAL - safe) / UW.SAFETY_NEUTRAL, 0, 1) * UW.SAFETY_MAX_VACANCY +
          (c.vacAdj || 0)),
  ); // extra vacancy and unpaid rent in higher-crime areas
  const eff = gross * (1 - vac);
  const selfMg = (f.mgmt === "self" || hh) && t.self;
  const mgmt = eff * (selfMg ? (t.k === "str" ? UW.STR_SELF_MGMT_COST : 0) : t.mg);
  const taxes = ((price * c.tax) / 100 / 12) * tM;
  const ins = (Math.max(((price * t.ins) / 100) * flood, fl.ins * t.units * flood) / 12) * iM + floodAddM;
  const maint = (Math.max((price * t.maint) / 100, fl.maint * t.units) / 12) * mM;
  const util = fl.util * t.units;
  const other = t.opex ? gross * t.opex : 0;
  const fees =
    (t.k === "str" ? 0 : (hh ? (t.units > 1 ? t.units - 1 : 1) : t.units) * UW.RENTAL_FEE_PER_UNIT_YR) / 12; // NJ town rental registration, CO & lead-safe inspections
  const opex = taxes + ins + maint + mgmt + t.hoa + other + fees + util;
  const noi = eff - opex;
  let loan = price * (1 - down);
  const upfront = loan * mipUp;
  loan += upfront;
  const debt = pmt(loan, rate, term) + (loan * mipAnn) / 12;
  const cf = noi - debt;
  const cashIn = price * (down + UW.CLOSING_COST + UW.DAY_ONE_RESERVES); // down payment + closing + day-one repairs and reserves
  const appr =
    (clamp(UW.APPR_RECENT_WEIGHT * c.appr + UW.APPR_LONGRUN_WEIGHT * LONGRUN_APPR, 0, UW.APPR_MAX) + t.ap) /
    100;
  const ppd = principalPaid(loan, rate, term, 12);
  return {
    price,
    gross,
    eff,
    taxes,
    ins,
    maint,
    mgmt,
    hoa: t.hoa,
    util,
    other,
    fees,
    opex,
    noi,
    loan,
    debt,
    cf,
    cashIn,
    appr,
    ppd,
    hh,
    down,
    rate,
    term,
    vac,
    upfront,
    mipAnn,
  };
}
// How much to trust a row: what is observed versus modeled
function confidence(c, t) {
  const rent = c.isZip ? (c.rentSrc === "zillow" ? 30 : 15) : 22;
  const price = { sfh: 25, condo: 20, mf24: 12, mf5: 6, str: 5 }[t.k];
  const crime = c.isZip ? (c.crimeKind === "t" ? (c.crimeFlag ? 16 : 20) : c.crimeKind === "s" ? 11 : 8) : 10;
  const tax = c.isZip ? (c.taxSrc === "town" ? 20 : 8) : 12;
  let pen = 0;
  if (c.isZip && c.hasAcs) {
    if (t.k === "mf24") pen = c.bld24 < 25 ? 10 : c.bld24 < 80 ? 4 : 0;
    if (t.k === "mf5") pen = c.units5 < 100 ? 10 : c.units5 < 400 ? 4 : 0;
  }
  return Math.max(0, rent + price + crime + tax + 5 - pen);
}
function confWhy(a) {
  const c = a.c,
    t = a.t,
    w = [];
  w.push(
    c.isZip
      ? c.rentSrc === "zillow"
        ? "Rent: observed (Zillow asking rents)"
        : c.rentSrc === "est+acs"
          ? "Rent: modeled from HUD, home values and Census median rent (about 9% average error; 8 in 10 tested ZIPs in " +
            c.county +
            " County within ±" +
            Math.round((RERR[c.county] || RERR_ALL) * 100) +
            "%)"
          : "Rent: modeled from HUD and home values (8 in 10 tested ZIPs in " +
            c.county +
            " County within ±" +
            Math.round((RERR[c.county] || RERR_ALL) * 100) +
            "%)"
      : "Rent: county-level typical",
  );
  w.push(
    {
      sfh: "Price: Zillow typical value × 0.90 for a 3-bedroom house (from Census owner-reported values of NJ houses by bedroom count; 2 bedrooms ≈ 0.77, 4 bedrooms ≈ 1.23)",
      condo: "Price: Zillow typical value × 0.70 (a condo guess)",
      mf24: "Price: modeled from nearby home values and rent (7 to 11.5 years of rent, higher in safer areas), not real sales; could be off 25% or more",
      mf5: "Price: modeled from nearby home values and rent, not real sales; could be off 30% or more",
      str: "Price and income: modeled, with no booking data",
    }[t.k],
  );
  w.push(
    c.isZip
      ? c.crimeKind === "t"
        ? "Crime: this town's police reports, NJ State Police 2023–24" +
          (c.crimeFlag === 1
            ? " (property crime probably inflated by shoppers and visitors)"
            : c.crimeFlag === 2
              ? " (small town, rates swing a lot)"
              : "")
        : c.crimeKind === "s"
          ? "Crime: State Police patrol-area estimate for the county, 2023–24 (this town may differ)"
          : "Crime: county average, 2023–24 (this town may differ a lot)"
      : "Crime: county average",
  );
  w.push(
    c.isZip
      ? c.taxSrc === "town"
        ? "Property tax: this town, NJ Division of Taxation 2025"
        : "Property tax: county average"
      : "Property tax: county average",
  );
  return w;
}
function confLabel(v) {
  return v >= 80 ? "High" : v >= 60 ? "Medium" : "Low";
}
function underwrite(c, t, f) {
  const b = uwCalc(c, t, f);
  const s = uwCalc(c, t, f, { price: b.price, rentMult: 0.92, rateAdd: 1 }); // stress: rents 8% lower, rate 1 point higher
  const sv = uwCalc(c, t, f, {
    price: b.price,
    rentMult: 0.85,
    rateAdd: 2,
    vacAdd: 0.06,
    taxMult: 1 + clamp(Math.max(10, c.taxChg == null ? 0 : c.taxChg), 10, 20) / 100,
    insMult: 1.25,
    maintMult: 1.5,
  }); // bad year: all of it at once; the tax shock is at least this town's own last-year rate increase
  const conf = confidence(c, t),
    safe = safety(c);
  return {
    ...b,
    c,
    t,
    f,
    safe,
    liv: livability(c),
    conf,
    coc: (b.cf * 12) / b.cashIn,
    cocS: (s.cf * 12) / b.cashIn,
    cfS: s.cf,
    cfSev: sv.cf,
    holds: s.cf >= 0,
    cap: (b.noi * 12) / b.price,
    dscr: b.debt ? b.noi / b.debt : 99,
    totRet: (b.cf * 12 + b.price * b.appr + b.ppd) / b.cashIn,
    totNoAppr: (b.cf * 12 + b.ppd) / b.cashIn,
    rentEquiv: typeRent(c, t, "market") / t.units,
  };
}
function breakEvenPrice(a) {
  // highest price at which monthly cash flow is still $0 or better, same rent and financing
  let lo = a.price * 0.1,
    hi = a.price * 1.8;
  if (uwCalc(a.c, a.t, a.f, { price: hi }).cf >= 0) return Infinity;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (uwCalc(a.c, a.t, a.f, { price: m }).cf >= 0) lo = m;
    else hi = m;
  }
  return lo;
}
function breakEvenRent(a) {
  // total monthly rent needed for $0 cash flow at this price
  let lo = 0.2,
    hi = 4;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (uwCalc(a.c, a.t, a.f, { price: a.price, rentMult: m }).cf >= 0) hi = m;
    else lo = m;
  }
  return a.gross * hi;
}
function verdict(a) {
  if (a.hh)
    return a.rentEquiv + a.cf >= 0
      ? { k: "", t: "Cheaper than renting" }
      : { k: "w", t: "Costs more than renting" };
  if (a.cf > 0 && a.dscr >= 1.2 && a.holds) return { k: "", t: "Pays for itself" };
  if (a.cf > 0) return { k: "w", t: "Thin: little cushion" };
  if (a.coc > -0.03) return { k: "w", t: "Close: needs a lower price" };
  return { k: "b", t: "Loses money each month" };
}
function getF() {
  return {
    budget: +$("f-budget").value,
    cash: +$("f-cash").value,
    down: +$("f-down").value,
    rate: +$("f-rate").value,
    term: +$("f-term").value || 30,
    mgmt: $("f-mgmt").value,
    minSafe: +$("f-safe").value,
    noFlood: $("f-flood").value === "yes",
    basis: $("f-basis").value,
    level: $("f-level").value,
    strategy,
  };
}
function scoreAll(f) {
  const all = [];
  (f.level === "zip" ? ZIPP : ALL()).forEach((c) => TYPES.forEach((t) => all.push(underwrite(c, t, f))));
  const w = STRAT[f.strategy];
  all.forEach((a) => {
    let sc;
    const hhOK = a.t.k === "mf24" || a.t.k === "sfh";
    if (f.strategy === "househack") {
      // judged on what living there costs compared with renting a similar place, not on investor returns
      const save = a.rentEquiv + a.cf;
      sc = 0.45 * lin(save, -1500, 1000) + 0.15 * lin(a.cashIn, 120000, 25000) + 0.2 * a.safe + 0.2 * a.liv;
      if (!hhOK) sc *= 0.35;
    } else {
      const cocIn = 0.7 * a.coc + 0.3 * a.cocS; // 30% weight on the stress-test case so fragile deals rank lower
      sc =
        w.coc * lin(cocIn, -0.04, 0.12) +
        w.cap * lin(a.cap, 0.025, 0.075) +
        w.tot * lin(a.totRet, 0, 0.18) +
        w.safe * a.safe +
        w.liv * a.liv;
    }
    if (a.safe < 10) sc *= 0.6;
    else if (a.safe < 23) sc *= 0.8;
    if (a.t.k === "str") sc *= 0.85; // short-term rental income here is modeled, with no booking data and uncertain local rules
    a.suspect = a.cap > 0.095 || (a.gross * 12) / a.price > 0.18; // yields this high usually mean a data mismatch, not a bargain
    if (a.suspect) sc *= 0.7;
    sc *= 0.85 + (0.15 * a.conf) / 100;
    if (
      a.t.k !== "str" &&
      f.strategy !== "househack" &&
      (a.c.isZip ? rcApplies(a.c.rcInfo, a.t.units) : a.c.rc >= 2)
    )
      sc *= 0.95; // rent-control drag
    if (a.c.age55) sc *= 0.6;
    a.score = sc;
    a.fits =
      a.price <= f.budget && a.cashIn <= f.cash && a.safe >= f.minSafe && !(f.noFlood && a.c.flood >= 2);
  });
  return all;
}
