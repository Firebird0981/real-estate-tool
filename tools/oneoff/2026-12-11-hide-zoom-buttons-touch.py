#!/usr/bin/env python3
"""One-time patch (Dec 11, 2026): hide the map's + and − buttons on touch screens.

Phones and tablets zoom the homepage map by pinching (and tapping a small ZIP zooms in),
so the buttons only covered part of the map there. Computers keep them: they are the
only way to zoom with a mouse.
Run once from the repo root: python3 tools/oneoff/2026-12-11-hide-zoom-buttons-touch.py
"""
import sys
P = "index.html"
s = open(P, encoding="utf-8").read()
old = "#home .hm-zoom button:disabled{opacity:.45;cursor:default}\n"
if s.count(old) != 1:
    sys.exit("zoom button CSS not found")
s = s.replace(old, old + "@media (hover:none) and (pointer:coarse){#home .hm-zoom{display:none}}\n")
open(P, "w", encoding="utf-8").write(s)
print("patched", P)
