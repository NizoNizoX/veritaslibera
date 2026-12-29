# -*- coding: utf-8 -*-
"""Rebuild cases.json — v2: rescue legacy entries from git HEAD cases.json, normalize enums."""
import json, io, os, re, subprocess

B = r"C:/Users/nizo"
R = f"{B}/AppData/Local/hermes/cache/scratch/veritaslibera"
SK_CANON = {"Politika","Korupcia","Organizovaný zločin","Podsvetie 90. rokov","Justícia","Nevyriešené prípady","Verejné financie","Nebezpečné zbrane"}
CZ2SK = {"Korupce":"Korupcia","Veřejné finance":"Verejné financie","Politika":"Politika","Justice":"Justícia","Organizovaný zločin":"Organizovaný zločin"}
EN2SK = {"Corruption":"Korupcia","Politics":"Politika","Public finances":"Verejné financie","Justice":"Justícia","Organized crime":"Organizovaný zločin"}
EN_ORIG = {"daphne-caruana-galizia", "russian-laundromat", "ibiza-strache",
           "vitals-steward", "electrogas", "furtul-miliardului", "gutul-sor",
           "anglo-irish", "siteserv", "luxleaks"}  # EN originals; DE April/Mai overlap
EN_ONLY = re.compile(r'\b(January|February|March|April|May|June|July|October)\b')
# DE/AT originals legitimately share these spellings with English (April, August, September, November)
DE_SAFE_MONTHS = re.compile(r'\b(April|August|September|November)\b')
TITLE_FIX = {
 ("kauza-dozimetr","en"): "Dozimetr: corruption at Prague transit firm",
 ("tenisovy-svaz-kaderka","en"): "Czech Tennis Association: Kaderka frauds",
}

def load(p):
    d = json.load(io.open(p, encoding="utf-8"))
    return d[0] if isinstance(d, list) else d

# rescue previous cases.json (has sk_cz/en for first CZ batch that lack files)
prev = json.load(io.open(f"{B}/vk-prev-cases.json", encoding="utf-8"))
prev_skcz = {c["slug"]: c for c in prev.get("sk_cz", [])}
prev_en = {c["slug"]: c for c in prev.get("en", [])}
prev_cz = {c["slug"]: c for c in prev.get("cz", [])}

def pick(dirname, slug, suffix):
    pu = os.path.join(B, dirname, slug + suffix)
    pr = os.path.join(R, dirname, slug + suffix)
    return load(pu if os.path.exists(pu) else pr) if (os.path.exists(pu) or os.path.exists(pr)) else None

def slugs_in(dirname, suffix):
    out = set()
    for base in (R, B):
        d = os.path.join(base, dirname)
        if os.path.isdir(d):
            out |= {f[:-len(suffix)] for f in os.listdir(d) if f.endswith(suffix)}
    return sorted(out)

# --- SK ---
master = json.load(io.open(f"{B}/veritaslibera-cases-master.json", encoding="utf-8"))["cases"]
inline = json.load(io.open(f"{B}/vk-inline-cases.json", encoding="utf-8"))["cases"]
DUP = {'gorila','basternak','vahostav','nastenkovy-tender','kuciak'}
sk_list = list(master) + [c for c in inline if c["slug"] not in DUP]
have = {c["slug"] for c in sk_list}
for s in slugs_in("vk-cases", ".json"):
    if s not in have:
        _pu = os.path.join(B, "vk-cases", s + ".json"); _pr = os.path.join(R, "vk-cases", s + ".json")
        sk_list.append(load(_pu if os.path.exists(_pu) else _pr))

LEGACY_KAT = {"sasanka": "Politika", "ct": "Korupcia", "ktag": "Verejné financie",
              "pandemicka-obstaravania": "Korupcia", "vojna-v-policii": "Politika", "zrusenie-sps": "Politika"}
for c in sk_list:
    if not c.get("kategoria") and c["slug"] in LEGACY_KAT:
        c["kategoria"] = LEGACY_KAT[c["slug"]]

# fix legacy inline quirks
MONTH_FIX = {"September":"september","October":"október","November":"november","December":"december","August":"august","July":"júl","June":"jún","May":"máj","April":"apríl","March":"marec","February":"február","January":"január"}
for c in sk_list:
    if c["slug"] in ("ct","zrusenie-sps","pandemicka-obstaravania"):
        if not re.fullmatch(r"\d{4}(\u2013\d{4}|\u2013)", c.get("period","")):
            c["period"] = re.sub(r"(\d{4}).*?(\d{4})", r"\1\u2013\2", c["period"]) if re.search(r"\d{4}.*\d{4}", c.get("period","")) else "2020\u2013"
        for sec in ("timeline","courts"):
            for t in c["sections"].get(sec, []):
                t[0] = EN_ONLY.sub(lambda m: MONTH_FIX[m.group(0)], t[0])

