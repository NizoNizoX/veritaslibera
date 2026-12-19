# -*- coding: utf-8 -*-
"""Build derived search/date index (index.json) from cases.json + vk-dates sidecars.
Index is an artifact: cards are always the source of truth. Regenerate, never hand-edit."""
import os, re, json, io, html

B = r"C:/Users/nizo"
R = B + r"/AppData/Local/hermes/cache/scratch/veritaslibera"

def strip_tags(t):
    return html.unescape(re.sub(r"<[^>]+>", " ", t or "")).strip()

cases = json.load(io.open(R + r"/cases.json", encoding="utf-8"))
side_dir = B + r"/vk-dates"

def sk_card(slug):
    for c in cases["sk"] + cases["cz"] + cases["hu"] + cases["eu"]:
        if c["slug"] == slug: return c
    return None

sk_by_slug = {c["slug"]: c for c in cases["sk"]}
sk_mut = {}
for arr in ("sk_cz", "sk_hu", "sk_eu"):
    for c in cases.get(arr, []):
        sk_mut[c["slug"]] = c
en_by_slug = {c["slug"]: c for c in cases["en"]}

def display_card(slug):
    return sk_by_slug.get(slug) or sk_mut.get(slug) or sk_card(slug)

events, persons, fulltext = [], [], []
for coll, langkey in (("sk", "sk"),):
    pass

# universe: every card id = slug; original text per language lives in arrays; we index
# timeline/courts from the SK mutation (sk originals are native; cz/hu/eu from sk_* mutations) so
# search UI (SK) matches results; plus keep original label from the *md* card if present.
seen = set()
order = [c["slug"] for c in cases["sk"]] + [c["slug"] for c in cases["cz"]] + \
        [c["slug"] for c in cases["hu"]] + [c["slug"] for c in cases["eu"]]
by_slug = {}
for arr in ("sk", "cz", "hu", "eu", "sk_cz", "sk_hu", "sk_eu", "en"):
    for c in cases[arr]:
        by_slug.setdefault(c["slug"], {})[arr if arr != "sk" else "sk"] = c

for slug in order:
    if slug in seen: continue
    seen.add(slug)
    disp = display_card(slug) or by_slug[slug].get("sk")
    if not disp: continue
    country = disp.get("country") or ("SK" if slug in sk_by_slug else ("CZ" if "cz" in by_slug[slug] else ("HU" if "hu" in by_slug[slug] else "EU")))
    sec = disp.get("sections", {})
    sd = {}
    p = f"{side_dir}/{slug}.dates.json"
    if os.path.exists(p):
        sd = json.load(io.open(p, encoding="utf-8"))
    tl = sec.get("timeline", []) or []
    ct = sec.get("courts", []) or []
    ds = sd.get("timeline", []) or []
    dc = sd.get("courts", []) or []
    for i, t in enumerate(tl):
        events.append({"c": slug, "k": 1 if len(t) > 2 and t[2] is True else 0,
                       "d": ds[i] if i < len(ds) else None, "l": t[0], "t": t[1], "y": country})
    for i, t in enumerate(ct):
        events.append({"c": slug, "k": 1 if len(t) > 2 and t[2] is True else 0, "court": 1,
                       "d": dc[i] if i < len(dc) else None, "l": t[0], "t": t[1], "y": country})
    for f in sec.get("figures", []) or []:
        persons.append({"c": slug, "n": f[0], "r": f[1] if len(f) > 1 else ""})
    blob = " ".join([disp.get("title", ""), disp.get("desc", ""), strip_tags(sec.get("intro", ""))] +
                    [t[0] + " " + t[1] for t in tl] + [t[0] + " " + t[1] for t in ct] +
                    [f"{f[0]} {f[1] if len(f)>1 else ''}" for f in sec.get("figures", [])] +
                    [str(x) for x in sec.get("financial", [])])
    import unicodedata
    blob = re.sub(r"\s+", " ", html.unescape(strip_tags(blob))).lower()
    blob_ascii = unicodedata.normalize("NFD", blob).encode("ascii", "ignore").decode()
    fulltext.append({"c": slug, "b": blob + " " + blob_ascii})

events.sort(key=lambda e: e["d"] or "9999", reverse=True)
out = {"v": "20261218b", "events": events, "persons": persons, "full": fulltext}
io.open(R + r"/index.json", "w", encoding="utf-8").write(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
have_d = sum(1 for e in events if e["d"])
print(f"index.json: events={len(events)} (date_iso {have_d} = {100*have_d//max(1,len(events))}%), persons={len(persons)}, full={len(fulltext)}, bytes={os.path.getsize(R+'/index.json')}")
