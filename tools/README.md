# tools/

Helper scripts for the site. They're not part of the website itself (nothing links to them). Run every command from the repo root.

**The habit:** any script used to build, fix, check or refresh the site gets saved here and committed with the change it made. No more scripts in temporary folders.

## Setup (once)

```
pip install playwright
python -m playwright install chromium
```

`check_site.py` and `seo_titles.py` need only Python 3. The browser tools and `build_towns.py` need Playwright. To use your installed Chrome instead of Playwright's, set `CHROME_PATH` to its location.

## Before every push

```
python3 tools/check_site.py
python3 tools/browser_check.py
```

Both must say they passed. After a change to the math (`js/03-helpers.js` or `js/04-underwriting.js`), also run `python3 tools/test_math.py`.

| Script | What it does |
| --- | --- |
| `check_site.py` | Static checks, no browser needed. Every internal link and sitemap URL exists, every real town page is in the sitemap, JSON-LD parses, titles are 61 characters or fewer and descriptions 160 or fewer, no ZIP's county disagrees with its municipality, and town intro prices are rounded. |
| `browser_check.py` | Headless Chrome at desktop and phone width. The homepage opens with its map colored, its "Find a town or ZIP" box selects Iselin and zooms in and "Show whole state" zooms out, on phones a tap on a small ZIP zooms in and a second tap picks it, its "See all N places" button opens Where to buy with the same count at $120k, Back returns to the homepage, no JavaScript errors on any tab for buyers or investors, and a town page and an old forwarding address work. It blocks GoatCounter so tests don't count as visits. Add `--shots out/` to save screenshots of every tab. |
| `test_math.py` | Unit tests for the money math. Calls the app's own functions in headless Chrome: loan payments and balances against the textbook formula, NJ transfer fees worked by hand, IRR, and rules that must hold for every ZIP and property type in the underwriting model (cash flow = NOI minus debt, 5+ unit loan terms, FHA house hack, stress case never beats the base case). Needs Playwright. |
| `build_towns.py` | Builds every town page, the Towns page (`towns/index.html`) and `towns/towns.json` from `index.html`'s data (it reads the app's computed ZIP list in headless Chrome, so the numbers match the app). Dry run by default: says which files would change and shows the first differences; `--show <town-address>` prints every change on one page; `--apply` writes. Towns and their ZIPs (main ZIP first) come from `towns/towns.json`. Run it after any data refresh or template change. Never hand-edit town pages. Needs Playwright. |
| `seo_titles.py` | Rebuilds titles, meta descriptions, breadcrumb JSON-LD and rounded intro prices from each page's own content. Dry run by default; add `--apply` to write. Town pages now get the same titles from `build_towns.py`; this is still the tool for the homepage and the directory. |
| `og/og.html` and `og/render_og.py` | The share image shown when the link is posted. Update the three monthly costs in `og.html` to match the homepage card, then run `python3 tools/og/render_og.py` to rewrite `og-image.png`. |
| `og/render_icon.py` | Draws `apple-touch-icon.png` (the phone home-screen icon) from the logo mark. Run `python3 tools/og/render_icon.py` after changing the logo. |

## oneoff/

Changes already applied, kept as a record and as worked examples of changing the data and patching every town page the same way. Don't run them again; they check that the old text is present and stop if it isn't.

- `2026-12-07-fix-counties.py`: ZIP 08887 moved to Readington and 07865 to Warren County, with forwarding pages, the towns index, `towns.json`, the sitemap and the "similar towns" lists.
- `2026-12-07-hero-card-fix.py`: the homepage card uses Where to buy's defaults.

## Still missing

- A data refresh script (Zillow, Freddie Mac, NJ tax rates) that updates `index.html`'s data and then runs `build_towns.py --apply`.
