// 02-state.js: App state, rent control, recent sold prices.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= STATE =================
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem("njinv_" + k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("njinv_" + k, JSON.stringify(v));
    } catch (e) {}
  },
};
const clone = (o) => JSON.parse(JSON.stringify(o));
let DATA = store.get("data3", null) || clone(DEFAULTS);
if (DATA.length !== DEFAULTS.length || DATA[0].inc === undefined) DATA = clone(DEFAULTS);
let TOWNS = store.get("towns", []).filter((t) => t.inc !== undefined);
let LW = store.get("lw", { ...LW_DEFAULT });
let SAVED = store.get("saved", []);
let COMPS = []; // sold comps for the deal on screen
let strategy = "balanced",
  dealMode = "rental";
let cmpSel = store.get("cmp", ["Bergen", "Middlesex", "Monmouth"]);
let sortKey = "liv",
  sortDir = -1;
const ALL = () => DATA.concat(TOWNS);
// ZIP-level places: Zillow ZIP value & growth, HUD Small Area FMR, municipal tax rate, NJ State Police town crime.
// ZIP market rent is estimated as county typical rent × (ZIP HUD 2BR ÷ county HUD 2BR).
let ZIPP = [];
// ZIPs dominated by age-restricted (55+) communities: typical values are pulled down by small senior homes many investors cannot rent out
const AGE55 = { "08759": 1, "08757": 1 };
// ---- Rent control (town level) ----
// Towns with a local rent control / rent leveling ordinance: RentCheckMe's April 2026 list of 128 NJ municipalities
// (compiled from the NJ DCA rent control survey), matched to each ZIP's main tax district. Caps and coverage where published;
// otherwise a 3% placeholder. Ordinances change and many exempt small or owner-occupied buildings, so always confirm with the town.
const RC_ZIP = {
  "Atlantic City City|Atlantic": "Atlantic City",
  "Atlantic Highlands Boro|Monmouth": "Atlantic Highlands Borough",
  "Barnegat Twp|Ocean": "Barnegat Township",
  "Bayonne City|Hudson": "Bayonne City",
  "Belleville Twp|Essex": "Belleville Township",
  "Bergenfield Boro|Bergen": "Bergenfield Borough",
  "Bloomfield Twp|Essex": "Bloomfield Township",
  "Camden City|Camden": "Camden City",
  "Cedar Grove Twp|Essex": "Cedar Grove Township",
  "Cherry Hill Twnshp|Camden": "Cherry Hill Township",
  "Cliffside Park Boro|Bergen": "Cliffside Park Borough",
  "Clifton City|Passaic": "Clifton City",
  "Dumont Boro|Bergen": "Dumont Borough",
  "East Brunswick Twp|Middlesex": "East Brunswick Township",
  "East Orange City|Essex": "East Orange City",
  "E Rutherford Boro|Bergen": "East Rutherford Borough",
  "East Windsor Twp|Mercer": "East Windsor Township",
  "Eatontown Boro|Monmouth": "Eatontown Borough",
  "Edgewater Boro|Bergen": "Edgewater Borough",
  "Edison Twp|Middlesex": "Edison Township",
  "Egg Harbor Twp|Atlantic": "Egg Harbor Township",
  "Elizabeth City|Union": "Elizabeth City",
  "Elmwood Park Boro|Bergen": "Elmwood Park Borough",
  "Englewood City|Bergen": "Englewood City",
  "Ewing Twp|Mercer": "Ewing Township",
  "Fairlawn Boro|Bergen": "Fair Lawn Borough",
  "Fairview Boro|Bergen": "Fairview Borough",
  "Fort Lee Boro|Bergen": "Fort Lee Borough",
  "Franklin Boro|Sussex": "Franklin Borough",
  "Franklin Twp|Somerset": "Franklin Township",
  "Freehold Twp|Monmouth": "Freehold Township",
  "Gloucester Twp|Camden": "Gloucester Township",
  "Hackensack City|Bergen": "Hackensack City",
  "Haddon Twp|Camden": "Haddon Township",
  "Hamilton Twp|Mercer": "Hamilton Township",
  "Hammonton Town|Atlantic": "Hammonton Town",
  "Harrison Town|Hudson": "Harrison Town",
  "Hasbrouck Hghts Boro|Bergen": "Hasbrouck Heights Borough",
  "Hazlet Twp|Monmouth": "Hazlet Township",
  "Highland Park Boro|Middlesex": "Highland Park Borough",
  "Hoboken City|Hudson": "Hoboken City",
  "Howell Twp|Monmouth": "Howell Township",
  "Irvington Twp|Essex": "Irvington Township",
  "Jackson Twp|Ocean": "Jackson Township",
  "Jersey City City|Hudson": "Jersey City",
  "Lakewood Twp|Ocean": "Lakewood Township",
  "Lawrence Twp|Mercer": "Lawrence Township",
  "Leonia Boro|Bergen": "Leonia Borough",
  "Linden City|Union": "Linden City",
  "Lindenwold Boro|Camden": "Lindenwold Borough",
  "Little Ferry Boro|Bergen": "Little Ferry Borough",
  "Lyndhurst Twp|Bergen": "Lyndhurst Township",
  "Manchester Twp|Ocean": "Manchester Township",
  "Mantua Twp|Gloucester": "Mantua Township",
  "Maplewood Twp|Essex": "Maplewood Township",
  "Marlboro Twp|Monmouth": "Marlboro Township",
  "Maywood Boro|Bergen": "Maywood Borough",
  "Metuchen Boro|Middlesex": "Metuchen Borough",
  "Middle Twp|Cape May": "Middle Township",
  "Middlesex Boro|Middlesex": "Middlesex Borough",
  "Montclair Twp|Essex": "Montclair Township",
  "Moonachie Boro|Bergen": "Moonachie Borough",
  "Morristown Town|Morris": "Morristown Town",
  "Neptune Twp|Monmouth": "Neptune Township",
  "New Brunswick City|Middlesex": "New Brunswick City",
  "New Milford Boro|Bergen": "New Milford Borough",
  "Newark City|Essex": "Newark City",
  "North Arlington Boro|Bergen": "North Arlington Borough",
  "North Bergen Twp|Hudson": "North Bergen Township",
  "North Brunswick Twp|Middlesex": "North Brunswick Township",
  "Nutley Twp|Essex": "Nutley Township",
  "Old Bridge Twp|Middlesex": "Old Bridge Township",
  "Orange City Twp|Essex": "Orange City",
  "Palisades Park Boro|Bergen": "Palisades Park Borough",
  "Passaic City|Passaic": "Passaic City",
  "Paterson City|Passaic": "Paterson City",
  "Pennsauken Twp|Camden": "Pennsauken Township",
  "Perth Amboy City|Middlesex": "Perth Amboy City",
  "Phillipsburg Town|Warren": "Phillipsburg Town",
  "Piscataway Twp|Middlesex": "Piscataway Township",
  "Pleasantville City|Atlantic": "Pleasantville City",
  "Randolph Twp|Morris": "Randolph Township",
  "Red Bank Boro|Monmouth": "Red Bank Borough",
  "Ridgefield Boro|Bergen": "Ridgefield Borough",
  "Ridgefield Park Village|Bergen": "Ridgefield Park Village",
  "Riveredge Boro|Bergen": "River Edge Borough",
  "Robbinsville Twp|Mercer": "Robbinsville Township",
  "Roseland Boro|Essex": "Roseland Borough",
  "Roselle Boro|Union": "Roselle Borough",
  "Rutherford Boro|Bergen": "Rutherford Borough",
  "Sayreville Boro|Middlesex": "Sayreville Borough",
  "Somerdale Boro|Camden": "Somerdale Borough",
  "South Brunswick Twp|Middlesex": "South Brunswick Township",
  "South Orange Village Twp|Essex": "South Orange Village",
  "Springfield Twp|Union": "Springfield Township",
  "Teaneck Twp|Bergen": "Teaneck Township",
  "Toms River Twp|Ocean": "Toms River Township",
  "Trenton City|Mercer": "Trenton City",
  "Union City City|Hudson": "Union City",
  "Union Twp|Union": "Union Township",
  "Verona Twp|Essex": "Verona Township",
  "Wall Twp|Monmouth": "Wall Township",
  "Wallington Boro|Bergen": "Wallington Borough",
  "Washington Twp|Gloucester": "Washington Township",
  "Wayne Twp|Passaic": "Wayne Township",
  "Weehawken Twp|Hudson": "Weehawken Township",
  "West Caldwell Twp|Essex": "West Caldwell Township",
  "West Deptford Twp|Gloucester": "West Deptford Township",
  "West New York Town|Hudson": "West New York Town",
  "West Orange Twp|Essex": "West Orange Township",
  "Weymouth Twp|Atlantic": "Weymouth Township",
  "Winslow Twp|Camden": "Winslow Township",
  "Woodland Park Boro|Passaic": "Woodland Park Borough",
};
const RC_DETAIL = {
  "Jersey City": { cap: 4, min: 5, rule: "4% or CPI, whichever is less" },
  "Newark City": { cap: 4, min: 3, rule: "CPI, capped at 4%" },
  "Hoboken City": { cap: 5, min: 1, rule: "5% or CPI, whichever is less" },
  "North Bergen Township": { cap: 2.5, min: 1, rule: "2.5% a year" },
  "New Brunswick City": { cap: 2.5, min: 3, rule: "2.5% a year" },
  "East Orange City": { cap: 5, min: 4, rule: "5% a year" },
  "Union City": { cap: 3, min: 4, rule: "3% or CPI (2% for seniors)" },
  "Bayonne City": { cap: 5.5, min: 5, rule: "5.5% or CPI" },
  "West New York Town": { cap: 3, min: null, rule: "flat 3% a year (since Apr 15, 2026)" },
  "Elizabeth City": { cap: 3, min: null, rule: "3% of base rent or $20, whichever is higher" },
  "Paterson City": { cap: 4, min: null, rule: "4% or CPI; owner-occupied 3-family homes exempt" },
  "Highland Park Borough": { cap: 3.55, min: null, rule: "3.55% a year" },
  "Pleasantville City": { cap: 3.4, min: null, rule: "3.4% a year" },
  "Morristown Town": { cap: 5, min: null, rule: "flat 5% a year" },
  "Washington Township": { cap: 4.6, min: 3, rule: "CPI-based (4.6% for Apr 2025–Apr 2026); 3+ units" },
  "Hamilton Township": {
    cap: null,
    min: null,
    legacy: true,
    rule: "repealed in 2002 — only tenancies that began before then are covered",
  },
};
function rcInfo(district, county) {
  const n = RC_ZIP[district + "|" + county];
  if (!n) return null;
  return {
    town: n,
    ...(RC_DETAIL[n] || {
      cap: 3,
      min: null,
      est: true,
      rule: "local cap — often CPI-based, typically 2–5%; check the ordinance",
    }),
  };
}
function rcApplies(info, units) {
  if (!info || info.legacy) return false;
  return units >= (info.min ?? 3);
}
// Rent error bands: for the 258 ZIPs with Zillow rents, the model's estimate was compared with the observed rent.
// Share of ZIPs landing within +/- this much (80th percentile of the absolute error), by county with at least 12 tested ZIPs; all-county value otherwise.
const RERR = {
    Bergen: 0.14,
    Burlington: 0.15,
    Camden: 0.25,
    Essex: 0.11,
    Hudson: 0.12,
    Mercer: 0.1,
    Middlesex: 0.14,
    Monmouth: 0.15,
    Morris: 0.15,
    Ocean: 0.19,
    Passaic: 0.16,
    Union: 0.11,
  },
  RERR_ALL = 0.14;
