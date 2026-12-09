# Town pages and town lookup, merged

Decided 2026-12-08. The owner picked the "merged" design: keep everything on today's town pages and add the new lookup pieces. Mockup source (design canvas files, not part of the website):

- `towns-lookup.dc.html`: the Towns page (desktop)
- `town-page-merged.dc.html`: Woodbridge town page (desktop)
- `town-page-merged-phone.dc.html`: the same page at 390 px

The mockups embed their own sample data. Build from the site's real data, not from these files.

## The idea

There is one place for towns. The app's "Look up a town" tab and the town pages stop overlapping.

- Every ZIP in the app belongs to exactly one town page: 547 ZIPs, 437 town pages, 60 towns with more than one ZIP. So any ZIP search can land on one town page.
- The town pages already have a "Town or ZIP" header search (`towns/assets/town.js`, using `towns/towns.json`) and a "ZIP codes in <town>" table. This work builds on those.

## Towns page (replaces the "Look up a town" tab)

- Nav label "Towns" (was "Look up a town"), in the app and on town pages.
- Heading "Look up a town". Line: "Type a town, a neighborhood or a ZIP code. Every ZIP code belongs to one town page, with prices, taxes, commute and schools."
- One search box (placeholder "Try Woodbridge, Iselin or 08830"). Suggestions as you type, up to 6:
  - Town name match: "Woodbridge · Middlesex County · 7 ZIP codes", plus typical price.
  - Neighborhood (ZIP mailing name) match: "ZIP 08830 · Iselin is part of Woodbridge · Middlesex County". Leave out "X is part of Y" when the name is the town's own.
  - Digits: ZIPs starting with them.
  - Every suggestion opens the town page. From a ZIP or neighborhood match, open it with that ZIP, for example `towns/woodbridge-nj/?zip=08830`.
  - No match: "No New Jersey town or ZIP matches that. Check the spelling, or browse the list below."
- "Browse all 437 towns": filters for county and max typical price ($300k, $400k, $500k, $650k, $800k), sort by name, price low or high, or tax rate low. Columns: Town, County, ZIP codes (the ZIP, or "7 ZIP codes"), Typical home, Tax rate. Shows 12 rows, then "Show 24 more". Each row links to the town page.
- Footnote: how typical home and tax rate are worked out, "not advice", and "Investing? Rents, Section 8 and cash flow by ZIP code are in investor mode."
- Where it lives is open: `towns/index.html` (good for search engines, static) or the app tab. The mockup assumes one Towns page that both link to.
- Investor mode keeps the ZIP table (Section 8 rent, rent yield, cash flow), with each row linking to its town page. Buyers no longer see that table.

## Town page (merged)

Keep everything on today's page, in the same order: For you (payment, bar, breakdown, household income box, "20% down · 7.43% rate"), Home prices with the range bar, Property taxes, Living here (train, schools, crime, flood, rent), ZIP codes, similar towns, sources, footer, and the three buttons (Check a home here, Compare with another town, Homes for sale).

Changes:

1. **Header**: nav says "Towns". The search placeholder reads "Town, neighborhood or ZIP", and suggestions end with "Browse all 437 towns →".
2. **"You searched" banner** when the page opens with `?zip=` for one of its ZIPs: "You searched **08830**. Iselin is one of Woodbridge's 7 ZIP codes, so it's on this page. See Iselin's numbers". The link scrolls to the ZIP section and selects that ZIP. It has a dismiss button. Skip the banner on single-ZIP towns, or when the ZIP is the town's own name.
3. **ZIP codes section** (towns with more than one ZIP): the table becomes tappable cards. Each card shows the ZIP, mailing name without "(Town)", typical value rounded to $1,000, 1-year change, and rent (desktop only). Four per row on desktop, two on phone. Tapping a card shows one line: "Iselin (08830): a typical home is about $555,000, about $37,000 more than the town's typical home. With 20% down that's about $4,303 a month, 34% of your income, so it is a stretch. Typical rent $2,514 a month." Use the same payment math as the For you card. Add the income part only when an income is saved (`njinv_` localStorage). Keep the note that ZIP values (Zillow) can differ from the town's sales-based figures.
4. **"Safety" becomes "Reported crime"** in Living here (fair housing wording).

Single-ZIP towns keep today's ZIP block (or none), with no cards.

## Phone

- Header: logo and menu button, search box full width below.
- Buttons: "Check a home here" full width, then "Compare towns" and "Homes for sale" side by side.
- Cards stack in the desktop order.
- Measured at 390 px with a stand-in font: the page is about 3,190 px long, and ZIP codes start about 1,940 px down (today's page: about 3,260 and 2,090). If that's too far for people arriving from a ZIP search, move the ZIP section up to just after For you. The banner link also jumps there.

## Build notes

- Use the town page generator in `tools/` so all 437 pages change the same way. Before applying the design, confirm it reproduces today's pages with no differences.
- Run `tools/check_site.py` and `tools/browser_check.py` before any push. Work on a branch; `main` only with the owner's go.
- Keep the disclaimers and the fair housing wording.

## Built (2026-12-08, branch `town-pages-merge`)

- The Towns page is `towns/index.html` (static, so search engines see every town). The app's Towns tab sends buyers, and anyone who hasn't picked buyer or investor, there. Investors still get the ZIP code explorer in the app; each area name links to its town page with `?zip=`. A buyer who lands on `#zips` sees a short card pointing to the Towns page, with a button to switch to investing.
- "See every town in X County" and the breadcrumb county link open the Towns page with that county filtered (`towns/#county-x`). "Compare with another town" now opens the Towns page.
- The ZIP section stays where it was. At 390 px it starts about 2,045 px down on Woodbridge (page about 3,400 px); the banner link jumps there. Move it up if that proves too far.
- Fonts are unchanged (Fraunces, as on today's pages). The mockups use Newsreader; switch both together when the homepage redesign lands.
- The ZIP card comparison uses the For you card's settings (saved down payment, loan and rate) and the income typed or saved.

## Matching the homepage (Dec 8, 2026)

- Town pages assume 20% down (was 10% until later on Dec 8) until the visitor sets something else, the same as the homepage and Where to buy.
- The homepage map works ZIP by ZIP. For towns with several ZIPs, "See <town>'s town page" opens `?zip=<zip>&from=map`: the banner says "You picked ZIP 08611", and that ZIP's card is selected, so the same rounded price shows on both pages. Single-ZIP towns already show the same price as the homepage.
- An income typed on the homepage or a town page is saved in `njinv_binp` and used everywhere.
