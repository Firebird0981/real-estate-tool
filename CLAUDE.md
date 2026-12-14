# Garden State Yield (GSY)

Free New Jersey home-buying and rental-investing tools. Owner: Christian LaRose (not a licensed NJ agent, broker or lender). Live site: https://firebird0981.github.io/real-estate-tool/ (GitHub Pages, served from `main`).

## How the site is built

A static site with no build step and no server.

- `index.html` (~370 KB): the page markup plus the embedded JSON data blocks (`nj-data`, `nj-sold`, `nj-crime` and the rest). The scripts in `tools/` read these blocks, so keep them inline.
- `styles.css`: the app's stylesheet. `js/01-data.js` to `js/15-cloud-sync.js` (the app: data and lookups, state, helpers and loan math, the underwriting model, each view, wiring, glossary, leads and reports, tax-record search, cloud sync), then `js/home.js` (homepage map and card) and `js/a11y.js` (screen-reader and focus handling). They are plain scripts, not modules: they share globals and must load in the order listed in `index.html`. Each file's first line says what it holds. A top-level `function` is only visible to files that load after its own file or to code that runs later, so don't call a later file's function while a script is loading. Bump the `?v=` on their `<script>`/`<link>` tags in `index.html` when you change them.
  - Data lives in JSON `<script>` blocks: `nj-data` (ZIP rows: zip, area name, county, typical value, YoY, HUD rents, effective tax rate, ..., municipality, general tax rate), `nj-geo` (ZIP map shapes), `nj-sold` (NJ SR-1A sales by tax district), `nj-crime`, `nj-crimex`, `nj-schools`, `nj-schhs`, `nj-flood`, `nj-commute`, `nj-hud4`, `acs-data`.
  - `ZIPP` is the processed ZIP list. Effective tax ÷ general tax rate = the town's assessment ratio.
  - Audience: `body[data-aud]` = buyer | investor. Views: `setAud()`, `showView()`; tabs are Where to buy (`find`), Towns (`zips`: buyers and anyone who hasn't picked go to the static Towns page `towns/`; investors get the ZIP code explorer, whose area names link to town pages), Check a home (`deal`), Help & data (`learn`). The Map tab is being removed with the new homepage (see `docs/design/homepage.md`).
  - Key functions: `readBuyer()`, `buyerRows()`, `renderBuyer()`, `computeOwn()`, `computeDeal()`, `livability()`, `safety()`, `njRecord()` (live NJ tax-record lookup from the browser, NJ Office of GIS parcels + MOD-IV ArcGIS service).
  - The design refresh is an override layer between `/* REFRESH-START */` and `/* REFRESH-END */` at the end of `styles.css`.
  - The homepage (`#home`, spec in `docs/design/homepage.md`) shows while `body` has class `home`: the site opens there when the address has no `#tab` or `?zip=`. Its CSS is between `/* HOME-START */` and `/* HOME-END */`; its script is `js/home.js`. `showView()` leaves it, `showHome()` and the old header's logo return to it. Same math as Where to buy (`buyerRows()`, 10% down, today's rate, no 55+ ZIPs). Where to buy's safety filter now starts at 0 (opt-in) so the two counts match. The homepage map is the site's only map (the Map tab was removed Dec 8, 2026): a "Find a town or ZIP" box, legend counts, a hover line on desktop, + and − buttons on computers (hidden on touch screens), pinch to zoom on touch screens, drag to move once zoomed, "Show whole state", and on touch screens a tap on a small ZIP zooms in first. Old `#map` links open the homepage. ZIP shapes come from `GEO` (decoded from `nj-geo`). Fonts: Newsreader and Public Sans everywhere (town pages and 404 too).
  - `CONFIG` near the top of the main script holds the owner name, contact email, site URL and dates.
- `towns/<slug>/index.html`: 437 static town pages, plus `towns/index.html` (the Towns page: search by town, neighborhood or ZIP, and a filterable list of every town), `towns/towns.json` (search index), `towns/assets/town.css` and `town.js`. Each page has a `<script id="town-data">` JSON block. Town pages follow `docs/design/town-pages.md`: a `?zip=` address shows a "You searched" banner, and towns with several ZIPs have tappable ZIP cards. When `town.css` or `town.js` changes, bump `ASSET_V` in `build_towns.py` so browsers fetch the new files. **Don't hand-edit town pages: change the template in `tools/build_towns.py` or the data in `index.html`, then run `python3 tools/build_towns.py --apply`.** It reads the app's own ZIP numbers (`ZIPP`) in headless Chrome, so town pages use the app's math. Which towns exist and their ZIPs (main ZIP first) come from `towns/towns.json`.
- Two town addresses are forwarding pages (noindex + canonical): `branchburg-township-hunterdon-county-nj` → `readington-nj`, `mansfield-township-hunterdon-county-nj` → `mansfield-township-warren-county-nj`.
- `sitemap.xml`, `robots.txt`, `404.html`, `og-image.png` (share image, 1200x630, made from `tools/og/og.html`), `apple-touch-icon.png`.
- `tools/`: helper scripts (checks, SEO titles, share image). Not part of the website.
- `docs/design/`: design specs and mockup source copies for planned changes. Not part of the website.
- Analytics: GoatCounter (`larosec.goatcounter.com`). `showView()` sends one event per tab.

