#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Validate contributor PR card batches. Standalone stdlib — used by CI.
Usage: validate_pr.py file1.json ...   (vk-*/ and vk-dates/ paths are checked)"""
import json, re, sys, os

SK_CANON = {"Politika","Korupcia","Organizovaný zločin","Podsvetie 90. rokov","Justícia","Nevyriešené prípady","Verejné financie","Nebezpečné zbrane"}
STAV = {"behí","uzavreté (právoplatné)","nevyriešené"}
ISO = re.compile(r"^\d{4}(-\d{2}(-\d{2})?)?$")
PERIOD = re.compile(r"^\d{4}(\u2013\d{4}|\u2013)$")
HREF = re.compile("href=['\"](https?://[^'\"]+)['\"]")
CARD = re.compile(r"^(vk-(?!dates)[a-z0-9]+|vk-cases|vk-en)/(.+)$")
VARI = re.compile(r"(.+)\.(md|en|sk)\.json$")

def load(path):
    with open(path, encoding="utf-8") as f:
        d = json.load(f)
    return d[0] if isinstance(d, list) else d

def kind_of(base):
    m = VARI.match(base)
    if m: return m.group(1), {"md":"orig","en":"en","sk":"sk"}[m.group(2)]
    return base[:-5], "orig"

def check_card(path, present):
    errs = []
    try:
        c = load(path)
    except Exception as e:
        return [f"{path}: JSON parse: {e}"]
    base = os.path.basename(path)
    slug, kind = kind_of(base)
    if c.get("kategoria") not in SK_CANON:
        errs.append(f"{path}: kategoria '{c.get('kategoria')}' not canonical SK enum")
    if kind == "en" and not c.get("kategoria_en"):
        errs.append(f"{path}: en file needs kategoria_en")
    if len(c.get("title", "")) > 50 or not c.get("title"):
        errs.append(f"{path}: title length {len(c.get('title',''))}")
    if not PERIOD.match(c.get("period", "")):
        errs.append(f"{path}: period must be YYYY-U2013YYYY / YYYY-U2013")
    if c.get("stav") and c["stav"] not in STAV:
        errs.append(f"{path}: stav '{c['stav']}' invalid")
    if not c.get("country"):
        errs.append(f"{path}: country missing")
    if not c.get("emoji") or len(c["emoji"]) > 2:
        errs.append(f"{path}: emoji missing/odd")
    sec = c.get("sections") or {}
    for arr in ("timeline", "courts"):
        for i, t in enumerate(sec.get(arr, []) or []):
            if not (isinstance(t, list) and 2 <= len(t) <= 3):
                errs.append(f"{path}: {arr}[{i}] must be [date,event(,true|null)]")
    tl = sec.get("timeline", []) or []
    if kind == "orig":
        if not (6 <= len(tl) <= 10): errs.append(f"{path}: timeline {len(tl)} entries, need 6-10")
        k = sum(1 for t in tl if len(t) == 3 and t[2] is True)
        if not (1 <= k <= 3): errs.append(f"{path}: timeline key-true count {k}, need 1-3")
        if not (3 <= len(sec.get("figures", []) or []) <= 6):
            errs.append(f"{path}: figures count outside 3-6")
        srcs = sec.get("sources_intro", "") or ""
        urls = HREF.findall(srcs)
        if len(urls) < 3: errs.append(f"{path}: sources_intro needs >=3 https anchors, found {len(urls)}")
        if srcs and not srcs.lstrip().startswith("<a"): errs.append(f"{path}: sources_intro must start with <a>")
        if (sec.get("intro", "") or "").count("<p") < 2: errs.append(f"{path}: intro needs 2-3 <p>")
        dpath = os.path.join("vk-dates", slug + ".dates.json")
        if dpath not in present and not os.path.exists(dpath):
            errs.append(f"{path}: missing {dpath}")
        else:
            try:
                d = load(dpath)
                if len(d.get("timeline", [])) != len(tl): errs.append(f"{path}: sidecar timeline length != card")
                if len(d.get("courts", [])) != len(sec.get("courts", []) or []): errs.append(f"{path}: sidecar courts length != card")
                for v in (d.get("timeline", []) + d.get("courts", [])):
                    if v is not None and not ISO.match(str(v)): errs.append(f"{path}: sidecar value '{v}' not ISO/null")
            except Exception as e:
                errs.append(f"{dpath}: JSON: {e}")
    return errs

def main(argv):
    files = [p.replace("\\", "/") for p in argv]
    present = set(files)
    card_files = [f for f in files if CARD.match(f) and not f.endswith(".dates.json")]
    if not card_files:
        print("no card files in this PR")
        return 0
    errs = []
    for f in card_files:
        if os.path.exists(f):
            errs += check_card(f, present)
    # completeness: every non-SK dir needs md+en+sk
    seen = {}
    for f in card_files:
        d = f.split("/")[0]
        base = os.path.basename(f)
        slug, kind = kind_of(base)
        if d in ("vk-cases", "vk-en") or d.startswith("vk-"):
            seen.setdefault((d if d not in ("vk-cases",) else "SK"), set()).add((slug, kind))
    sk_slugs = {s for s, k in seen.get("SK", set())} | {s for s, k in seen.get("vk-cases", set())}
    for slug in {s for s, _ in seen.get("SK", set())}:
        if not any(s == slug for s, _ in seen.get("vk-en", set())) and not os.path.exists(f"vk-en/{slug}.json"):
            errs.append(f"WARN {slug}: SK card without vk-en/{slug}.json in PR")
    for d, pairs in seen.items():
        if d in ("SK", "vk-en"): continue
        for slug in {s for s, _ in pairs}:
            got = {k for s, k in pairs if s == slug}
            need = {"orig", "en", "sk"} - got
            if need: errs.append(f"{slug}: {d}/ missing variants {sorted(need)} (md+en+sk required)")
    hard = [e for e in errs if not e.startswith("WARN")]
    for e in errs: print(("•" if e.startswith("WARN") else "x"), e)
    print(f"checked {len([f for f in card_files if os.path.exists(f)])} files, {len(hard)} errors")
    return 1 if hard else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