function rentRange(c) {
  if (!c || !c.isZip || c.rentSrc === "zillow") return null;
  const e = RERR[c.county] || RERR_ALL;
  return { e, lo: Math.round((c.rent * (1 - e)) / 10) * 10, hi: Math.round((c.rent * (1 + e)) / 10) * 10 };
}
function rentNote(c) {
  if (!c || !c.isZip) return "";
  const r = rentRange(c);
  if (r)
    return `<p class="note" style="margin-top:8px"><b>Rent is an estimate here:</b> likely between <b>${fmt$(r.lo)} and ${fmt$(r.hi)}</b> a month (Zillow has no rent index for this ZIP; in testing, 8 in 10 modeled ZIPs in ${c.county} County landed within ±${Math.round(r.e * 100)}%). Check real listings before relying on the middle number.</p>`;
  return `<p class="note" style="margin-top:8px"><b>Rent is Zillow's asking-rent index</b> for the whole ZIP (houses, condos and apartments together). A specific unit can rent well above or below it, so compare it with listings for the same type and size.</p>`;
}
function rentYoyLine(c) {
  const v = c.rentYoY;
  if (v == null) return "";
  if (Math.abs(v) > 12)
    return `Zillow's rent index moved <b>${v > 0 ? "+" : ""}${v}%</b> here in the last year, but a swing that large in one ZIP usually comes from a thin sample of listings, not a real trend. Do not plan around it (typical NJ ZIP: +2.7%).`;
  return `Zillow asking rents here moved <b>${v > 0 ? "+" : ""}${v}%</b> in the last year (typical NJ ZIP: +2.7%).`;
}
// ---- recent sold prices by town (NJ Division of Taxation SR-1A, usable class-2 sales, last 12 months)
const SOLDJ = JSON.parse(document.getElementById("nj-sold").textContent),
  SOLD_MIN = 10;
