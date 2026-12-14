// 10-wiring.js: Navigation and event wiring.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= WIRING =================
function renderAll(data = true) {
  buildZips();
  renderFind();
  renderZips();
  renderCompare();
  fillCountySelects();
  if (data) renderData();
  renderSaved();
}
function fillCountySelects() {
  const cur = $("d-county").value;
  $("d-county").innerHTML = ALL()
    .map((c) => `<option value="${c.c}">${c.town ? c.c + " (" + c.county + ")" : c.c}</option>`)
    .join("");
  $("d-county").value = cur && findPlace(cur) ? cur : "Middlesex";
  if (!$("t-county").options.length)
    $("t-county").innerHTML = DATA.map((c) => `<option>${c.c}</option>`).join("");
}
function syncZipBuyer() {
  if (AUD !== "buyer" || zMaxTouched) return;
  const b = readBuyer(),
    z = $("z-max");
  if (!(b.inc > 0)) {
    z.value = "";
    return;
  }
  const taxes = ZIPP.map((x) => x.tax).sort((x, y) => x - y),
    medTax = taxes[Math.floor(taxes.length / 2)];
  const cp = ownMaxPrice(buyerD({ price: 500000, tax: medTax, flood: 0 }, { ...b, price: 0 }), b.inc / 12);
  z.value = Math.max(50000, Math.floor(cp / 5000) * 5000);
}
function showView(v) {
  try {
    if (window.gsyMarkNav) gsyMarkNav(v === "resources" || v === "data" ? "learn" : v);
  } catch (e) {}
  if (!AUD && (v === "find" || v === "deal" || v === "zips")) setAud("buyer");
  document.body.classList.remove("home");
  try {
    if (window.goatcounter && window.goatcounter.count)
      window.goatcounter.count({ path: "view-" + v, title: "Tab: " + v, event: true });
  } catch (e) {}
  if (v === "zips") {
    try {
      syncZipBuyer();
      renderZips();
    } catch (e) {
      console.warn(e);
    }
  }
  if (v === "deal" && AUD === "buyer") {
    try {
      if (dealMode !== "own") {
        const ob = document.querySelector('#dealMode button[data-m="own"]');
        if (ob) ob.click();
      }
      carryBuyerInputs();
      renderDeal();
    } catch (e) {
      console.warn(e);
    }
  }
  const navV = v === "resources" || v === "data" ? "learn" : v;
  document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x.dataset.v === navV));
  document.querySelectorAll(".helpnav button").forEach((x) => x.classList.toggle("on", x.dataset.v === v));
  document.querySelectorAll("section.view").forEach((s) => s.classList.toggle("on", s.id === "v-" + v));
  try {
    history.replaceState(null, "", "#" + v);
  } catch (e) {}
  document.body.classList.toggle("nf", v !== "find");
  document.body.classList.toggle("on-deal", v === "deal");
  const onTab = document.querySelector("#tabs button.on");
  if (onTab) {
    const T = $("tabs");
    try {
      T.scrollTo({ left: onTab.offsetLeft - (T.clientWidth - onTab.offsetWidth) / 2, behavior: "auto" });
    } catch (e) {}
  }
  if (typeof appStarted !== "undefined" && appStarted && v === "find") {
    const h = document.querySelector("header.top"),
      st = document.querySelector(".sources-strip");
    window.scrollTo({ top: (h ? h.offsetHeight : 0) + (st ? st.offsetHeight : 0) });
  } else window.scrollTo({ top: 0 });
}
document.querySelectorAll("#tabs button, .helpnav button").forEach(
  (b) =>
    (b.onclick = () => {
      if (b.dataset.v === "zips" && AUD !== "investor") {
        location.href = "towns/";
        return;
      }
      showView(b.dataset.v);
    }),
);
if ($("zToInv"))
  $("zToInv").onclick = () => {
    setAud("investor");
    showView("zips");
  };
