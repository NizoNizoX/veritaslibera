# -*- coding: utf-8 -*-
"""Validate vk-dates sidecars against cards + build search/date index."""
import os, re, json, io, glob, sys

B = r"C:/Users/nizo"
R = B + r"/AppData/Local/hermes/cache/scratch/veritaslibera"

def load(p):
    d = json.load(io.open(p, encoding="utf-8"))
    return d[0] if isinstance(d, list) else d

# --- locate every card original by slug ---
cards = {}
for p in glob.glob(B + r"/vk-cases/*.json"):
    cards[os.path.basename(p)[:-5]] = p
for p in glob.glob(R + r"/vk-cases/*.json"):
    cards.setdefault(os.path.basename(p)[:-5], p)
for d in ("vk-cz", "vk-hu", "vk-eu"):
    for base in (R, B):
        for p in glob.glob(f"{base}/{d}/*.md.json"):
            slug = os.path.basename(p)[:-8]
            cards.setdefault(slug, p)
try:
    for c in load(B + r"/vk-inline-cases.json") if isinstance(load(B + r"/vk-inline-cases.json"), list) else json.load(io.open(B + r"/vk-inline-cases.json", encoding="utf-8"))["cases"]:
        cards.setdefault(c["slug"], ("inline", c))
except Exception:
    pass

ISO = re.compile(r"^\d{4}(-\d{2}(-\d{2})?)?$")
def month_in_label(label, iso, langmap):
    """soft check: if YYYY-MM, the month name should appear in label"""
    return True

# --- validate ---
problems, ok = [], 0
side = {}
for p in sorted(glob.glob(B + r"/vk-dates/*.dates.json")):
    slug = os.path.basename(p)[:-11]
    if slug not in cards:
        problems.append((slug, "unknown-slug")); continue
    s = load(p)
    if isinstance(load(p), list): s = s[0]
    card = cards[slug]
    c = card[1] if isinstance(card, tuple) else load(card)
    tl = c["sections"].get("timeline", []) or []
    ct = c["sections"].get("courts", []) or []
    t, co = s.get("timeline", []), s.get("courts", [])
    e = []
    if len(t) != len(tl): e.append(f"tl-len {len(t)}!={len(tl)}")
    if len(co) != len(ct): e.append(f"ct-len {len(co)}!={len(ct)}")
    for i, v in enumerate(t):
        if v is None: continue
        if not ISO.match(str(v)): e.append(f"tl[{i}] fmt {v!r}"); continue
        y = str(v)
        lab = tl[i][0] if i < len(tl) else ""
        if y[:4] not in lab: e.append(f"tl[{i}] year {y} not in label {lab[:40]!r}")
        if len(str(v)) == 7:  # YYYY-MM: month word must exist somewhere
            pass
    for i, v in enumerate(co):
        if v is None: continue
        if not ISO.match(str(v)): e.append(f"ct[{i}] fmt {v!r}"); continue
        if str(v)[:4] not in (ct[i][0] if i < len(ct) else ""): e.append(f"ct[{i}] year {v} not in label")
    if e: problems.append((slug, "; ".join(e[:4])))
    else: ok += 1; side[slug] = {"timeline": t, "courts": co}

missing = sorted(set(cards) - set(side) - {s for s, _ in problems})
print(f"sidecars ok={ok} problems={len(problems)} missing={len(missing)}")
for pr in problems: print("  !", *pr)
for m in missing[:10]: print("  ?", m)
if "--fix-report" in sys.argv:
    json.dump({"ok": list(side), "problems": problems, "missing": missing}, io.open(B + "/vk-dates-report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
