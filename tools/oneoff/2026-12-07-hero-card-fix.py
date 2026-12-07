#!/usr/bin/env python3
"""Make the homepage "$120k" card use the same defaults and count as Where to buy.

Before: the card filters with a stricter crime cutoff (35) and a flood filter, but says "N of 547 ZIP codes",
so it shows 6 while Where to buy shows 12 for the same $120k income.
After: the card starts from Where to buy's own defaults (readBuyer) and says "N of M ZIP codes that pass
the default safety filter", so both places show the same number.
Usage: python3 03-hero-card-fix.py /path/to/real-estate-tool/index.html
"""
import sys
p = sys.argv[1]; s = open(p, encoding="utf-8").read()
old1 = 'const b = {inc:120000, debt:0, cash:0, loan:"conv", down:10, rate:+(NJ.mortgage30||7).toFixed(3), safe:35, flood:"no", pri:"liv"};\n  const rows = buyerRows(b).filter(r=>r.st==="ok" && r.safe>=35 && r.c.flood<2 && !AGE55[r.c.zip]);'
new1 = 'const b = {...readBuyer(), inc:120000, price:0, nyc:0, debt:0, cash:0};\n  const pool = buyerRows(b).filter(r=>r.safe>=b.safe && !(b.flood==="yes" && r.c.flood>=2) && !AGE55[r.c.zip]);\n  const rows = pool.filter(r=>r.st==="ok");'
old2 = '<b>${rows.length}</b> of ${ZIPP.length} ZIP codes have a typical home under 28% of this income.'
new2 = '<b>${rows.length}</b> of ${pool.length} ZIP codes that pass the default safety filter have a typical home under 28% of this income.'
old3 = 'Typical home, 10% down, ${b.rate}% rate, areas with lower reported crime.'
new3 = 'Typical home, ${b.down}% down, ${b.rate}% rate, areas with lower reported crime.'
if new1 in s: print("already applied"); sys.exit()
for o, n in ((old1, new1), (old2, new2), (old3, new3)):
    assert s.count(o) == 1, "pattern not found: " + o[:60]
    s = s.replace(o, n)
open(p, "w", encoding="utf-8").write(s); print("patched", p)
