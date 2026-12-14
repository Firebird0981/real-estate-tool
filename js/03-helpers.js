// 03-helpers.js: Small helpers and the loan, transfer-fee and IRR math.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= HELPERS =================
const $ = (id) => document.getElementById(id);
// ---- money boxes show thousands separators as you type (1,250,000). The page still reads plain numbers from them.
(function () {
  const IDS = [
    "b-inc",
    "b-debt",
    "b-cash",
    "b-price",
    "f-budget",
    "f-cash",
    "z-max",
    "d-price",
    "d-rent",
    "d-sqft",
    "d-rehab",
    "d-arv",
    "d-inc",
    "d-debt",
    "d-myrent",
    "d-ins",
    "d-hoa",
    "d-assess",
    "d-flood",
    "d-supp",
    "d-util",
    "d-cfee",
    "d-ccost",
    "d-repairs",
    "d-rarv",
    "d-adr",
  ];
  const nat = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  const fmt = (v) => {
    v = String(v == null ? "" : v).replace(/[^0-9.\-]/g, "");
    const neg = v[0] === "-";
    v = v.replace(/-/g, "");
    const i = v.indexOf(".");
    let ip = i < 0 ? v : v.slice(0, i),
      fp = i < 0 ? "" : "." + v.slice(i + 1).replace(/\./g, "");
    return (neg ? "-" : "") + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + fp;
  };
  IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const cur = nat.get.call(el);
    el.type = "text";
    el.inputMode = "decimal";
    el.autocomplete = "off";
    Object.defineProperty(el, "value", {
      configurable: true,
      get() {
        return nat.get.call(this).replace(/,/g, "");
      },
      set(v) {
        nat.set.call(this, fmt(v));
      },
    });
    nat.set.call(el, fmt(cur));
    el.addEventListener("input", () => {
      const raw = nat.get.call(el),
        pos = el.selectionStart == null ? raw.length : el.selectionStart;
      const keep = raw.slice(0, pos).replace(/[^0-9.\-]/g, "").length,
        out = fmt(raw);
      if (out === raw) return;
      nat.set.call(el, out);
      let n = 0,
        np = out.length;
      if (keep === 0) np = 0;
      else
        for (let k = 0; k < out.length; k++) {
          if (/[0-9.\-]/.test(out[k])) n++;
          if (n === keep) {
            np = k + 1;
            break;
          }
        }
      try {
        el.setSelectionRange(np, np);
      } catch (e) {}
    });
  });
})();
const fmt$ = (v) => (v < 0 ? "-" : "") + "$" + Math.round(Math.abs(v)).toLocaleString();
const fmtK = (v) =>
  (v < 0 ? "-" : "") +
  "$" +
  (Math.abs(v) >= 1e6 ? (Math.abs(v) / 1e6).toFixed(2) + "M" : Math.round(Math.abs(v) / 1000) + "k");
const pct = (v, d = 1) => (isFinite(v) ? (v * 100).toFixed(d) + "%" : "∞");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function toast(m) {
  const t = $("toast");
  t.textContent = m;
  t.classList.add("on");
  setTimeout(() => t.classList.remove("on"), 1800);
}
// Monthly mortgage payment (principal + interest) on a fixed-rate loan. ratePct is the yearly rate in percent (6.5 = 6.5%).
function pmt(loan, ratePct, years) {
  const r = ratePct / 100 / 12,
    n = years * 12;
  if (loan <= 0) return 0;
  if (r === 0) return loan / n;
  return (loan * r) / (1 - Math.pow(1 + r, -n));
}
// What is still owed after `months` of payments, found by stepping through each month's interest and principal.
function balanceAfter(loan, ratePct, years, months) {
  const r = ratePct / 100 / 12,
    p = pmt(loan, ratePct, years);
  let bal = loan;
  for (let i = 0; i < months && bal > 0; i++) {
    bal -= p - bal * r;
  }
  return Math.max(0, bal);
}
// Principal repaid over the first `months` months (the loan balance paid down).
function principalPaid(loan, ratePct, years, months) {
  return loan - balanceAfter(loan, ratePct, years, months);
}
// NJ realty transfer fee (seller) — approximate sliding scale; graduated percent fee (seller) on > $1M since 7/10/2025
function njRTF(p) {
  // official NJ Division of Taxation schedule (standard transactions), per $500 of consideration
  const tiers =
    p <= 350000
      ? [
          [150000, 2.0],
          [200000, 3.35],
          [Infinity, 3.9],
        ]
      : [
          [150000, 2.9],
          [200000, 4.25],
          [550000, 4.8],
          [850000, 5.3],
          [1e6, 5.8],
          [Infinity, 6.05],
        ];
  let fee = 0,
    prev = 0;
  for (const [cap, rate] of tiers) {
    if (p > prev) {
      fee += Math.ceil((Math.min(p, cap) - prev) / 500) * rate;
    }
    prev = cap;
  }
  return fee;
}
// NJ extra graduated percent fee on the seller for sales over $1M (tiers in force since 7/10/2025).
function njGradFee(p) {
  return p > 3.5e6
    ? p * 0.035
    : p > 3e6
      ? p * 0.03
      : p > 2.5e6
        ? p * 0.025
        : p > 2e6
          ? p * 0.02
          : p > 1e6
            ? p * 0.01
            : 0;
}
// Internal rate of return per period for a list of cash flows (flows[0] is usually negative). Bisection between -99% and 150%;
// returns NaN when the flows never change sign, so there is no rate to find.
function irr(flows) {
  let lo = -0.99,
    hi = 1.5;
  const npv = (r) => flows.reduce((s, f, i) => s + f / Math.pow(1 + r, i), 0);
  if (npv(lo) * npv(hi) > 0) return NaN;
  for (let i = 0; i < 100; i++) {
    const m = (lo + hi) / 2;
    if (npv(lo) * npv(m) <= 0) hi = m;
    else lo = m;
  }
  return (lo + hi) / 2;
}
// Safety 0-100 = how this place ranks among NJ ZIPs: 65% violent-crime rank + 35% property-crime rank (per 1,000 residents). 50 = typical; 80 = safer than ~80% of ZIPs.
function safety(c) {
  return clamp(
    Math.round(100 * (1 - (0.65 * crimePct(CRJ.V, c.vio) + 0.35 * crimePct(CRJ.P, c.prop)))),
    0,
    100,
  );
}
// the same score restated on the older 0-100 scale, used only where safety feeds the price and vacancy models (keeps those calibrations unchanged)
function safeEq(c) {
  const s = safety(c),
    i = Math.min(99, Math.floor(s));
  return CRJ.QO[i] + (CRJ.QO[i + 1] - CRJ.QO[i]) * (s - i);
}
function afford(c) {
  return clamp(100 - ((c.price / c.inc - 3) / (9 - 3)) * 100, 0, 100);
} // price-to-income
const p2r = (c) => c.price / (c.rent * 12); // price-to-rent ratio
const rentBurden = (c) => (c.rent * 12) / c.inc; // typical rent as share of median household income
function livability(c) {
  const tot = Object.values(LW).reduce((a, b) => a + b, 0) || 1;
  return (
    (LW.safe * safety(c) +
      LW.sch * c.sch * 10 +
      LW.job * c.job * 10 +
      LW.amen * c.amen * 10 +
      LW.afford * afford(c)) /
    tot
  );
}
function grossYield(c) {
  return (c.rent * 1.3 * 12) / (c.price * 0.9);
}
function placeLabel(c) {
  return c.isZip ? `${c.area} ${c.zip} · ${c.county} Co.` : c.town ? `${c.c} (${c.county})` : `${c.c} Co.`;
}
