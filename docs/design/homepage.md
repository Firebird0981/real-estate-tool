# New homepage: design spec (approved direction, Dec 7, 2026)

The owner picked "Calmer homepage A + interactive map". The mockups were made on a Claude design canvas (private to the owner): https://claude.ai/artifact/3jZQx9oqUPWmdqjqpyPenH, page "Calmer homepage". Copies of their source are in this folder for reference:

- `homepage-map-mockup.dc.html`: desktop version with the map (the approved design).
- `homepage-phone-mockup.dc.html`: phone version without the map. Its town numbers still use the default safety filter (12 places at $120k); the real build should use all ZIPs like the map (44).

These files use the canvas's component format (`<x-dc>`, `{{ holes }}`, a `Component` class), so they won't run on their own. Read them for layout, wording, colors and logic, then rebuild the page in the site's own HTML, CSS and JS.

## Layout

1. **Header:** logo ("Garden State Yield" with the small house mark) on the left; three plain text links on the right: Where to buy, Towns, Check a home. No audience cards, no "Explain as I go" toggle, no badges.
2. **Hero:** headline "Can you afford to buy in New Jersey?", one line under it: "Type your income. The map shows where a typical home fits, using each town's real property tax." Then one input: "Your household income per year", with a $ prefix, prefilled with 120,000. The result updates as the user types; there is no submit button.
3. **Two columns** (stacking on narrow screens):
   - **Left:** the NJ ZIP map in a white card. Above it, in order:
     - a search box, "Find a town or ZIP" (suggestions as you type). Picking a result selects that area, outlines it and zooms the map to it. A "Show whole state" button zooms back out.
     - the legend with counts that update with the income: "Fits (44) · A stretch (71) · Out of reach (430) · No data (46)" at $120,000.
     - a hover line (desktop): pointing at an area outlines it and shows "Vernon · $2,641/mo · fits". With nothing pointed at: "Point at the map to see each area. Click one for its numbers."
   - The map has + and − zoom buttons in its top-right corner. Once zoomed in, drag to move around; a drag must not count as a click. Clicking an area selects it without changing the zoom. Borders and outlines stay the same width on screen at any zoom.
   - Tried and dropped (Dec 7): county borders, city labels and NYC/Philadelphia labels on the map.
   - **Right, nothing selected:** "Homes up to about $310,000 fit your budget." Then "44 New Jersey ZIP codes have a typical home under 28% of your income. Green on the map. The most livable:" Then three places (dot, name, county · ZIP, $/mo, % of income), each a button that selects it on the map. Then the "See all 44 places" button (goes to Where to buy).
   - **Right, an area selected:** place name, "County · ZIP · tax rate", a badge ("Fits your budget · 26% of income" / "A stretch" / "Out of reach for now"), typical home and per-month tiles, one sentence on how far under or over the budget it is, a "See [town]'s town page" button, and a × to go back.
4. Below: "Found a home already? Check its monthly cost" and "Buying a rental? Investor tools".
5. **Footer, one line:** "Every NJ ZIP code · real town tax rates · free, no account. Estimates, not financial advice." with Sources, Privacy and Terms links. The long fine print moves to a Sources page.