## Rules

- **Never put secrets (API keys, tokens, passwords) in any file.** The repo is public.
- **Push to `main` only when the owner says so.** `main` is the live site. Work on a branch.
- Every number is an estimate from public data, not financial, legal or real estate advice. Keep the disclaimers.
- Describe places and prices, never the people who live there (fair housing). Use "Lowest reported crime", not "Safest".
- No visitor personal data. Inputs stay in the browser (`localStorage`, prefix `njinv_`). Update the privacy page before collecting anything new.
- No fees from agents, lenders or referrals, and no listing displays, until a NJ attorney has reviewed them.

## Branches

- `main`: the live site.
- `launch-ready`: merged into `main`. It contained the launch fixes (share tags, canonical, 404, icon, data-problem links), the two wrong-county ZIP fixes (08887 Three Bridges is Readington; 07865 Port Murray is Mansfield, Warren County), the homepage card matching Where to buy, titles of 60 characters or fewer and descriptions of 160 or fewer, and BreadcrumbList/WebSite JSON-LD.
- `town-generator`, `town-pages-merge`, `town-design`: merged into `main` on Dec 8, 2026 (the town page generator `tools/build_towns.py`, the merged town pages and the Towns page, and the design specs).
- `new-homepage`: the calmer homepage (spec `docs/design/homepage.md`, carried over from the older local `homepage-redesign` branch and finished), the Map tab removed, and Newsreader on the town pages and 404. Branched from `main` on Dec 8, 2026; waiting for the owner's review and a phone test.
- `renter-mode`: renter audience ("Where can I afford to rent", "Is this rent fair", rent vs buy). On hold. It was branched before `launch-ready`, so rebase it onto `main` and fix the town pages before using it.

## Tools and testing

- **Keep every helper script in `tools/` and commit it with the change it made**: generators, patch scripts, data refresh steps, checks. Never leave a script only in a temporary folder. One-time fixes go in `tools/oneoff/` with the date. See `tools/README.md`.
- GitHub Actions (`.github/workflows/checks.yml`) runs `check_site.py`, `browser_check.py`, `test_math.py` and a town-pages-up-to-date check on every push and pull request. A red check on a branch means don't merge it to `main`. Still run them before pushing, since it is faster than waiting for CI.
- Before every push, run `python3 tools/check_site.py` (links, sitemap, JSON-LD, title lengths, county check) and `python3 tools/browser_check.py` (desktop and phone, every tab, the homepage map and search, homepage count vs Where to buy, Back to the homepage, the Towns page and town pages). Both must pass. After a change to the money math (`js/03-helpers.js`, `js/04-underwriting.js`), also run `python3 tools/test_math.py`.
- To click around by hand, serve the repo under the same path as GitHub Pages so relative links match: put the repo folder inside another folder as `real-estate-tool`, run `python3 -m http.server 8099` in that outer folder, and open http://localhost:8099/real-estate-tool/. Check phone width (390 px) as well as desktop.

## Data refresh notes

- Zillow ZHVI/ZORI by ZIP and county (Zillow Research data downloads), Freddie Mac weekly 30-year rate, NJ Division of Taxation general and effective tax rates (2025 now; county 2026 tables are coming out, statewide 2026 table not yet posted), HUD Fair Market Rents, NJ State Police crime data, NJ School Performance Reports, NJ Transit commute, FEMA flood data.
- After a refresh, update the "Data as of" dates, the town pages and the sitemap dates.

## Next up (owner's priorities)

1. `launch-ready` is merged into `main` (live). Next: a custom domain, Google Search Console and Bing Webmaster Tools, submitting `sitemap.xml`. With a custom domain, update the canonical, og:url, sitemap and JSON-LD URLs.
2. New calmer homepage: **full spec in `docs/design/homepage.md`** (with copies of the mockup source). One income box, a state map colored by fit (green under 28% of income, amber 28-36%, slate over, striped for no data), tap an area for its numbers, and three suggested places. Newsreader replaces Fraunces. Desktop shows the map beside the answer and starts at $120,000; phones open on the map with an empty income box, and the answer card appears below the map once an income is typed (branch `map-first`, Dec 10, 2026). The homepage shows all ZIPs (no safety filter); Where to buy's safety filter is opt-in so the counts match. **Built on branch `new-homepage`.**
3. Calmer Check a home: address and income first, result right away, details behind "Adjust the details". Also fix the loan type ("Conventional: 5% down") disagreeing with the 10% down payment field.
4. Home value estimate in Check a home: assessed value ÷ town assessment ratio, plus last sale × ZIP home-value growth since the sale date, shown as a range.
5. ~~Remove the Map tab~~: done on branch `new-homepage`, with the homepage.
6. ~~Rebuild the town page generator~~: done (`tools/build_towns.py`). Next: a data refresh script in `tools/` that updates `index.html`'s data, then runs `build_towns.py --apply`.
7. ~~Merge town pages and the Look up a town tab~~: done Dec 8 (spec `docs/design/town-pages.md`).
