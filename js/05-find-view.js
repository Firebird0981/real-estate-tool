// 05-find-view.js: The investor Find view: ranked rows, filters, row details.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= FIND VIEW =================
let SHORT = store.get("short", []); // shortlist entries: "zip|typeKey" (or "County|typeKey")
const placeId = (c) => (c.isZip ? c.zip : c.c);
function rowListingLinks(c, a) {
  if (!c.isZip) return "";
  const k = a && a.t.k,
    be = a ? breakEvenPrice(a) : Infinity;
  const cap = isFinite(be) && be > 0 ? Math.max(50000, Math.round(be / 10000) * 10000) : null; // search up to the price where cash flow hits $0
  const rf = { sfh: "house", condo: "condo,townhouse", mf24: "multifamily", mf5: "multifamily" }[k],
    rl = {
      sfh: "type-single-family-home",
      condo: "type-condo-townhome",
      mf24: "type-multi-family-home",
      mf5: "type-multi-family-home",
    }[k];
  const rfUrl = rf
    ? `https://www.redfin.com/zipcode/${c.zip}/filter/property-type=${rf}${cap ? `,max-price=${Math.round(cap / 1000)}k` : ""}`
    : `https://www.redfin.com/zipcode/${c.zip}`;
  const reUrl = rl
    ? `https://www.realtor.com/realestateandhomes-search/${c.zip}/${rl}${cap ? `/price-na-${cap}` : ""}`
    : `https://www.realtor.com/realestateandhomes-search/${c.zip}`;
  return `<a href="https://www.zillow.com/homes/${c.zip}_rb/" target="_blank" rel="noopener">Zillow</a> · <a href="${rfUrl}" target="_blank" rel="noopener">Redfin</a> · <a href="${reUrl}" target="_blank" rel="noopener">Realtor.com</a>`;
}
function renderFind() {
  const f = getF();
  $("f-safe-v").textContent = f.minSafe;
  const all = scoreAll(f),
    fit = all.filter((a) => a.fits);
  const hero = TYPES.map((t) => {
    const xs = fit.filter((a) => a.t.k === t.k).sort((a, b) => b.score - a.score),
      top = xs.slice(0, 10);
    return {
      t,
      n: xs.length,
      score: top.length ? median(top.map((a) => a.score)) : null,
      cf: median(top.map((a) => a.cf)),
      coc: median(top.map((a) => a.coc)),
      pays: xs.filter((a) => a.cf > 0 && a.dscr >= 1.2 && a.holds).length,
      best: xs[0],
    };
  }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  const nPlaces = f.level === "zip" ? ZIPP.length : ALL().length;
  const pays = fit.filter((a) => a.cf > 0 && a.dscr >= 1.2 && a.holds && !a.suspect).length,
    pos = fit.filter((a) => a.cf > 0).length;
  const cheaper = fit.filter((a) => a.hh && a.rentEquiv + a.cf >= 0).length,
    hhN = fit.filter((a) => a.hh).length;
  $("reality").innerHTML = fit.length
    ? f.strategy === "househack"
      ? `<b>Reality check:</b> living in one unit with FHA financing (3.5% down), <b>${cheaper}</b> of ${hhN} homes that fit you cost less per month than renting a similar place once the other units' rent is counted. The rest cost more to own than to rent.`
      : `<b>Reality check:</b> at ${f.down}% down and ${f.rate}%, only <b>${pos}</b> of the ${fit.length} place-and-property combinations that fit you make money every month, and <b>${pays}</b> still do after our stress test (rents 8% lower, rate 1 point higher). Most of New Jersey does not cash-flow at today's rates; the list below is where it does.`
    : "";
  $("typeHero").innerHTML = hero
    .map(
      (h, i) => `
    <div class="typecard" style="${i === 0 && h.n ? "border-color:var(--accent);" : ""}">
      <div class="top"><b>${i === 0 && h.n ? "★ " : ""}${h.t.n}</b><span class="score">${h.n ? Math.round(h.score) : "—"}</span></div>
      ${
        h.n
          ? `<div class="kv">
        <span>Top-10 cash flow</span><span class="${h.cf >= 0 ? "good" : "bad"}">${fmt$(h.cf)}/mo</span>
        <span>Top-10 cash-on-cash</span><span>${pct(h.coc)}</span>
        <span>Places that pay for themselves</span><span>${h.pays} of ${h.n}</span>
        <span>Best place</span><span>${h.best.c.c}</span></div>`
          : `<p class="note" style="margin:6px 0 0">Nothing fits your budget, cash or filters. Typical price runs ${fmtK(Math.min(...DATA.map((c) => c.price)) * h.t.pm)}–${fmtK(Math.max(...DATA.map((c) => c.price)) * h.t.pm)}.</p>`
      }
    </div>`,
    )
    .join("");
  const tf = $("f-typefilter").value,
    seen = {},
    list = [];
  fit
    .filter((a) => tf === "all" || a.t.k === tf)
    .sort((a, b) => b.score - a.score)
    .forEach((a) => {
      const k = a.c.isZip ? a.c.area + "|" + a.c.county : a.c.c;
      seen[k] = (seen[k] || 0) + 1;
      if (seen[k] <= 2 && list.length < 15) list.push(a); // no more than two entries per town, so one town cannot fill the list
    });
  $("rankList").innerHTML = list.length
    ? list.map((a, i) => rowHTML(a, i)).join("")
    : `<p class="note">No matches. Try raising your budget or cash, lowering the down payment, or relaxing the filters.</p>`;
  document.querySelectorAll("#rankList .row").forEach(
    (r) =>
      (r.onclick = (e) => {
        if (!e.target.closest(".detail,.star")) r.classList.toggle("open");
      }),
  );
  document.querySelectorAll("#rankList [data-send]").forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        const [ci, tk] = b.dataset.send.split("|");
        sendToDeal(
          findPlace(ci),
          TYPES.find((t) => t.k === tk),
          getF(),
        );
      }),
  );
  document.querySelectorAll("#rankList [data-star]").forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        toggleShort(b.dataset.star);
      }),
  );
  renderShort();
}
function toggleShort(id) {
  const i = SHORT.indexOf(id);
  if (i >= 0) SHORT.splice(i, 1);
  else SHORT.push(id);
  store.set("short", SHORT);
  renderFind();
}
function renderShort() {
  const f = getF();
  const rows = SHORT.map((id) => {
    const [pid, tk] = id.split("|");
    const c = findPlace(pid),
      t = TYPES.find((x) => x.k === tk);
    return c && t ? underwrite(c, t, f) : null;
  }).filter(Boolean);
  $("shortCard").style.display = rows.length ? "" : "none";
  $("shortList").innerHTML = rows
    .map((a) => {
      const v = verdict(a);
      return `<tr><td><b>${a.t.n}</b><br><span class="note">${placeLabel(a.c)}</span></td><td>${fmtK(a.price)}</td><td class="${a.cf >= 0 ? "good" : "bad"}"><b>${fmt$(a.cf)}</b></td><td>${pct(a.coc)}</td><td><span class="pill ${v.k}">${v.t}</span></td>
      <td><button class="btn sm ghost" data-send="${placeId(a.c)}|${a.t.k}">Analyze</button> <button class="btn sm ghost star" data-star="${placeId(a.c)}|${a.t.k}" aria-label="Remove from shortlist">Remove</button></td></tr>`;
    })
    .join("");
  document.querySelectorAll("#shortList [data-send]").forEach(
    (b) =>
      (b.onclick = () => {
        const [ci, tk] = b.dataset.send.split("|");
        sendToDeal(
          findPlace(ci),
          TYPES.find((t) => t.k === tk),
          getF(),
        );
      }),
  );
  document
    .querySelectorAll("#shortList [data-star]")
    .forEach((b) => (b.onclick = () => toggleShort(b.dataset.star)));
}
async function exportShort() {
  const f = getF();
  const rows = [
    [
      "Property type",
      "Place",
      "ZIP",
      "County",
      "Est. price",
      "Monthly rent (modeled)",
      "Cash flow / mo",
      "Cash-on-cash",
      "Cap rate",
      "Stress-test cash flow / mo",
      "Break-even price",
      "Cash needed",
      "Data confidence",
      "Verdict",
      "Settings",
    ],
  ];
  SHORT.forEach((id) => {
    const [pid, tk] = id.split("|");
    const c = findPlace(pid),
      t = TYPES.find((x) => x.k === tk);
    if (!c || !t) return;
    const a = underwrite(c, t, f),
      be = breakEvenPrice(a);
    rows.push([
      t.n,
      c.isZip ? c.area : c.c,
      c.zip || "",
      c.county || c.c,
      Math.round(a.price),
      Math.round(a.gross),
      Math.round(a.cf),
      (a.coc * 100).toFixed(1) + "%",
      (a.cap * 100).toFixed(2) + "%",
      Math.round(a.cfS),
      isFinite(be) ? Math.round(be) : "any",
      Math.round(a.cashIn),
      confLabel(a.conf),
      verdict(a).t,
      `${f.down}% down, ${f.rate}%, ${f.term}-yr`,
    ]);
  });
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n"),
    filename = "garden-state-yield-shortlist.csv";
  if (inArtifact) {
    try {
      const dl = await window.claude.use("downloads");
      if (dl) {
        await dl.save({ filename, data: csv });
        return;
      }
    } catch (e) {
      toast("Download was cancelled");
      return;
    }
  }
  try {
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (e) {
    copyText(csv);
    toast("Download blocked — copied to clipboard instead");
  }
}
function flagPills(c) {
  const p = [];
  if (c.flood >= 2) p.push(`<span class="pill w">Flood risk</span>`);
  if (c.isZip) {
    if (c.rcInfo && !c.rcInfo.legacy)
      p.push(
        `<span class="pill w" title="${c.rcInfo.town}: ${c.rcInfo.rule}">Rent control${c.rcInfo.cap ? ` · ${c.rcInfo.cap}% cap` : ""}</span>`,
      );
  } else if (c.rc >= 2) p.push(`<span class="pill w">Rent control common</span>`);
  if (c.age55) p.push(`<span class="pill b">55+ communities skew values</span>`);
  return p.join("");
}
function rowHTML(a, i) {
  const v = verdict(a),
    tags = [`<span class="pill ${v.k}">${v.t}</span>`];
  if (!a.hh)
    tags.push(
      a.holds
        ? `<span class="pill">Survives stress test</span>`
        : `<span class="pill w">Fails stress test</span>`,
    );
  if (a.suspect)
    tags.push(
      `<span class="pill b" title="Yield this high usually means the rent and price data do not match. Verify with real listings.">Looks too good: verify</span>`,
    );
  tags.push(
    `<span class="pill i" title="${confWhy(a).join(" · ")}">Data confidence: ${confLabel(a.conf)}</span>`,
  );
  if (a.safe >= 75) tags.push(`<span class="pill">Very safe</span>`);
  else if (a.safe < 25) tags.push(`<span class="pill w">Higher crime</span>`);
  if (a.hh) tags.push(`<span class="pill">FHA house hack: 3.5% down</span>`);
  if (a.t.k === "mf5") tags.push(`<span class="pill i">Commercial loan: 25% down, 25 years</span>`);
  if (a.t.k === "str") tags.push(`<span class="pill w">Check STR rules</span>`);
  if (a.c.isZip && a.c.hasAcs) {
    if (a.t.k === "mf24")
      tags.push(
        a.c.bld24 < 25
          ? `<span class="pill w" title="Census counts about ${a.c.bld24} buildings with 2 to 4 units in this ZIP, so there may be few or none for sale.">Few 2–4 unit buildings (~${a.c.bld24})</span>`
          : `<span class="pill i" title="Census estimate of buildings with 2 to 4 units in this ZIP">~${a.c.bld24} 2–4 unit buildings</span>`,
      );
    if (a.t.k === "mf5")
      tags.push(
        a.c.units5 < 100
          ? `<span class="pill w" title="Census counts only ${a.c.units5} apartments in buildings with 5+ units here.">Few large buildings (${a.c.units5} units)</span>`
          : `<span class="pill i" title="Census count of apartments in buildings with 5+ units">${a.c.units5.toLocaleString()} units in 5+ unit buildings</span>`,
      );
    if (a.t.k !== "str" && a.c.vacObs != null && a.c.vacObs >= 0.06)
      tags.push(
        `<span class="pill w" title="Census: ${pct(a.c.vacObs, 1)} of rental homes here are vacant and for rent (NJ norm is about 3 to 4%). The model adds extra vacancy.">Many empty rentals (${pct(a.c.vacObs, 0)})</span>`,
      );
  }
  tags.push(flagPills(a.c));
  const be = breakEvenPrice(a),
    ber = breakEvenRent(a),
    id = placeId(a.c) + "|" + a.t.k,
    starred = SHORT.includes(id);
  const living = a.hh
    ? `<span>Renting a similar place would cost</span><span>${fmt$(a.rentEquiv)}/mo</span><span><b>Your cost to live here</b></span><span class="${a.cf >= 0 ? "good" : "bad"}"><b>${a.cf >= 0 ? "You'd net +" + fmt$(a.cf) : fmt$(-a.cf)}/mo</b></span>`
    : "";
  return `<div class="row">
    <div class="n">${i + 1}</div>
    <div><div class="t">${a.t.n} · ${placeLabel(a.c)}</div>
      <div class="m">${a.hh ? `${fmtK(a.price)} · you'd ${a.cf >= 0 ? "net +" + fmt$(a.cf) : "pay " + fmt$(-a.cf)}/mo to live there (a similar rental: ${fmt$(a.rentEquiv)}) · ${fmtK(a.cashIn)} cash to start` : `${fmtK(a.price)} · ${fmt$(a.cf)}/mo cash flow · ${pct(a.coc)} cash-on-cash · ${pct(a.totNoAppr)} without price growth`}</div>
      <div style="margin-top:4px">${tags.join("")}</div></div>
    <div class="s">${Math.round(a.score)}<small>score</small><button class="star ${starred ? "on" : ""}" data-star="${id}" aria-label="${starred ? "Remove from" : "Add to"} shortlist" title="${starred ? "Saved to your shortlist" : "Save to your shortlist"}">${starred ? "★" : "☆"}</button></div>
    <div class="detail"><div class="kv">
      <span>Est. price</span><span>${fmt$(a.price)}</span>
      <span>Cash needed (down + closing + reserves)</span><span>${fmt$(a.cashIn)}</span>
      <span>Gross rent</span><span>${fmt$(a.gross)}/mo</span>
      <span>After vacancy &amp; unpaid rent (${pct(a.vac, 0)})</span><span>${fmt$(a.eff)}/mo</span>
      <span>Property tax (${a.c.tax}%)</span><span>−${fmt$(a.taxes)}</span>
      <span>Insurance</span><span>−${fmt$(a.ins)}</span>
      <span>Maintenance &amp; capex</span><span>−${fmt$(a.maint)}</span>
      <span>Management</span><span>−${fmt$(a.mgmt)}</span>
      ${a.util ? `<span>Owner-paid water, sewer, trash</span><span>−${fmt$(a.util)}</span>` : ""}
      ${a.hoa ? `<span>HOA</span><span>−${fmt$(a.hoa)}</span>` : ""}
      ${a.fees ? `<span>Town rental fees (registration, CO, lead-safe)</span><span>−${fmt$(a.fees)}</span>` : ""}
      ${a.other ? `<span>Cleaning, utilities, platform fees</span><span>−${fmt$(a.other)}</span>` : ""}
      <span><b>Net operating income</b></span><span><b>${fmt$(a.noi)}/mo</b></span>
      <span>Mortgage (${a.rate.toFixed(2)}%, ${Math.round(a.down * 1000) / 10}% down, ${a.term} yrs${a.mipAnn ? ", incl. FHA insurance" : ""})</span><span>−${fmt$(a.debt)}</span>
      <span><b>Cash flow</b></span><span class="${a.cf >= 0 ? "good" : "bad"}"><b>${fmt$(a.cf)}/mo</b></span>
      ${living}
      <span>Stress test: rents −8%, rate +1 pt</span><span class="${a.cfS >= 0 ? "good" : "bad"}">${fmt$(a.cfS)}/mo</span>
      <span>Bad year: rents −15%, rate +2 pts, 6 pts more vacancy, taxes +10%, insurance +25%, repairs +50%</span><span class="${a.cfSev >= 0 ? "good" : "bad"}">${fmt$(a.cfSev)}/mo</span>
      <span>Cash flow breaks even at a price of</span><span>${isFinite(be) ? fmt$(be) : "any price"}${isFinite(be) && be < a.price ? ` <span class="note">(${pct(1 - be / a.price, 0)} below our estimate)</span>` : ""}</span>
      <span>…or total rent of</span><span>${fmt$(ber)}/mo <span class="note">(we assume ${fmt$(a.gross)})</span></span>
      <span>Cap rate · DSCR</span><span>${pct(a.cap, 2)} · ${a.dscr.toFixed(2)}</span>
      <span>Price growth assumed</span><span>${pct(a.appr)}/yr <span class="note">(calmed toward the NJ long-run average${a.c.isZip ? `; ZIP 1-yr: ${a.c.yoy}%` : ""})</span></span>
      <span>Year-1 principal paydown</span><span>${fmt$(a.ppd)}</span>
      <span>Safety · Livability</span><span>${Math.round(a.safe)} · ${Math.round(a.liv)}</span>
      <span>Market: price-to-rent · rent / income</span><span>${p2r(a.c).toFixed(1)}× · ${pct(rentBurden(a.c), 0)}</span>
      <span>Market rent vs Section 8 (HUD FMR)</span><span>${fmt$(typeRent(a.c, a.t, "market"))} vs ${a.t.k === "str" ? "n/a" : fmt$(typeRent(a.c, a.t, "s8"))}</span>
    </div>
    <div class="confbox"><b>How much to trust this row: ${confLabel(a.conf)} (${Math.round(a.conf)} of 100)</b><ul>${confWhy(
      a,
    )
      .map((x) => `<li>${x}</li>`)
      .join("")}</ul></div>
    ${a.c.isZip ? `<div class="note" style="margin-top:8px">See real listings in ${a.c.zip}${isFinite(breakEvenPrice(a)) ? " priced at or below the break-even" : ""}: ${rowListingLinks(a.c, a)}</div>` : ""}
    <div class="btns" style="margin-top:10px"><button class="btn sm" data-send="${a.c.c}|${a.t.k}">Analyze in detail →</button></div>
    </div></div>`;
}
function sendToDeal(c, t, f) {
  const u0 = uwCalc(c, t, { ...f, strategy: "balanced" }),
    price = Math.round(u0.price / 1000) * 1000;
  const mode = t.k === "str" ? "str" : "rental";
  setMode(mode);
  $("d-county").value = c.isZip ? c.county : c.c;
  $("d-zip").value = c.isZip ? c.zip : "";
  $("d-price").value = price;
  $("d-tax").value = c.tax;
  $("d-appr").value = c.appr;
  $("d-units").value = t.units;
  $("d-hoa").value = t.hoa;
  $("d-rent").value = Math.round(typeRent(c, t, f.basis) / t.units / 25) * 25;
  $("d-beds").value = t.beds;
  $("d-ins").value = Math.round((u0.ins * 12) / 50) * 50;
  if (t.k !== "str") {
    $("d-vac").value = Math.round(u0.vac * 100);
    $("d-util").value = Math.round(u0.util / 25) * 25;
    $("d-maint").value = Math.max(3, Math.round((u0.maint / (u0.gross || 1)) * 100));
  }
  $("d-down").value = f.down;
  $("d-rate").value = f.rate;
  $("d-term").value = f.term || 30;
  $("d-mg").value = f.mgmt === "self" && t.self ? (t.k === "str" ? 5 : 0) : Math.round(t.mg * 100);
  if (t.k === "str") {
    $("d-adr").value = Math.round(150 + c.str * 90);
    $("d-occ").value = Math.round(clamp(35 + c.str * 12, 30, 75));
  }
  showView("deal");
  renderDeal();
}