**Phone (changed Dec 10, 2026, mockup "Phone: map first" on the design canvas):** the map comes first. The income box starts empty (placeholder "e.g. 120,000") and the map is plain beige with a "Type your income above" note on it; there is no legend and no answer card yet. Once an income is typed the map colors in, the legend appears, the line under the map adds "Your results are below the map.", and the answer card with three places shows below the map (a tapped area's card sits between the map and the answer card). A saved income from an earlier visit fills in right away. Desktop is unchanged and still starts at $120,000.

## Numbers

- Use the same math as Where to buy: `buyerRows()` with 10% down and the default rate, **with no safety filter** (`safe = 0`), excluding 55+ ZIPs (`AGE55`). At $120,000: 44 fit, 70 are a stretch, $310,000 maximum price.
- "Fits" = housing under 28% of gross income; "stretch" = 28-36%; "out of reach" = over 36%.
- The three suggestions are the fitting ZIPs with the highest `livability()`; if fewer than three fit, fill with the closest stretch ones (amber dots).
- Decide how Where to buy matches: it still applies its default safety filter (12 at $120k). Options: make the filter opt-in there, or say "44 places fit · 12 with lower reported crime" on the homepage.

## Look

- **Colors:** background #f6f2ea, cards #fffdf8, borders #e4ddd0, text #1c2420, secondary text #4f5a54 / #5b6660, accent (headline, buttons) #1f4a37.
- **Map:** fits #3f8a5c; stretch #ecc46a; out of reach #9fb1bf (slate, chosen over clay); no data = diagonal stripes (#cfc6b6 lines on #f6f2ea, an SVG pattern), white #fffdf8 borders between ZIPs; the selected ZIP gets a 3px #1c2420 outline.
- **Badges:** fits #3f8a5c with white text; stretch #ecc46a with #2a1d00; out of reach #9fb1bf with #14232e.
- **Fonts:** Newsreader (weights 500 and 600) for the logo, headline, answer sentence and place name, **replacing Fraunces** (the owner chose it); Public Sans for everything else.
- **Sizes:** headline 52px at weight 500, line-height 1.05 (34px on phones); answer sentence 28px; generous spacing; pill-shaped buttons.

## The Map tab goes away (decided Dec 8, 2026)

The homepage map replaces the Map tab, for buyers and investors alike. Remove it in the same change that ships the new homepage, not before, so the site is never without a map.

- Remove the Map tab and its view (`showView('map')`, `renderMap()`, the metric chips and options), its GoatCounter event, and any links or buttons that open it. Keep `nj-geo`: the homepage map uses it.
- What goes with it: the 12 map colorings (livability, safety score, best investment score, rent yield, price, tax rate, growth, price-to-rent, rent burden, income, Section 8 edge, schools), the county view and the commute filter idea. Investors keep those numbers in the investor ZIP table.
- Update `tools/browser_check.py`, which visits every tab, and the Help page or anything else that mentions the map.

## Built (Dec 8, 2026, branch `new-homepage`)

- The homepage from the older local branch `homepage-redesign` (income box, fit map, three suggestions, the selected-area card, tap-to-zoom on phones) was carried onto today's `main` and finished: the "Find a town or ZIP" box (towns, neighborhoods and ZIP codes; picking one selects it and zooms in), "Show whole state", legend counts, the hover line on desktop, + and − buttons and drag to move once zoomed (a drag doesn't count as a click). Picking from the search zooms in at most 5 times.
- At $120,000: Fits 44, A stretch 70, Out of reach 429, No data 46 (55+ ZIPs count as no data).
- The Map tab, its view, code and styles are gone; old `#map` links open the homepage. The glossary's price-to-rent and rent burden entries no longer link to a map. `GEO`, `findZip()` and `listingLinks()` stayed (other code uses them).
- Newsreader replaces Fraunces on the town pages and the 404 page too.

## Zoomed-in context (Dec 8, 2026)

- When the map is zoomed in, a small New Jersey outline sits in its bottom-left corner with a box showing the part you're looking at.
- The picked place's name is written just above it on the map, at the same size on screen at any zoom.
- Phones and other touch screens hide the "Point at the map…" line and say "Tap any area…" under the map instead.
- County names: all 21 on the whole-state map (small, muted capitals, hand-placed in `nameSpots()`), hidden once zoomed in past about 2x.
- Town names: from about 1.8x zoom, largest towns first, only where a name fits on screen without overlapping another, the zoom buttons or the locator. "(… County)" is left off the names.

**Pinch to zoom (Dec 10, 2026):** on touch screens two fingers on the map zoom it in and out around the spot between them (up to 14 times closer, never past the whole state); the page itself doesn't zoom. One finger scrolls the page while the whole state shows and drags the map once zoomed in. The + and − buttons are hidden on touch screens (Dec 11, 2026: they covered part of the map); computers keep them. The line under the map says "Pinch to zoom. Tap any area to see its numbers."
