#!/usr/bin/env python3
"""Render the share image (og-image.png, 1200x630) from tools/og/og.html.

    python3 tools/og/render_og.py

Edit og.html first. Its card shows the homepage's $120k example (Vernon, Montague, Roebling):
when rates or prices change, copy the monthly costs from the homepage card into og.html, then
run this. Needs Playwright (see tools/README.md) and an internet connection for the fonts.
Set CHROME_PATH to use an installed Chrome.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent

with sync_playwright() as p:
    kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
    browser = p.chromium.launch(**kw)
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    page.goto((HERE / "og.html").as_uri(), wait_until="networkidle")
    page.wait_for_timeout(500)
    page.screenshot(path=str(ROOT / "og-image.png"))
    browser.close()
print("Wrote og-image.png")