# --- CZ / HU ---
cz, sk_cz, hu, sk_hu = [], [], [], []
for s in slugs_in("vk-cz", ".md.json"):
    c = pick("vk-cz", s, ".md.json") or prev_cz.get(s)
    if c: cz.append(c)
    t = pick("vk-cz", s, ".sk.json") or prev_skcz.get(s)
    if t: sk_cz.append(t)
for s in slugs_in("vk-hu", ".md.json"):
    c = pick("vk-hu", s, ".md.json")
    if c: hu.append(c)
    t = pick("vk-hu", s, ".sk.json")
    if t: sk_hu.append(t)
eu, sk_eu = [], []
for s in slugs_in("vk-eu", ".md.json"):
    c = pick("vk-eu", s, ".md.json")
    if c: eu.append(c)
    t = pick("vk-eu", s, ".sk.json")
    if t: sk_eu.append(t)

# --- EN ---
en_map = {}
for c in sk_list:
    e = pick("vk-en", c["slug"], ".json") or prev_en.get(c["slug"])
    if e: en_map[c["slug"]] = e
for s in {c["slug"] for c in cz} | {c["slug"] for c in hu} | {c["slug"] for c in eu}:
    e = (pick("vk-cz", s, ".en.json") if any(c["slug"]==s for c in cz) else None) or (pick("vk-hu", s, ".en.json") if any(c["slug"]==s for c in hu) else None) or (pick("vk-eu", s, ".en.json") if any(c["slug"]==s for c in eu) else None) or prev_en.get(s)
    if e: en_map[s] = e

# --- normalize enums + titles ---
STAV_MAP = {"nevyresene": "nevyriešené", "uzavrene": "uzavreté (právoplatné)", "uzavreté": "uzavreté (právoplatné)",
            "bežíci": "behí", "bežiaci": "behí",
            "unresolved": "nevyriešené", "closed": "uzavreté (právoplatné)", "ongoing": "behí", "open": "behí"}
def norm(c, mode):
    k = c.get("kategoria")
    if k in CZ2SK:
        if mode == "orig": c.setdefault("kategoria_cz", k)
        c["kategoria"] = CZ2SK[k]
    elif mode == "en" and k in EN2SK:
        c["kategoria"] = EN2SK[k]
    if c.get("stav") in STAV_MAP: c["stav"] = STAV_MAP[c["stav"]]
    key = (c.get("slug"), mode)
    if key in TITLE_FIX: c["title"] = TITLE_FIX[key]
for lst, mode in ((sk_cz,"sk"),(sk_hu,"sk"),(sk_eu,"sk"),(list(en_map.values()),"en"),(cz,"orig"),(hu,"orig"),(eu,"orig"),(sk_list,"orig")):
    for c in lst: norm(c, mode)

# --- sync facets & period from original into translations ---
orig_by = {}
for c in sk_list + cz + hu + eu:
    orig_by.setdefault(c["slug"], c)
SYNC_KEYS = ("period","emoji","kategoria","country","themes","stav","rok_zaciatok","rok_koniec","overeno")
for c in sk_list + cz + hu + eu:
    if not c.get("overeno"): c["overeno"] = "2026-12-18"
def sync_variant(c):
    o = orig_by.get(c.get("slug"))
    if not o: return
    for k in SYNC_KEYS:
        if o.get(k) is not None: c[k] = o[k]
for c in list(en_map.values()) + sk_cz + sk_hu + sk_eu:
    sync_variant(c)

# --- validate ---
problems = []
def check(c, mode):
    e = []
    if len(c.get("title","")) > 50: e.append("title>50:" + c["title"])
    if c.get("kategoria") not in SK_CANON: e.append("kategoria:" + str(c.get("kategoria")))
    if not re.fullmatch(r"\d{4}(\u2013\d{4}|\u2013)", c.get("period","")): e.append("period:" + c.get("period",""))
    if mode != "en" and c.get("slug") not in EN_ORIG:
        tl = c.get("sections",{}).get("timeline",[]) + c.get("sections",{}).get("courts",[])
        blob = json.dumps([t[0] for t in tl], ensure_ascii=False)
        if mode == "orig" and c.get("country") in ("DE","AT"):
            blob = DE_SAFE_MONTHS.sub("", blob)
        if EN_ONLY.search(blob): e.append("en-months")
    return [(c.get("slug"), mode, x) for x in e]
for c in sk_list + cz + hu + eu: problems += check(c, "orig")
for c in sk_cz + sk_hu + sk_eu: problems += check(c, "sk")
for c in en_map.values(): problems += check(c, "en")

out = {"sk": sk_list, "en": list(en_map.values()), "cz": cz, "sk_cz": sk_cz, "hu": hu, "sk_hu": sk_hu, "eu": eu, "sk_eu": sk_eu}
io.open(f"{R}/cases.json", "w", encoding="utf-8").write(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print("sk", len(sk_list), "| en", len(out["en"]), "| cz", len(cz), "sk_cz", len(sk_cz), "| hu", len(hu), "sk_hu", len(sk_hu), "| eu", len(eu), "sk_eu", len(sk_eu))
print("problems:", len(problems))
for p in problems[:25]: print("  !", *p)
