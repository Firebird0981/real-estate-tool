# Garden State Yield

[![Site checks](https://github.com/Firebird0981/real-estate-tool/actions/workflows/checks.yml/badge.svg)](https://github.com/Firebird0981/real-estate-tool/actions/workflows/checks.yml)

Free New Jersey home-buying and rental-investing tools. Type an income and see which towns fit, using each town's real property tax. Check a single home or rental deal. Browse 437 town pages.

**Live site:** https://firebird0981.github.io/real-estate-tool/

| Desktop | Phone |
| --- | --- |
| ![Homepage on desktop](docs/screenshots/home-desktop.png) | ![Homepage on a phone](docs/screenshots/home-phone.png) |

Every number is an estimate from public data. This is not financial, legal or real estate advice, and the site is not run by a licensed NJ agent, broker or lender.

## What it does

- **Where to buy:** the homes that fit an income, by ZIP code, on a map colored by fit, with schools, reported crime, commute, flood risk and the monthly cost.
- **Check a home:** a monthly cost and verdict for one address, with a live lookup of its New Jersey tax record.
- **Investor tools:** rental, house-hack, BRRRR, flip and short-term-rental underwriting for every ZIP, with stress cases and a confidence score.
- **Town pages:** 437 static pages, one per town, with the same numbers as the app.

## How it is built

A static site with no server and no build step, served by GitHub Pages.

| Part | What it is |
| --- | --- |
| `index.html` | Page markup and the embedded JSON data blocks (prices, rents, taxes, crime, schools, flood, commute, HUD rents). |
| `styles.css` | The stylesheet. |
| `js/01-data.js` ... `js/15-cloud-sync.js` | The app, in load order: data and lookups, state, helpers and loan math (`03`), the underwriting model (`04`), each view, wiring, glossary, leads and reports, the NJ tax-record search (`14`), cloud sync. Plain scripts that share globals, not modules. |
| `js/home.js` | The homepage map and answer card. |
| `js/a11y.js` | Screen-reader and focus handling. |
| `towns/` | The 437 generated town pages, the Towns page and its search index. |
| `tools/` | Python scripts that build the town pages, check the site and test the math. |

Everything runs in the browser, and what a visitor types stays in their browser. The only live call is the tax-record lookup, which queries the New Jersey Office of GIS parcel service. The public data sets (Zillow, Freddie Mac, NJ Division of Taxation, HUD, NJ State Police, NJ School Performance Reports, NJ Transit, FEMA) are refreshed into the static files ahead of time.

The town pages are generated: `tools/build_towns.py` opens the app in headless Chrome, reads its computed numbers and writes the pages, so they always match the app. Never edit them by hand.

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. To match the live address paths exactly, see `CLAUDE.md`.

## Checks

```
pip install playwright
python3 -m playwright install chromium

python3 tools/check_site.py      # links, sitemap, structured data, titles, county data
python3 tools/browser_check.py   # headless Chrome at desktop and phone width
python3 tools/test_math.py       # loan, transfer-fee, IRR and underwriting math
```

All three must pass before anything is pushed to `main`. See `tools/README.md` for the rest of the scripts.

## Data sources

Zillow Research (home values and rents), Freddie Mac (30-year rate), NJ Division of Taxation (tax rates, SR-1A sales), HUD (Fair Market Rents), NJ State Police (crime), NJ School Performance Reports, NJ Transit, FEMA (flood), US Census (ACS). The dates for each are shown in the app's Help & data tab.