window.addEventListener("hashchange", () => {
  const h = location.hash.slice(1);
  if ($("v-" + h)) showView(h);
});
document.querySelectorAll("#strategy button").forEach(
  (b) =>
    (b.onclick = () => {
      strategy = b.dataset.s;
      document.querySelectorAll("#strategy button").forEach((x) => x.classList.toggle("on", x === b));
      $("stratHelp").textContent = STRAT_HELP[strategy];
      renderFind();
    }),
);
[
  "f-budget",
  "f-cash",
  "f-down",
  "f-rate",
  "f-term",
  "f-mgmt",
  "f-safe",
  "f-typefilter",
  "f-flood",
  "f-basis",
  "f-level",
].forEach((id) =>
  $(id).addEventListener("input", () => {
    renderFind();
    renderZips();
  }),
);
$("f-typefilter").innerHTML += TYPES.map((t) => `<option value="${t.k}">${t.n}</option>`).join("");
$("placeList").innerHTML = ZIPP.map((z) => `<option value="${z.area} ${z.zip}">`).join("");
const LOANS = {
  fha: { down: 3.5, mi: 0.55, uf: 1.75 },
  conv: { down: 5, mi: 0.6, uf: 0 },
  va: { down: 0, mi: 0, uf: 2.15 },
};
// ---- credit score: extra interest over Freddie Mac's weekly average (which reflects strong-credit borrowers), private
// mortgage insurance at 10% down, and a homeowners-insurance factor. Spreads follow published myFICO / Curinos tables
// (620 vs 760+ is about 1 point); PMI follows NerdWallet / Urban Institute tables; poor credit raises NJ home insurance ~80%.
const CREDIT = {
  760: { conv: 0, gov: 0, pmi: 0.3, ins: 1.0 },
  720: { conv: 0.15, gov: 0, pmi: 0.45, ins: 1.0 },
  680: { conv: 0.35, gov: 0, pmi: 0.8, ins: 1.15 },
  640: { conv: 0.6, gov: 0.125, pmi: 1.31, ins: 1.4 },
  620: { conv: 1.0, gov: 0.25, pmi: 1.5, ins: 1.8 },
};
const creditOf = (v) => CREDIT[v] || CREDIT["720"]; // "Not sure" is treated as 720-759
const rateFor = (loan, credit) =>
  +((NJ.mortgage30 || 7) + (loan === "conv" ? creditOf(credit).conv : creditOf(credit).gov)).toFixed(3);
