// 14-lookups.js: Listing auto-fill, address lookup, the live NJ tax-record search, comp-check links.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= LISTING AUTO-FILL =================
const WORDNUM = { two: 2, three: 3, four: 4 };
function parseListing(t) {
  const o = {},
    n = (x) => +String(x).replace(/[^0-9.]/g, "");
  let m;
  if ((m = t.match(/(?:list(?:ing)?\s*price|asking(?:\s*price)?|price)\s*[:\-]?\s*\$\s?([\d,]{5,})/i)))
    o.price = n(m[1]);
  if (!o.price) {
    for (const mm of t.matchAll(/\$\s?(\d{1,3}(?:,\d{3}){1,2})(?!\s*\/\s*mo)/g)) {
      const v = n(mm[1]);
      if (v >= 50000) {
        o.price = v;
        break;
      }
    }
  }
  if ((m = t.match(/\bNJ,?\s+(0[78]\d{3})\b/) || t.match(/\b(0[78]\d{3})\b/))) o.zip = m[1];
  if ((m = t.match(/(\d+)\s*(?:bd|bds|beds?|bedrooms?)\b/i))) o.beds = n(m[1]);
  if ((m = t.match(/(\d+(?:\.\d)?)\s*(?:ba|baths?|bathrooms?)\b/i))) o.baths = n(m[1]);
  if ((m = t.match(/([\d,]{3,6})\s*(?:sq\.?\s*ft|sqft|square\s*feet)/i))) o.sqft = n(m[1]);
  if (
    (m = t.match(
      /(?:annual\s*)?(?:property\s*)?tax(?:es)?(?:\s*(?:amount|bill))?(?:\s*\(?\d{4}\)?)?[^$\n]{0,30}\$\s?([\d,]+)([^\n]{0,14})/i,
    ))
  ) {
    let v = n(m[1]);
    if (/\/\s*mo|month/i.test(m[2])) v *= 12;
    if (v >= 500) o.annualTax = v;
  }
  if (/HOA[^\n]{0,15}(?:none|no\b|\$0\b)/i.test(t)) o.hoa = 0;
  else if ((m = t.match(/HOA(?:\s*(?:dues|fees?))?[^$\n]{0,25}\$\s?([\d,]+)\s*([^\n]{0,12})/i))) {
    let v = n(m[1]);
    if (/yr|year|annual/i.test(m[2])) v = v / 12;
    o.hoa = Math.round(v);
  }
  if (
    (m = t.match(
      /(?:rent\s*zestimate|est(?:imated)?\.?\s*(?:monthly\s*)?rent|rental\s*estimate)[^$\n]{0,25}\$\s?([\d,]+)/i,
    ))
  )
    o.rent = n(m[1]);
  if ((m = t.match(/\b(two|three|four|[2-4])[\s-]*family\b/i)))
    o.units = WORDNUM[m[1].toLowerCase()] || n(m[1]);
  else if (/\bduplex\b/i.test(t)) o.units = 2;
  else if (/\btriplex\b/i.test(t)) o.units = 3;
  else if (/\b(four|quad)plex\b/i.test(t)) o.units = 4;
  else if ((m = t.match(/\b([2-9]|\d{2})\s*(?:residential\s*)?units?\b/i))) o.units = n(m[1]);
  if (!o.units) o.units = 1; // no multi-family wording → single unit
  if (o.beds && o.units > 1) o.beds = Math.max(1, Math.round(o.beds / o.units)); // listings give total beds
  if ((m = t.match(/(?:year\s*)?built\s*(?:in\s*)?[:\-]?\s*((?:18|19|20)\d{2})/i))) o.yearBuilt = n(m[1]);
  if (
    (m = t.match(/(?:tax\s*)?assess(?:ed|ment)(?:\s*value)?(?:\s*\(?\d{4}\)?)?[^$\n]{0,30}\$\s?([\d,]{4,})/i))
  )
    o.assessed = n(m[1]);
  return o;
}
async function aiParse(text, image) {
  if (!inArtifact) return null;
  try {
    const sample = await window.claude.use("sample");
    if (!sample) return null;
    const prompt =
      `Extract facts from this New Jersey real estate listing${image ? " screenshot" : " text"}. Reply with ONLY a JSON object with these keys (use null when the listing does not state it; numbers only, no $ or commas): ` +
      `{"price":list price,"zip":5-digit ZIP,"beds":bedrooms (per unit if multi-family),"baths":number,"sqft":number,"units":number of residential units (1 for single-family/condo),"annualTax":annual property tax in dollars,"hoaMonthly":monthly HOA/condo fee,"rentEstimateMonthly":total monthly rent or rent estimate stated,"yearBuilt":number,"assessedValue":total tax assessed value in dollars,"propertyType":short text}` +
      (text ? `\n\nLISTING:\n${text.slice(0, 12000)}` : "");
    const opts = { modelTier: "quick" };
    if (image) opts.images = [image];
    const v = await sample.json(prompt, opts);
    if (!v || typeof v !== "object") return null;
    return {
      price: v.price,
      zip: v.zip ? String(v.zip).padStart(5, "0") : undefined,
      beds: v.beds,
      baths: v.baths,
      sqft: v.sqft,
      units: v.units,
      annualTax: v.annualTax,
      hoa: v.hoaMonthly,
      rent: v.rentEstimateMonthly,
      yearBuilt: v.yearBuilt,
      assessed: v.assessedValue,
      type: v.propertyType,
    };
  } catch (e) {
    console.warn("sample", e);
    return null;
  }
}
function applyListing(o, msgEl) {
  msgEl = msgEl || $("pasteMsg");
  const got = [],
    miss = [];
  const ok = (v) => v !== null && v !== undefined && v !== "" && !Number.isNaN(+v);
  if (ok(o.zip) && /^0[78]\d{3}$/.test(o.zip)) {
    $("d-zip").value = o.zip;
    $("d-zip").dispatchEvent(new Event("input"));
    got.push("ZIP " + o.zip);
  } else miss.push("ZIP");
  if (ok(o.price) && +o.price >= 20000) {
    $("d-price").value = Math.round(+o.price);
    got.push("price");
  } else miss.push("price");
  if (ok(o.units) && +o.units >= 1) {
    $("d-units").value = Math.round(+o.units);
    got.push(o.units + " unit" + (o.units > 1 ? "s" : ""));
  }
  if (ok(o.beds)) {
    $("d-beds").value = String(clamp(Math.round(+o.beds), 1, 3));
    got.push(o.beds + " bed");
  }
  if (ok(o.annualTax) && ok(o.price) && +o.price > 0) {
    $("d-tax").value = ((+o.annualTax / +o.price) * 100).toFixed(2);
    got.push("actual tax " + fmt$(+o.annualTax) + "/yr");
  } else miss.push("tax (town rate used)");
  if (ok(o.hoa)) {
    $("d-hoa").value = Math.round(+o.hoa);
    got.push("HOA");
  }
  if (ok(o.assessed) && +o.assessed >= 5000) {
    $("d-assess").value = Math.round(+o.assessed);
    got.push("assessed value");
  }
  if (ok(o.sqft) && +o.sqft >= 300) {
    $("d-sqft").value = Math.round(+o.sqft);
    got.push(Math.round(+o.sqft) + " sq ft");
  }
  if (ok(o.yearBuilt)) {
    $("d-pre78").value = +o.yearBuilt < 1978 ? "yes" : "no";
    $("d-yb").value = +o.yearBuilt;
    got.push("built " + o.yearBuilt);
  }
  syncFees();
  if (ok(o.rent) && +o.rent > 300) {
    const u = Math.max(1, +$("d-units").value || 1);
    $("d-rent").value = Math.round(+o.rent / u / 25) * 25;
    got.push("rent estimate");
  } else {
    $("useMarket").click();
    miss.push("rent (filled with the ZIP's typical rent — confirm with comps)");
  }
  if (ok(o.price)) {
    const p = +o.price;
    {
      const rp = refPlace() || {};
      $("d-ins").value =
        Math.round((p * 0.0045 * (rp.isZip ? 1 : 1 + 0.25 * (rp.flood || 0))) / 50) * 50 +
        (rp.isZip ? rp.floodAdd || 0 : 0);
    }
  }
  renderDeal();
  renderComps();
  msgEl.innerHTML = got.length
    ? `<span class="good">Filled: ${got.join(", ")}.</span>${miss.length ? ` Check: ${miss.join(", ")}.` : ""}`
    : "Couldn't find listing details — try copying the whole page.";
  return { got, miss };
}
$("pasteGo").onclick = async () => {
  const t = $("pasteText").value.trim();
  if (!t) {
    $("pasteMsg").textContent = "Paste the listing text first.";
    return;
  }
  $("pasteMsg").textContent = "Reading the listing…";
  const re = parseListing(t);
  const ai = await aiParse(t, null);
  const o = { ...re };
  if (ai) for (const k in ai) if (ai[k] !== null && ai[k] !== undefined) o[k] = ai[k];
  applyListing(o);
};
(async () => {
  // screenshot upload only where Claude can read images (the claude.ai version)
  if (!inArtifact) return;
  try {
    const sample = await window.claude.use("sample");
    if (!sample) return;
    const lim = await sample.limits();
    if (lim && lim.images) $("shotLbl").style.display = "";
  } catch (e) {}
})();
$("shotFile").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  $("pasteMsg").textContent = "Reading the screenshot…";
  const ai = await aiParse("", f);
  e.target.value = "";
  if (ai) applyListing(ai);
  else $("pasteMsg").textContent = "Couldn't read that image — paste the text instead.";
};

