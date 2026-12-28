# -*- coding: utf-8 -*-
"""Print one card's context from cases.json (read-only; for sweep children).
Usage: python sweep-20261228/show_card.py <slug>
"""
import json, re, sys
R = r"C:/Users/user/vk/veritaslibera"
c = json.load(open(R + "/cases.json", encoding="utf-8"))
slug = sys.argv[1]
def plain(s): return re.sub(r"<[^>]+>", "", s or "")
for k in ("sk", "cz", "hu", "eu"):
    for x in c[k]:
        if x["slug"] == slug:
            print("slug:", slug, "| country:", x.get("country", "SK"), "| stav:", x.get("stav"), "| period:", x.get("period"))
            print("title:", x.get("title"))
            print("desc:", x.get("desc"))
            print("intro:", plain(x["sections"].get("intro", ""))[:1500])
            print("timeline:")
            for t in x["sections"].get("timeline", []):
                print("  -", t[0], "|", plain(t[1])[:220], "|", t[2])
            print("courts:")
            for t in x["sections"].get("courts", []):
                print("  -", t[0], "|", plain(t[1])[:200], "|", t[2])
            print("sources:", " · ".join(re.findall(r">([^<]+)</a>", x["sections"].get("sources_intro", ""))))
            sys.exit(0)
print("not found")