function miFor(loan, down, credit) {
  if (loan === "fha") return 0.55;
  if (loan === "va") return 0;
  if (down >= 20) return 0;
  const ltv = 100 - down,
    f = ltv > 95 ? 1.3 : ltv > 90 ? 1.15 : ltv > 85 ? 1 : 0.55;
  return +(creditOf(credit).pmi * f).toFixed(2);
}
// homeowners insurance: about 0.40% of the price a year, more at the shore and in older homes, less for new ones
const INS_COUNTY = {
  "Cape May": 1.4,
  Atlantic: 1.35,
  Ocean: 1.25,
  Monmouth: 1.15,
  Essex: 1.15,
  Hudson: 1.1,
  Passaic: 1.1,
  Union: 1.1,
  Camden: 1.05,
};
function insFor(price, county, yearBuilt, credit) {
  let f = INS_COUNTY[county] || 1;
  if (yearBuilt > 1700) {
    const age = new Date().getFullYear() - yearBuilt;
    f *= age < 10 ? 0.75 : age < 40 ? 1 : age < 80 ? 1.1 : 1.2;
  }
  f *= creditOf(credit).ins;
  return Math.max(1200, Math.round((price * 0.004 * f) / 50) * 50);
}
$("d-loan").onchange = () => {
  const L = LOANS[$("d-loan").value];
  $("d-down").value = L.down;
  $("d-mi").value = L.mi;
  $("d-uf").value = L.uf;
  renderDeal();
};
document.querySelectorAll("#dealMode button").forEach(
  (b) =>
    (b.onclick = (ev) => {
      if (ev && ev.isTrusted) dealPicked = true;
      const prev = dealMode;
      setMode(b.dataset.m);
      if (b.dataset.m === "househack") {
        const L = LOANS[$("d-loan").value];
        $("d-down").value = L.down;
        $("d-mi").value = L.mi;
        $("d-uf").value = L.uf;
        $("d-mg").value = 0;
        if (+$("d-units").value < 2) $("d-units").value = 2;
        if (+$("d-rate").value >= 7) $("d-rate").value = Math.max(0, +(+$("d-rate").value - 0.25).toFixed(3));
      } else if (prev === "househack") {
        $("d-down").value = 25;
        if (+$("d-mg").value === 0) $("d-mg").value = 8;
      }
      if (b.dataset.m === "own") {
        const L = LOANS.conv;
        $("d-loan").value = "conv";
        $("d-down").value = 10;
        $("d-mi").value = L.mi;
        $("d-uf").value = L.uf;
        $("d-rate").value = +(NJ.mortgage30 || 7).toFixed(3);
      } else if (prev === "own" && b.dataset.m !== "househack") {
        $("d-down").value = 25;
        $("d-rate").value = +((NJ.mortgage30 || 7) + 0.5).toFixed(3);
        if ($("d-loan").value === "conv") {
        }
      }
      syncFees();
      if (b.dataset.m === "str") {
        $("d-mg").value = 20;
        $("d-maint").value = 6;
        $("d-util").value = 350;
      } else if (+$("d-mg").value === 20) {
        $("d-mg").value = 8;
        $("d-maint").value = 10;
        $("d-util").value = 150;
      }
      if ((b.dataset.m === "brrrr" || b.dataset.m === "flip") && +$("d-arv").value <= +$("d-price").value) {
        const p = +$("d-price").value;
        $("d-rehab").value = Math.round((p * 0.12) / 1000) * 1000;
        $("d-arv").value = Math.round((p * 1.3) / 5000) * 5000;
      }
      renderDeal();
    }),
);
const MANUAL = new Set();
["d-rate", "d-mi", "d-ins", "b-rate"].forEach((id) => {
  const e = $(id);
  if (e)
    e.addEventListener("input", (ev) => {
      if (ev.isTrusted) MANUAL.add(id);
    });
});
function syncLoanDefaults() {
  if (dealMode !== "own" && dealMode !== "househack") return;
  const loan = $("d-loan").value,
    cr = $("d-credit").value,
    down = +$("d-down").value || 0,
    price = +$("d-price").value || 0;
  if (!MANUAL.has("d-rate"))
    $("d-rate").value = rateFor(loan, cr) - (dealMode === "househack" && loan !== "conv" ? 0.25 : 0);
  if (!MANUAL.has("d-mi")) $("d-mi").value = miFor(loan, down, cr);
  if (!MANUAL.has("d-ins") && price > 0) {
    const rp = refPlace() || {},
      county = rp.isZip ? rp.county : rp.c || $("d-county").value;
    $("d-ins").value = insFor(price, county, +$("d-yb").value || 0, cr) + (rp.isZip ? rp.floodAdd || 0 : 0);
  }
}
function syncBuyerRate() {
  if (!MANUAL.has("b-rate")) $("b-rate").value = rateFor($("b-loan").value, $("b-credit").value);
}
try {
  syncBuyerRate();
} catch (e) {}
["b-loan", "b-credit"].forEach((id) =>
  $(id).addEventListener("change", () => {
    syncBuyerRate();
    if (typeof renderBuyer === "function") renderBuyer();
  }),
);
function refPlace() {
  const z = $("d-zip").value.trim();
  return (z.length === 5 && ZIPP.find((p) => p.zip === z)) || findPlace($("d-county").value);
}
$("d-zip").addEventListener("input", () => {
  const z = $("d-zip").value.trim();
  if (z.length !== 5) return;
  const p = ZIPP.find((x) => x.zip === z);
  if (!p) {
    toast("ZIP not in dataset — using county figures");
    return;
  }
  $("d-county").value = p.county;
  $("d-tax").value = p.tax;
  $("d-appr").value = p.appr;
  $("d-gen").value = p.genRate || 0;
  if (p.rcInfo && p.rcInfo.cap) $("d-rccap").value = p.rcInfo.cap;
  renderDeal();
  toast(
    `${p.area}: ${p.tax}% effective tax (${p.taxDistrict}, NJ Taxation 2025) · typical value ${fmtK(p.price)}`,
  );
});
$("d-county").onchange = () => {
  $("d-zip").value = "";
  const c = findPlace($("d-county").value);
  $("d-tax").value = c.tax;
  $("d-appr").value = c.appr;
  $("d-gen").value = 0;
  renderDeal();
};
$("d-fz").onchange = () => {
  const yes = $("d-fz").value === "yes";
  if (yes && !+$("d-flood").value) $("d-flood").value = 1011;
  if (!yes) $("d-flood").value = 0;
  renderDeal();
};
$("d-fees").addEventListener("input", () => {
  $("d-fees").dataset.manual = "1";
});
["d-units", "d-pre78"].forEach((id) =>
  $(id).addEventListener(id === "d-units" ? "input" : "change", () => {
    syncFees();
    renderDeal();
  }),
);
$("d-sqft").addEventListener("input", renderCompCalc);
$("compAdd").onclick = () => {
  COMPS.push({ addr: "", price: 0, sqft: 0, beds: "", date: "" });
  renderCompTable();
};
$("compClear").onclick = () => {
  COMPS = [];
  renderCompTable();
};
$("compGo").onclick = async () => {
  const t = $("compPaste").value.trim();
  if (!t) {
    $("compMsg").textContent = "Paste the sold listings first.";
    return;
  }
  $("compMsg").textContent = "Reading sales…";
  let got = await aiComps(t);
  if (!got || !got.length) got = parseComps(t);
  if (!got.length) {
    $("compMsg").textContent = "Couldn't find sold prices with square footage — add them by hand.";
    return;
  }
  COMPS = COMPS.concat(got).slice(0, 10);
  renderCompTable();
  $("compMsg").innerHTML =
    `<span class="good">Added ${got.length} sale${got.length > 1 ? "s" : ""}.</span> Check each one is a real comparable.`;
};
document.querySelectorAll("#v-deal input").forEach((i) => i.addEventListener("input", renderDeal));
document.querySelectorAll("#v-deal select").forEach((s) => {
  if (s.id !== "d-county") s.addEventListener("change", renderDeal);
});
$("useMarket").onclick = () => {
  const c = refPlace(),
    b = +$("d-beds").value;
  $("d-rent").value = Math.round((c.rent * (b >= 3 ? 1.2 : b <= 1 ? 0.87 : 1.05)) / 25) * 25;
  renderDeal();
};
$("useFMR").onclick = () => {
  const c = refPlace(),
    b = +$("d-beds").value;
  $("d-rent").value = b >= 3 ? c.fmr3 : b <= 1 ? Math.round(c.fmr2 * 0.85) : c.fmr2;
  $("d-vac").value = 3;
  renderDeal();
  toast("HUD FY2027 FMR applied — confirm your housing authority's payment standard");
};
$("saveDeal").onclick = () => {
  const d = readDeal(),
    n = SAVED.length + 1;
  const name = `${{ rental: "Rental", househack: "House hack", brrrr: "BRRRR", flip: "Flip", str: "STR", own: "Home to live in" }[d.mode]} · ${d.zip ? d.zip + " " : ""}${d.county} · ${fmtK(d.price)}`;
  SAVED.push({ name, d, at: Date.now() });
  store.set("saved", SAVED);
  renderSaved();
  toast(d.mode === "own" ? "Saved. See Saved homes, under Homes to live in" : "Saved to My deals");
};
$("copyReport").onclick = () => {
  copyText(summaryFor(readDeal()));
};
$("addTown").onclick = () => {
  const name = $("t-name").value.trim();
  if (!name) {
    toast("Enter a town name");
    return;
  }
  if (findPlace(name)) {
    toast("Already in the list");
    return;
  }
  const base = DATA.find((c) => c.c === $("t-county").value);
  const town = { ...clone(base), c: name, town: true, county: base.c };
  const key = Object.keys(TOWN_CRIME).find(
    (k) => k.toLowerCase() === name.toLowerCase().replace(/ (township|twp\.?|city|borough|town)$/, ""),
  );
  let msg = name + " added with " + base.c + " County numbers — edit them below";
  if (key) {
    const [v, p] = TOWN_CRIME[key];
    town.vio = +(v / 100).toFixed(2);
    if (p != null) town.prop = +(p / 100).toFixed(2);
    town.crimeSrc = "FBI 2024";
    msg = name + " added — crime filled from FBI 2024 data";
  }
  TOWNS.push(town);
  persist();
  $("t-name").value = "";
  renderAll();
  toast(msg);
};
$("resetData").onclick = () => {
  DATA = clone(DEFAULTS);
  LW = { ...LW_DEFAULT };
  persist();
  store.set("lw", LW);
  renderLW();
  renderAll();
  toast("Counties reset");
};