// ================= ADDRESS LOOKUP =================
const ADDR_API = (CONFIG.PROPERTY_API || "").trim();
if (ADDR_API) {
  $("addrIntro").textContent =
    "Type the property's address. We look the property up and fill in the price, bedrooms, size, actual property tax, rent estimate and more.";
  $("addrPriv").style.display = "";
  document.querySelectorAll(".pv-lookup").forEach((e) => (e.style.display = ""));
}
const townKey = (n) =>
  String(n || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/\b(township|twp|borough|city|town|village)\b/g, "")
    .replace(/[^a-z ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
function parseAddress(a) {
  const out = { zip: null, town: null, multi: false };
  const other = a.match(/\b(?!0[78]\d{3}\b)\d{5}\b/);
  if (other && !/\b0[78]\d{3}\b/.test(a)) {
    out.zip = other[0];
    return out;
  } // a ZIP outside New Jersey
  const z = a.match(/\b(0[78]\d{3})\b/);
  if (z) {
    out.zip = z[1];
    const p = ZIPP.find((x) => x.zip === out.zip);
    if (p) out.town = p.area;
    return out;
  }
  const parts = a
    .split(",")
    .map((x) => townKey(x.replace(/\bnj\b|new jersey/gi, "")))
    .filter(Boolean)
    .reverse();
  for (const w of parts) {
    const hits = ZIPP.filter((x) => townKey(x.area) === w);
    if (hits.length) {
      out.zip = hits[0].zip;
      out.town = hits[0].area;
      out.multi = hits.length > 1;
      return out;
    }
  }
  // no commas, e.g. "123 Main St Newark NJ": find the longest town name that appears in the text
  const full = " " + townKey(a.replace(/\bnj\b|new jersey/gi, " ")) + " ";
  let best = null;
  for (const x of ZIPP) {
    const k = townKey(x.area);
    if (k.length >= 4 && full.includes(" " + k + " ") && (!best || k.length > townKey(best.area).length))
      best = x;
  }
  if (best) {
    out.zip = best.zip;
    out.town = best.area;
    out.multi = ZIPP.filter((x) => townKey(x.area) === townKey(best.area)).length > 1;
  }
  return out;
}
async function fetchJSON(url, ms) {
  const ctl = new AbortController(),
    t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) {
      const e = new Error("http " + r.status);
      e.status = r.status;
      throw e;
    }
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}
// ---- New Jersey public tax record (NJ Office of GIS parcels joined with MOD-IV), queried straight from the browser
const NJ_PARCELS =
  "https://services2.arcgis.com/XVOqAjTOJ5P6ngMu/ArcGIS/rest/services/Parcels_Composite_NJ_WM/FeatureServer/0/query";
const ST_SUFFIX =
  /^(st|street|ave|av|avenue|rd|road|dr|drive|ln|lane|ct|court|pl|place|blvd|boulevard|ter|terr|terrace|way|hwy|highway|pkwy|parkway|cir|circle|sq|square|aly|row|tpke|turnpike|pike|trl|trail|xing|run|path|walk|plz|plaza)$/;
const ST_DIR = /^(n|s|e|w|ne|nw|se|sw|north|south|east|west|no|so)$/;
const PROP_CLASS = {
  1: "Vacant land",
  2: "Home (1 to 4 families or a condo)",
  "3A": "Farm (with a house)",
  "3B": "Farmland",
  "4A": "Commercial",
  "4B": "Industrial",
  "4C": "Apartment building (5+ units)",
  "15C": "Public property",
  "15D": "Church or charity",
  "15F": "Other exempt property",
};
function parseStreet(a) {
  let first = a.split(",")[0].trim().toUpperCase();
  const hashU = first.match(/#\s*([A-Z0-9-]+)\s*$/);
  if (hashU) first = first.replace(/#\s*[A-Z0-9-]+\s*$/, " UNIT " + hashU[1]); // "#58" -> "UNIT 58"
  first = first.replace(/[.#]/g, " ").replace(/\s+/g, " ").trim();
  const m = first.match(/^(\d+[A-Z]?(?:-\d+[A-Z]?)?)\s+(.*)$/);
  if (!m) return null;
  const unitM = m[2].match(/\b(?:UNIT|APT|APARTMENT|STE|SUITE)\s*([A-Z0-9-]+)$/);
  let words = m[2]
    .replace(/\b(?:UNIT|APT|APARTMENT|STE|SUITE)\s*[A-Z0-9-]+$/, "")
    .trim()
    .split(" ")
    .filter(Boolean);
  // no commas ("12 Oak Ave Montclair NJ 07042"): the street ends at its first suffix word; drop NJ and the ZIP
  words = words.filter((w) => !/^(NJ|N\.J|NEW|JERSEY|\d{5})$/.test(w));
  const sfx = words.findIndex((w, i) => i > 0 && ST_SUFFIX.test(w.toLowerCase()));
  if (sfx > 0) words = words.slice(0, sfx + 1);
  const core = words.filter((w) => !ST_SUFFIX.test(w.toLowerCase()) && !ST_DIR.test(w.toLowerCase()));
  const key = (core.length ? core : words).reduce((x, y) => (y.length > x.length ? y : x), "");
  return { num: m[1], key: key.replace(/'/g, ""), words: core, unit: unitM ? unitM[1] : null };
}
function recDate(d) {
  d = String(d || "");
  if (!/^\d{6}$/.test(d)) return null;
  const y = +d.slice(0, 2),
    mo = +d.slice(2, 4);
  if (!mo || mo > 12) return null;
  return new Date((y > 40 ? 1900 : 2000) + y, mo - 1, 1).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}
async function njRecord(a, pa) {
  const st = parseStreet(a);
  if (!st || st.key.length < 2) return { status: "noparse" };
  // search the ZIP first, then the town, then all of New Jersey
  // fast pass: the house number at the start ("110 GARNER AVE", "110-114 GARNER AVE"). Slow pass, only if needed and only
  // inside the ZIP or town: number at the end of a range ("19--25 PINE GROVE TERR") or condo units ("WEDGEWOOD DRIVE UNIT 58")
  const n = st.num,
    k = st.key,
    u = st.unit ? st.unit.replace(/'/g, "") : null;
  const fast = `(PROP_LOC LIKE '${n} %${k}%' OR PROP_LOC LIKE '${n}-%${k}%')`;
  const slow = `(PROP_LOC LIKE '%-${n} %${k}%'${u ? ` OR PROP_LOC LIKE '%${k}%UNIT ${u}%' OR PROP_LOC LIKE '%${k}%#${u}%'` : ""})`;
  const filters = [];
  if (pa.zip) filters.push(` AND (ZIP5='${pa.zip}' OR ZIP_CODE='${pa.zip}')`);
  const tw = townKey(pa.town || "")
    .toUpperCase()
    .replace(/[^A-Z ]/g, "");
  if (tw.length >= 3) filters.push(` AND MUN_NAME LIKE '%${tw}%'`);
  const local = filters.length > 0;
  if (!local) filters.push(""); // only search all of NJ when no ZIP or town was given
  const passes = local ? [fast, slow] : [fast];
  let rows = [];
  search: for (const pat of passes) {
    for (const f of filters) {
      const p = new URLSearchParams({
        where: pat + f,
        outFields:
          "PROP_LOC,MUN_NAME,COUNTY,PROP_CLASS,NET_VALUE,LAST_YR_TX,BLDG_DESC,YR_CONSTR,SALE_PRICE,DEED_DATE,CALC_ACRE,ZIP5,ZIP_CODE,DWELL",
        returnGeometry: "false",
        resultRecordCount: "60",
        f: "json",
      });
      if (pat === slow && $("addrMsg"))
        $("addrMsg").textContent =
          "Still searching the tax records. Condos and multi-family buildings can take up to 20 seconds…";
      const j = await fetchJSON(NJ_PARCELS + "?" + p, pat === slow ? 20000 : 12000);
      rows = (j.features || []).map((f) => f.attributes).filter((r) => r && r.PROP_LOC);
      if (rows.length) break search;
    }
  }
  if (!rows.length) return { status: "none" };
  const ta = " " + townKey(a) + " ";
  const scored = rows
    .map((r) => {
      let sc = 0;
      const loc = " " + String(r.PROP_LOC).toUpperCase().replace(/[.]/g, " ").replace(/\s+/g, " ") + " ";
      if (pa.zip && (r.ZIP5 === pa.zip || r.ZIP_CODE === pa.zip)) sc += 4;
      const tk = townKey(String(r.MUN_NAME).replace(/\b(TWP|BORO|CITY|TOWN|VILLAGE)\b/gi, ""));
      if (tk && ta.includes(" " + tk + " ")) sc += 4;
      if (pa.town && townKey(pa.town) === tk) sc += 2;
      st.words.forEach((w) => {
        if (loc.includes(" " + w + " ")) sc += 1;
      });
      if (st.unit) sc += loc.includes(" " + st.unit + " ") ? 2 : -1;
      else if (/\b(UNIT|APT|#)\b/.test(loc)) sc -= 1;
      const L = String(r.PROP_LOC).toUpperCase();
      if (L.startsWith(st.num + " ")) sc += 1;
      else {
        const rg = L.match(/^(\d+)[A-Z]?\s*-+\s*(\d+)/);
        if (rg && +st.num >= +rg[1] && +st.num <= +rg[2]) sc += 1;
      }
      return { r, sc };
    })
    .sort((x, y) => y.sc - x.sc);
  const top = scored[0],
    ties = scored.filter((x) => x.sc === top.sc);
  const towns = [...new Set(ties.map((x) => x.r.MUN_NAME))];
  if (towns.length > 1 || (!pa.zip && top.sc < 4 && scored.length > 1))
    return { status: "pick", options: scored.slice(0, 5).map((x) => x.r) };
  return { status: "ok", rec: top.r };
}
function showRecord(r) {
  const box = $("recBox"),
    cls =
      PROP_CLASS[String(r.PROP_CLASS || "").toUpperCase()] ||
      (r.PROP_CLASS ? "Class " + r.PROP_CLASS : "Not listed");
  const sale =
    +r.SALE_PRICE >= 10000
      ? `${fmt$(+r.SALE_PRICE)}${recDate(r.DEED_DATE) ? " (" + recDate(r.DEED_DATE) + ")" : ""}`
      : recDate(r.DEED_DATE)
        ? `Transferred ${recDate(r.DEED_DATE)}, no market sale price recorded`
        : "Not listed";
  const units = +r.DWELL > 0 ? +r.DWELL : (String(r.BLDG_DESC || "").match(/(\d)U\b/) || [])[1] || null;
  const rows = [
    ["Address", `${esc(r.PROP_LOC)}, ${esc(r.MUN_NAME)}`],
    ["Type", esc(cls) + (units > 1 ? ` · ${units} units` : "")],
    ["Tax bill last year", +r.LAST_YR_TX > 0 ? fmt$(Math.round(+r.LAST_YR_TX)) : "Not listed"],
    ["Assessed value", +r.NET_VALUE > 0 ? fmt$(+r.NET_VALUE) : "Not listed"],
    ["Last sale", sale],
    ["Year built", +r.YR_CONSTR > 1700 ? r.YR_CONSTR : "Not listed"],
  ];
  if (+r.CALC_ACRE > 0) rows.push(["Lot size", (+r.CALC_ACRE).toFixed(2) + " acres"]);
  box.innerHTML = `<h4>Public tax record</h4><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl><p class="note" style="margin:8px 0 0">From New Jersey's MOD-IV tax list (NJ Office of GIS). Last year's bill can include the current owner's exemptions, and towns sometimes reassess after a sale, so your bill may differ. We estimate yours from the assessed value and this year's town rate.</p>`;
  box.hidden = false;
}
function showPick(opts) {
  const box = $("recBox");
  box.innerHTML = `<h4>Which property do you mean?</h4><p class="note" style="margin:0">We found more than one match. Pick one, or add the town and ZIP to the address.</p><div class="recpick">${opts.map((r, i) => `<button type="button" data-i="${i}">${esc(r.PROP_LOC)}, ${esc(r.MUN_NAME)}</button>`).join("")}</div>`;
  box.hidden = false;
  box.querySelectorAll("button[data-i]").forEach(
    (b) =>
      (b.onclick = () => {
        const r = opts[+b.dataset.i];
        const z = /^0[78]\d{3}$/.test(r.ZIP5 || "")
          ? r.ZIP5
          : /^0[78]\d{3}$/.test(r.ZIP_CODE || "")
            ? r.ZIP_CODE
            : "";
        $("addrIn").value = `${r.PROP_LOC}, ${String(r.MUN_NAME)
          .replace(/\b(TWP|BORO|CITY)\b/g, "")
          .trim()}, NJ${z ? " " + z : ""}`;
        lookupAddress();
      }),
  );
}
async function lookupAddress() {
  const msg = $("addrMsg"),
    a = $("addrIn").value.trim().replace(/\s+/g, " ");
  if (a.length < 6) {
    msg.textContent = "Type the street address, town and ZIP, like 123 Main St, Newark, NJ 07102.";
    return;
  }
  $("addrGo").disabled = true;
  msg.textContent = "Looking up the property…";
  $("d-sqft").value = 0;
  $("d-assess").value = 0;
  $("d-hoa").value = 0; // clear details left over from a previous address
  try {
    const pa = parseAddress(a);
    let o = {},
      svc = null,
      svcNote = "";
    if (ADDR_API) {
      try {
        const j = await fetchJSON(
          `${ADDR_API}${ADDR_API.includes("?") ? "&" : "?"}address=${encodeURIComponent(a)}`,
          15000,
        );
        if (j && !j.error && (j.price || j.beds || j.sqft || j.annualTax || j.zip)) {
          o = { ...j };
          svc = j;
        } else svcNote = "We couldn't find that exact property in the data service. ";
      } catch (e) {
        svcNote =
          e.status === 429
            ? "The lookup service is busy right now. "
            : e.status === 404
              ? "We couldn't find that exact property in the data service. "
              : "The property lookup didn't respond. ";
      }
    }
    // the property's own public tax record
    let rec = null,
      recNote = "";
    $("recBox").hidden = true;
    $("recBox").innerHTML = "";
    if (!svc) {
      try {
        const rr = await njRecord(a, pa);
        if (rr.status === "ok") rec = rr.rec;
        else if (rr.status === "pick") {
          showPick(rr.options);
          recNote = "We found more than one property with that address. ";
        } else if (rr.status === "none")
          recNote = "We couldn't find that address in New Jersey's tax records. ";
      } catch (e) {
        recNote = "New Jersey's tax-record service didn't respond, so we used town averages. ";
      }
    }
    if (rec) {
      const rz = [rec.ZIP5, rec.ZIP_CODE].find(
        (z) => /^0[78]\d{3}$/.test(z || "") && ZIPP.some((x) => x.zip === z),
      );
      if (!pa.zip && rz) o.zip = rz;
      if (+rec.NET_VALUE >= 5000) o.assessed = +rec.NET_VALUE;
      if (+rec.YR_CONSTR > 1700) o.yearBuilt = +rec.YR_CONSTR;
      const u = +rec.DWELL > 0 ? +rec.DWELL : +((String(rec.BLDG_DESC || "").match(/(\d)U\b/) || [])[1] || 0);
      if (u >= 1 && u <= 4) o.units = u;
    }
    if (!o.zip && pa.zip) o.zip = pa.zip;
    if (!rec && $("recBox").querySelector(".recpick")) {
      msg.innerHTML = "We found that street address in more than one town. Pick the right one below.";
      return;
    }
    if (!o.zip) {
      msg.innerHTML =
        "We couldn't tell which town that is. Add the ZIP code, like <b>123 Main St, Newark, NJ 07102</b>.";
      return;
    }
    if (!/^0[78]\d{3}$/.test(o.zip)) {
      msg.textContent = "That ZIP code isn't in New Jersey.";
      return;
    }
    const place = ZIPP.find((x) => x.zip === o.zip);
    if (!place) {
      msg.textContent = `ZIP ${o.zip} isn't in our New Jersey data yet. Try the paste option.`;
      return;
    }
    const hadPrice = !!(o.price && +o.price >= 20000);
    if (!svc) {
      delete o.price;
    }
    const res = applyListing(o, document.createElement("span"));
    if (rec) {
      if (!(+$("d-gen").value > 0) && +rec.LAST_YR_TX > 0 && +rec.NET_VALUE > 0)
        $("d-gen").value = ((+rec.LAST_YR_TX / +rec.NET_VALUE) * 100).toFixed(3);
      if (+$("d-assess").value > 0 && +$("d-gen").value > 0)
        res.got.push(
          `property tax about ${fmt$(Math.round((+$("d-assess").value * +$("d-gen").value) / 100))}/yr from the tax record`,
        );
      showRecord(rec);
      renderDeal();
    }
    if (AUD === "buyer" && !svc && !(+o.units > 1)) $("d-units").value = 1; // buyers start from a single-family home, not the area's typical 2-unit
    // no real price available: use the area's typical price as a clearly-labelled placeholder
    if (!hadPrice || !svc) {
      const units = Math.max(1, +$("d-units").value || 1),
        t = TYPES.find((x) => x.k === (units >= 2 ? "mf24" : "sfh"));
      try {
        const pr = Math.round(uwCalc(place, t, { ...getF(), strategy: "balanced" }).price / 1000) * 1000;
        $("d-price").value = pr;
        renderDeal();
        renderComps();
      } catch (e) {}
    }
    const parts = [];
    if (svc) {
      parts.push(`<span class="good">Found ${esc(svc.address || a)}.</span> Filled: ${res.got.join(", ")}.`);
      if (hadPrice && svc.priceSource === "listing") parts.push("Price is the current asking price.");
      else if (hadPrice)
        parts.push(
          `<b>The price is an automated estimate${svc.priceSource === "lastSale" ? " (the last sale price)" : ""}, not an asking price.</b> Replace it with the real price.`,
        );
      if (res.miss.length) parts.push(`Check: ${res.miss.join(", ")}.`);
    } else {
      if (rec)
        parts.push(
          `<span class="good">Found ${esc(rec.PROP_LOC)}, ${esc(rec.MUN_NAME)} in the public tax records.</span>`,
        );
      else if (recNote) parts.push(recNote);
      parts.push(
        `${svcNote}<span class="good">${esc(place.area)} ${place.zip}:</span> we filled in the ZIP, the town's tax rate, typical rent and a <b>typical ${esc(fmtK(+$("d-price").value))} price for a ${+$("d-units").value >= 2 ? +$("d-units").value + "-unit building" : "single-family home"} here</b> (change the units below if that's wrong). Replace the price with the real asking price${rec ? ". The tax, assessed value and year built come from the tax record below" : ADDR_API ? "" : ", or paste the listing text below for the details"}.`,
      );
    }
    if (pa.multi)
      parts.push(
        `${esc(pa.town)} has more than one ZIP code. We used ${place.zip}; correct it in the ZIP box if needed.`,
      );
    const zl = a.replace(/[.,#]/g, "").replace(/\s+/g, "-");
    parts.push(
      `<span class="addrlinks"><a href="https://www.zillow.com/homes/${encodeURIComponent(zl)}_rb/" target="_blank" rel="noopener">Find this listing on Zillow ↗</a></span>`,
    );
    msg.innerHTML = parts.join(" ");
  } finally {
    $("addrGo").disabled = false;
  }
}
const esc = (v) =>
  String(v == null ? "" : v).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
$("addrGo").onclick = lookupAddress;
$("addrIn").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    lookupAddress();
  }
});

// ================= COMP-CHECK LINKS =================
function renderComps() {
  const z = $("d-zip").value.trim(),
    cty = $("d-county").value;
  const L = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
  let html = `<b>Check comps before you offer${/^\d{5}$/.test(z) ? ` · ${z}` : ""}:</b><br>`;
  if (/^\d{5}$/.test(z)) {
    html +=
      L(`https://www.zillow.com/${z}/sold/`, "Recent sales (Zillow)") +
      L(`https://www.zillow.com/${z}/rentals/`, "Rentals (Zillow)") +
      L(`https://www.redfin.com/zipcode/${z}/filter/include=sold-6mo`, "Sold in 6 months (Redfin)") +
      L(`https://www.realtor.com/apartments/${z}`, "Rentals (Realtor.com)") +
      L(`https://www.rentometer.com/`, "Rent check (Rentometer)") +
      L(`https://msc.fema.gov/portal/search?AddressQuery=${z}`, "Flood zone (FEMA)");
    const zp = ZIPP.find((x) => x.zip === z);
    if (zp) {
      const m = zp.area.match(/\(([^)]+)\)/),
        town = (m ? m[1] : zp.area)
          .split("/")[0]
          .replace(/\s+(Twp|Township)$/i, "")
          .trim();
      const slug = town
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        cslug = zp.county.toLowerCase().replace(/\s+/g, "-");
      html +=
        `<br><b>Neighborhood checks · ${town}:</b><br>` +
        L(
          `https://www.niche.com/k12/search/best-school-districts/t/${slug}-${cslug}-nj/`,
          "School districts (Niche)",
        ) +
        L(`https://rc.doe.state.nj.us/`, "NJ School Performance Reports") +
        L(`https://www.neighborhoodscout.com/nj/${slug}/crime`, "Crime by neighborhood (NeighborhoodScout)") +
        L(`https://www.nj.gov/dca/codes/offices/landlordtenant.shtml`, "Landlord-tenant rules (NJ DCA)");
    }
  } else {
    const slug = cty.toLowerCase().replace(/\s+/g, "-");
    html +=
      L(`https://www.zillow.com/${slug}-county-nj/sold/`, `Recent sales in ${cty} (Zillow)`) +
      L(`https://www.zillow.com/${slug}-county-nj/rentals/`, `Rentals in ${cty} (Zillow)`) +
      L(`https://www.rentometer.com/`, "Rent check (Rentometer)") +
      `<span class="note"> Enter a ZIP for ZIP-level links.</span>`;
  }
  $("compLinks").innerHTML = html;
}
$("v-deal").addEventListener("input", renderComps);
$("v-deal").addEventListener("change", renderComps);
