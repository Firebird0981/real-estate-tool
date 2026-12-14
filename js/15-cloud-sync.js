// 15-cloud-sync.js: Cloud sync for saved deals (signed-in viewers of the claude.ai version).
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= CLOUD SYNC FOR SAVED DEALS (claude.ai version, signed-in viewers) =================
let cloud = null,
  cloudTimer = null;
async function cloudInit() {
  if (!inArtifact) return;
  try {
    const db = await window.claude.use("db"),
      user = await window.claude.use("user");
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    cloud = db.doc(`data/users/${id}/deals`);
    const snap = await cloud.get();
    const v = snap && (snap.data !== undefined ? snap.data : snap);
    const remote = v && Array.isArray(v.deals) ? v.deals : [];
    const key = (x) => `${x.at}|${x.name}`,
      seen = new Set(SAVED.map(key));
    let added = 0;
    remote.forEach((x) => {
      if (!seen.has(key(x))) {
        SAVED.push(x);
        added++;
      }
    });
    SAVED.sort((a, b) => (a.at || 0) - (b.at || 0));
    localSet("saved", SAVED);
    if (added || SAVED.length !== remote.length) cloudSave();
    $("syncNote").textContent = "Synced to your Claude account — your saved deals follow you across devices.";
    renderSaved();
  } catch (e) {
    console.warn("cloud sync off", e);
    cloud = null;
  }
}
function cloudSave() {
  if (!cloud) return;
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(async () => {
    try {
      await cloud.set({ deals: SAVED.slice(-200), updated: new Date().toISOString() });
    } catch (e) {
      console.warn(e);
    }
  }, 600);
}
const localSet = store.set;
store.set = (k, v) => {
  localSet(k, v);
  if (k === "saved") cloudSave();
};
// "Explain as I go" (beginner mode): on by default, remembered per browser
(function () {
  const on = store.get("simple", true);
  document.body.classList.toggle("simple", on);
  $("simpleT").checked = on;
  $("simpleT").onchange = () => {
    const v = $("simpleT").checked;
    document.body.classList.toggle("simple", v);
    store.set("simple", v);
    toast(v ? "Explanations on — advanced inputs hidden" : "Explanations off — all inputs shown");
  };
  $("stratHelp").textContent = STRAT_HELP[strategy];
  $("showAll").onclick = () => {
    const o = $("dealOut").classList.toggle("all");
    $("showAll").textContent = o ? "Show fewer numbers" : "Show all numbers";
  };
})();
renderLW();
fillCountySelects();
setMode("rental");
syncFees();
renderCompTable();
renderAll();
renderDeal();
renderComps();
cloudInit();
(() => {
  const h = location.hash.slice(1);
  if (h && $("v-" + h)) showView(h);
})();
var appStarted = true;
try {
  $("ftYear").textContent = new Date().getFullYear();
  document
    .querySelectorAll(".ft-brand,.ft-brand2")
    .forEach((e) => (e.textContent = CONFIG.brand || e.textContent));
  $("ftSubscribe").onclick = (e) => {
    e.preventDefault();
    const b = $("hdrSubscribe");
    if (b) b.click();
  };
} catch (e) {}
// floating result bar on phones while editing a deal
(() => {
  const pill = $("dealPill"),
    card = $("dealOut").closest(".card");
  if (!pill || !card) return;
  pill.onclick = () => card.scrollIntoView({ behavior: "smooth", block: "start" });
  if ("IntersectionObserver" in window)
    new IntersectionObserver(
      (es) => {
        es.forEach((en) => pill.classList.toggle("show", !en.isIntersecting));
      },
      { threshold: 0.05 },
    ).observe(card);
  else pill.classList.add("show");
})();
// Deep link from the town pages: ?zip=07102&type=mf24 opens Check a home pre-filled for that ZIP and property type
(() => {
  try {
    const q = new URLSearchParams(location.search),
      z = q.get("zip");
    if (!z) return;
    const c = ZIPP.find((x) => x.zip === z),
      t = TYPES.find((x) => x.k === (q.get("type") || "sfh")) || TYPES[0];
    if (c) sendToDeal(c, t, getF());
  } catch (e) {}
})();