$("updatedLine").textContent =
  `Free, no account · Public data from Zillow, HUD, the Census Bureau, NJ Taxation and the FBI · Updated ${new Date(NJ.updated + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
buildZips();
$("z-county").innerHTML += DATA.map((c) => `<option>${c.c}</option>`).join("");
["z-q", "z-county", "z-type", "z-beds", "z-sort", "z-max"].forEach((id) =>
  $(id).addEventListener("input", () => {
    zShow = 60;
    renderZips();
  }),
);
$("z-sort").addEventListener("change", (e) => {
  if (e.isTrusted) zSortTouched = true;
});
$("z-max").addEventListener("input", (e) => {
  if (e.isTrusted) zMaxTouched = true;
});
$("projAll").onclick = () => {
  PROJ_ALL = !PROJ_ALL;
  if (PROJ_R) renderProjection(PROJ_R);
};
$("badvBtn").onclick = () => {
  const on = document.body.classList.toggle("show-badv");
  $("badvBtn").setAttribute("aria-expanded", on);
  $("badvBtn").textContent = on ? "Fewer loan options ▴" : "More loan options ▾";
};
$("d-price").addEventListener("focus", (e) => {
  if (document.body.classList.contains("deal-empty")) e.target.select();
});
$("d-myrent").addEventListener("input", (e) => {
  if (e.isTrusted) e.target.dataset.t = "1";
});
$("v-deal").addEventListener("input", (e) => {
  if (e.isTrusted && /^(d-price|d-zip|addrIn|pasteText)$/.test(e.target.id)) {
    dealTyped = true;
    syncDealEmpty();
  }
});
$("planToInv").onclick = () => {
  const b = document.querySelector('#dealMode button[data-m="rental"]');
  if (b) b.click();
};
$("z-more").onclick = () => {
  zShow += 60;
  renderZips();
};
