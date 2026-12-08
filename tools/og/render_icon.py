#!/usr/bin/env python3
"""Render apple-touch-icon.png (180x180) from the site's logo mark.

    python3 tools/og/render_icon.py

The mark is the dark green square with the house outline used in every header (Dec 8, 2026).
iPhones round the corners themselves, so the icon is a full square. Needs Playwright.
Set CHROME_PATH to use an installed Chrome.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent.parent
SVG = ('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 28 28">'
       '<rect width="28" height="28" fill="#1f4a37"/>'
       '<path d="M7 14.5 14 8.5l7 6V21H7z" fill="none" stroke="#f6f2ea" stroke-width="1.8" stroke-linejoin="round"/></svg>')

with sync_playwright() as p:
    kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
    browser = p.chromium.launch(**kw)
    page = browser.new_page(viewport={"width": 180, "height": 180})
    page.set_content('<html><body style="margin:0">' + SVG + '</body></html>')
    page.screenshot(path=str(ROOT / "apple-touch-icon.png"))
    browser.close()
print("Wrote apple-touch-icon.png")
