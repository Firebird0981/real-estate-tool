"""Remove every `@media (prefers-color-scheme: dark) { ... }` block from styles.css.

One-time change (2026-12-16): the site is light-only. Brace-aware, so nested rules inside
a block are removed with it. Run from the repo root: python3 tools/oneoff/2026-12-16-remove-dark-mode.py
"""
import re, sys

PATH = "styles.css"
src = open(PATH, encoding="utf-8").read()
pat = re.compile(r"@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)\s*\{")
out, i, removed = [], 0, 0
while True:
    m = pat.search(src, i)
    if not m:
        out.append(src[i:])
        break
    out.append(src[i:m.start()])
    depth, j = 1, m.end()
    while depth and j < len(src):
        c = src[j]
        depth += (c == "{") - (c == "}")
        j += 1
    if depth:
        sys.exit("unbalanced braces after dark block at offset %d" % m.start())
    removed += 1
    # swallow the trailing newline so no blank-line gaps pile up
    if src[j:j+1] == "\n":
        j += 1
    i = j
res = "".join(out)
res = re.sub(r"\n{3,}", "\n\n", res)
open(PATH, "w", encoding="utf-8").write(res)
print("removed", removed, "dark blocks;", len(src.splitlines()), "->", len(res.splitlines()), "lines")