function soldFor(zip) {
  const code = SOLDJ.zcode[zip],
    v = code && SOLDJ.sold[code];
  return v && v[0] >= SOLD_MIN ? { n: v[0], p: v.slice(1), few: v[0] < 30 } : null;
} // p = [p10,p25,p50,p75,p90]
// A ZIP's typical price is the median of recent sales when its sales district is that one ZIP and has 30+ sales;
// otherwise it stays Zillow's ZIP-level value (a district with several ZIPs would give them all the same number).
function zipPriceInfo(z, cnt) {
  const sd = soldFor(z.zip),
    code = SOLDJ.zcode[z.zip];
  if (sd && sd.n >= 30 && cnt[code] === 1 && sd.p[2] >= 20000)
    return { price: Math.round(sd.p[2] / 1000) * 1000, src: "sold", n: sd.n, p: sd.p };
  return { price: z.value, src: "zillow", n: sd ? sd.n : 0, p: null };
}
function buildZips() {
  const _cnt = {};
  ZIPS.forEach((z) => {
    const k = SOLDJ.zcode[z.zip];
    if (k) _cnt[k] = (_cnt[k] || 0) + 1;
  });
  ZIPP = ZIPS.map((z) => {
    const zp = zipPriceInfo(z, _cnt);
    const c = DATA.find((x) => x.c === z.county);
    // blend HUD's ZIP rent signal with a home-value signal (rents scale ~0.4 power of price), then cap at ±25% of county rent
    // Rent: Zillow's observed asking rent (ZORI) where Zillow publishes it; otherwise a model fitted on the
    // 258 NJ ZIPs that have ZORI (county rent × HUD ZIP-rent ratio^0.51 × value ratio^0.16; median error ≈7.5%).
    const hudRatio = z.hud2 && c.fmr2 ? z.hud2 / c.fmr2 : 1;
    const ratio = clamp(
      Math.exp(-0.02 + 0.508 * Math.log(hudRatio) + 0.164 * Math.log(z.value / c.price)),
      0.7,
      1.35,
    );
    // Census ACS median rent (all tenants) is added to the model; fitted on the same 258 ZIPs, 10-fold cross-validated mean error 9.8% -> 9.3%
    const A = ACS[z.zip] || [],
      aRent = A[1],
      aInc = A[0];
    let estRent = Math.round((c.rent * ratio) / 5) * 5,
      blendRent = false;
    if (!z.zori && aRent) {
      const b = Math.exp(0.8578 + 0.5155 * Math.log(c.rent * ratio) + 0.3923 * Math.log(aRent));
      estRent = Math.round(clamp(b, c.rent * ratio * 0.8, c.rent * ratio * 1.25) / 5) * 5;
      blendRent = true;
    }
    const rentTen = A[3] || 0,
      forRent = A[4] || 0;
    const vacObs = rentTen + forRent >= 150 ? forRent / (rentTen + forRent) : null; // share of rental homes sitting empty and for rent
    const vacShr =
      vacObs == null ? null : (vacObs * (rentTen + forRent) + 0.035 * 300) / (rentTen + forRent + 300); // shrunk toward a 3.5% NJ norm
    const bld24 = Math.round((A[5] || 0) / 2 + (A[6] || 0) / 3.5),
      units5 = (A[7] || 0) + (A[8] || 0) + (A[9] || 0) + (A[10] || 0);
    return {
      ...c,
      c: `${z.zip} ${z.name}`,
      zip: z.zip,
      area: z.name,
      county: c.c,
      isZip: true,
      inc: aInc ? Math.min(aInc, 250000) : c.inc,
      incSrc: aInc ? "zip" : "county",
      vacAdj: vacShr == null ? 0 : clamp(vacShr - 0.035, -0.015, 0.04),
      vacObs,
      hasAcs: !!A.length,
      bld24,
      units5,
      acsRent: aRent || null,
      blendRent,
      taxChg: (() => {
        const h = TAXH[z.zip];
        return h && h[0] > 0 ? +((h[1] / h[0] - 1) * 100).toFixed(1) : null;
      })(),
      price: zp.price,
      priceZ: z.value,
      priceSrc: zp.src,
      soldN: zp.n,
      soldP: zp.p,
      yoy: z.yoy,
      appr: +clamp(0.5 * z.yoy + 0.5 * c.appr, -2, 8).toFixed(1),
      rent: z.zori ? z.zori : estRent,
      rentSrc: z.zori ? "zillow" : blendRent ? "est+acs" : "est",
      rentYoY: z.zoriYoY,
      fmr2: z.hud2,
      fmr3: z.hud3,
      safmr: !!z.safmr,
      tax: z.tax ?? c.tax,
      taxSrc: z.tax != null ? "town" : "county",
      taxDistrict: z.taxDistrict,
      genRate: z.genRate,
      vio: (() => {
        const r = crimeFor(z.zip);
        return r ? r.v : z.vio100k != null ? +(z.vio100k / 100).toFixed(2) : c.vio;
      })(),
      prop: (() => {
        const r = crimeFor(z.zip);
        return r ? r.p : z.prop100k != null ? +(z.prop100k / 100).toFixed(2) : c.prop;
      })(),
      crimeKind: (crimeFor(z.zip) || {}).src || "c",
      crimeFlag: (crimeFor(z.zip) || {}).flag || 0,
      crimeSrc: CR_SRC[(crimeFor(z.zip) || {}).src || "c"],
      age55: !!AGE55[z.zip],
      sch: (schFor(z.zip) || { s: c.sch }).s,
      schD: schFor(z.zip),
      cm: commuteFor(z.zip),
      floodD: floodFor(z.zip, A[11]),
      floodAdd: floodFor(z.zip, A[11]).add,
      flood: floodFor(z.zip, A[11]).level,
      rcInfo: rcInfo(z.taxDistrict, c.c),
      rc: (() => {
        const i = rcInfo(z.taxDistrict, c.c);
        return i && !i.legacy ? 2 : 0;
      })(),
    };
  });
}
const findPlace = (n) => ALL().find((c) => c.c === n) || ZIPP.find((c) => c.c === n || c.zip === n);
let searchLevel = "county";
