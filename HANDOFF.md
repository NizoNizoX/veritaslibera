# Veritas Libera — HANDOFF (19. 12. 2026, večer)

> Startovací bod pre novú session / nového agenta. Tento súbor je v repozitári — po ňom
> nasleduj `RUNBOOK-DEEPSEEK.md` (generovanie kariet) a `AGENTS.md` (pravidlá obsahu).

## 1. Kde čo je

- **Repo:** https://github.com/NizoNizoX/veritaslibera (verejné; owner `NizoNizoX`)
- **Web:** https://veritaslibera.eu — GitHub Pages z `main`, deploy = push, live ~60–90 s
- **Lokálna working copy (PC Nizo):** `%LOCALAPPDATA%\hermes\cache\scratch\veritaslibera`
  (hlavná; `_val/`, `build_*.py`, `sk_part*.json` sú len scratch, nechaj untracked)
- **API inbox:** Worker `vl-api.milos-niznansky.workers.dev/api/submit`
  (CF acct `42d175dd20a6f76729960caa88a2f6e0`, KV ns `0f43c5975e2b4e32bae4f3980c072ea7`)
  Deploy: `python deploy_worker.py` (scratch) — priamy multipart PUT
  `/accounts/{acct}/workers/scripts/vl-api` s bindings [kv INBOX, secret ADMIN_TOKEN z
  `C:/Users/nizo/vk-admin-token.txt`]; wrangler zlyhá (token nemá Workers Deployments scope).
  CORS: allowlist len veritaslibera.eu / nizonizox.github.io / 127.0.0.1:8792, cudzie originy
  nedostávajú ACAO vobec (19.12. overene OPTIONS testom).
- **Cloudflare (veritaslibera.eu, zone `af51c1fc03e175a04752ef760b2d2d33`, Free):** security headers
  ruleset `06c34f9779f94eb98bd40dd560a99a7c` (fáza `http_response_headers_transform`) — CSP
  (`default-src 'self'` plná strict, `frame-src youtube-nocookie+youtube`, `connect-src workers.dev inbox`), XFO/XCTO/RP/PP/COOP/CORP,
  HSTS override s includeSubDomains. Min TLS 1.2. CAA: pki.goog + letsencrypt.org.
  DMARC `p=quarantine` (domain je receive-only cez Email Routing). DNSSEC: **active** — DS
  `2371 13 2 4463CE5A…AE4E3B` vložené u registra .eu = **Hostinger**
  (hPanel → DNS/Nameservers → DNSSEC: Flags 257, Algorithm 13, Protocol 3, Public Key=BASE64
  DNSKEY `mdsswUyr…KGQ==`, nikdy nie hex digest), reťaz koreň→.eu→zóna overená (AD=1, RRSIG).
  REZERVOVANE vedome: COEP (rozbíja YouTube embeds), HSTS preload (nevratné, needs explicit go).
  Round-2 (GDPR/PCI scan): CSP dotiahnutá na plnú strict (inline style atributy -> utility triedy
  v styles.css, `style-src-attr unsafe-inline` odstránený), NEL/Report-To headery stiahnuté
  transform pravidlom (nie sú zone-setting), embedy presunuté na youtube-nocookie.com,
  súkromie: stránka `#/soukromie` (SK+EN) + odkaz v footeri + consent note pri #/navrh.
  PCI 6.4: "Cloudflare Managed Free Ruleset" (50 pravidiel) je na zóne enabled automaticky —
  netreba nič zakladať; legacy `waf` setting je pre zónu zamknutý (deprecated).
  app.js nesmie obsahovať inline `onclick`/`oninput` — CSP `script-src 'self'` by ich zablokoval;
  UI via data-* + delegácia (commit 20261219d). `.nojekyll` na root je nutný, inak Pages filtruje `.well-known/`.

## 2. Stav archívu (overené live)

- **158 kariet:** 66 SK · 17 CZ · 13 HU · 62 EÚ (8 DE, 7 PL, 5 RO, 3 FR, 6 ES, 6 IT, 1 CZ, 3 AT, 3 BE, 3 DK, 3 MT, 3 MD, 2 HR, 2 SI, 2 EL, 2 PT, 2 IE, 1 LU)
- Kolo8 (29.12.2026): SK `olympic-arena-samorin` (Olympic Arena v Šamoríne za 20 mil. € — Verejné financie, behí; 8 riadkov osi, 6 anchorov, 1 video, overeno 2026-12-29)
- Kolo7 (28.12.2026): HR `agrokor`, `fimi-media`; SI `patria`, `telekom-nova24tv`; EL `novartis-ellada`, `siemens-ote`;
  PT `operacao-marques`, `bes-ges`; IE `anglo-irish`, `siteserv`; LU `luxleaks`
- Kolo6 (28.12.2026): AT `oevp-inseratenaffaere`, `signa-benko`; BE `kazachgate-reynders`, `bpost-krantencontract`;
  DK `britta-nielsen`, `minkkommissionen`; MT `vitals-steward`, `electrogas`; MD `furtul-miliardului`, `gutul-sor`
- Non-SK karta = triplet `vk-<región>/<slug>.{md,en,sk}.json` + sidecar `vk-dates/<slug>.dates.json`
- `index.json`: 1918 timeline eventov, 857 osôb, fulltext 158 (bez diakritiky, NFD normalizácia)
- Sweep `behí` 19.12.2026: 48 kariet → 41 NOCHANGE, 7 DIFF zapísaných (append-only): caso-punica, cum-ex, integrity-authority-orban, projekt-forum-simeckova, sarkozy-libya, soresa-campania, traghettopoli; `sweep-20261219/` (plan, SWEEP-SPEC, part1–10.json); timeline nad 10: cum-ex 12, sarkozy 11, integrity 11 → `scripts/validate_pr.py` uvoľnený na min 6 (bez hornej hranice); tokenový diff v legacy karte projekt-forum-simeckova je pred-existujúci (HEAD)
- Kolo5 (PR #5, 19.12.2026): ES caso-koldo, operacion-kitchen, caso-lezo, caso-punica, caso-plus-ultra; IT sanita-lombardia, soresa-campania, liguria-toti, mafia-capitale, traghettopoli; DE kaiserreichsgruppe (+ digest `radar-digest-kolo5.md`, `vk-kolo5-SPEC.md`)
- Enum repair 19.12.2026: `STAV_MAP` v `build_cases_full.py` (nevyresene→nevyriešené, uzavrene/uzavreté→uzavreté (právoplatné), bežíci/bežiaci→behí) + prepísané `vk-cz` zdroje; **backfill facetov SK kariet**: 61 SK kariet dostalo `stav`/`themes`/`rok_zaciatok`/`rok_koniec` (master + inline; `quickwin/skfac/`); SK stav: behí 30 / uzavreté 27 / nevyriešené 8; 40 kariet má period≠timeline rozsah → to je DATA-FLAGS dlh (rieši update kolo)
- Všetky SK karty majú EN (`en` 136 / 136; 6 legacy kariet `ct, ktag, pandemicka-obstaravania, sasanka, vojna-v-policii, zrusenie-sps` doplnené 19.12.2026 v `vk-en/<slug>.json`, `kategoria_en` pridané)
- Jazyky weba: **Originál / English / Slovensky** (žiadne CZ UI — čeština je originál CZ kariet)
- `app.js`: `COUNTRY_LANG` (PL→pl, RO→ro…), `UI_EXTRA` má dictá `pl`, `ro`; nadpisy kariet idú
  cez `ta(k, caseData)` — vždy v jazyku tej-ktorej karty
- Téma: **Editorial Light** (biela, serif, tenké čiary; redesign 18.–19. 12.)
- verzie: cache-bust reťazec `20261219X` v troch miestach: `index.html` (`app.js?v=`,
  `styles.css?v=`) a `app.js` (`window.__VLV || '...'`); aktuálne **20261229a**

## 3. Pipeline pre prídavok kariet (overené end-to-end, PR #2 a #3)

1. Vlastná vetva → triplet + sidecar podľa zlatého vzoru `vk-eu/ziobro-fundusz.*`
2. **PR na `main`** — branch protection: priamy push zamknutý, vyžaduje sa zelený check
   `validate` (`.github/workflows/validate-card-batch.yml` → `scripts/validate_pr.py` na
   zmenené `vk-*` súbory). Owner má admin bypass (deploy commity).
3. Revízia fakty/ankre → squash merge → **build**: `python scripts/build_cases_full.py`
   (číta `C:\Users\nizo\vk-*` drafts, fallback repozitár) + `python scripts/build_index.py`
   → cache-bust → push `main`.
4. Externý prispievateľ potrebuje len fork + vlastný `gh` — write na repa nie je nutný.

## 4. Tvrdé pravidlá (nezrážať!)

- **Modely:** dossier texty generuj iba `deepseek-chat` alebo `gemini-flash-lite`.
  **Nikdy DashScope/Alibaba qwen** — content filter deterministicky odmietá kriminálne/
  politické texty (HTTP 400 `data_inspection_failed`), padli na tom 2 dávkové pokusy.
- Každý fakt musí mať anchor v `sources_intro` (primárny zdroj prvý); mŕtve linky nepoužívať
  — `juridice.ro` blokuje botov (hard 403), bolo to dôvod fixu v PR #2.
- Sidecar dátumy musia sedieť s timeline karty; validátor kontroluje aj slovenské mesiace
  v EN-only tvare (pozor na `re.I` false-positive pri `marec` vs `March`).
- Karty so `stav: behí` meníš iba append (viď `UPDATE-WORKFLOW.md`).
- Push na `main` mimo deploy = zakázaný; agentické session nikdy netlačia produkciu samy.

## 5. Radar — čo ďalej

- **Kolo4 DE hotové (PR #4, 19.12.2026)**: afd-spendenskandal, nord-stream-prozess,
  siemens-krim-turbinen, deutsche-bank-geldwaesche, scheuer-maut-prozess.
  Bonusy neumiestnené: B1 EPPO/immunita (príliš čerstvé, sledovať hlasovanie EP),
  B2 Kaiserreich (BGH 073/2026 — pevný kandidát budúce kola), B3 Bundesrentenbank.
  Sledovať: Nord Stream proces beží (termíny do 2/2027), VG Berlin → OVG Berufung AfD,
  Deutsche Bank (bez obžaloby — stav kolo4 "behí" aktualizovať pri zmienke).
- **`procana` (RO): THIN_SOURCES** — 3+ kvalitné zdroje sa nenašli (deepseek agent ani ručne);
  karta zámerně NEVYTVORENÁ. Skúsiť znova, ak vyskočí G4Media/Reportería investigation.
- **Kolo5 IT/ES + DE hotové (PR #5, 19.12.2026, 11 kariet)**: caso-koldo, operacion-kitchen,
  caso-lezo, caso-punica, caso-plus-ultra, sanita-lombardia, soresa-campania, liguria-toti,
  mafia-capitale, traghettopoli, kaiserreichsgruppe. Neumiestnené/neskôr: Croce Nera (jediný
  zdroj Fanpage), Difesa/Terna/RFI (3/2026), Amaie Sanremo, Euroferry Olympia, Bárcenas (kolízia
  s guertel). Sledovať: Plus Ultra (inštrukcia), Nord Stream proces (termíny do 2/2027),
  Kaiserreich hotové (právoplatné), Toti/Cozzani proces (IT).
- **Otvorené úlohy:** weekly sweep `stav: behí`; `procana` (RO) THIN_SOURCES; formulár `#/navrh` typ oprava, `vk-update.py`, cron radar sweep (UPDATE-WORKFLOW TODO).
- DATA-FLAGS riešené 19.12.2026: 57 kariet period↔facets zjednotených (`apply_dataflags.py`, `dataflags-proposals.json`; master/inline/vk-* + sync v builde); sasanka+pandemická → uzavreté (právoplatné), vojna-v-policii+pripad-exnamestnika-sis behí
- Hotové 19.12.2026: og-cover.png prepísaný Editorial Light verziou (1200×630, `og:image` s `?v=`), 6× EN doplnené (SK EN pokrytie 136/136), sweep `behí` (7 kariet append), kolo5 (11 kariet).
- `overeno` (19.12.2026): pole na všetkých 136 kartách (default 2026-12-18; 50 kariet 2026-12-19 = sweep behí 48 + mafia-capitale + kaiserreichsgruppe); sync do EN/SK variantov (`SYNC_KEYS`); app.js pätička sources `Naposledy overené: <dátum>` v 10 jazykoch (`fmtOvereno`/`overenoNote`); `sourcesNote` bez statického „december 2026" (about stránky a `verified` ostávajú)
- Kolo3 digest: `radar-digest-kolo3.md` (v repi) — 11 kandidátov PL/RO, 10 spracovaných + Wirecard navyše.
- Kolo4 digest: `radar-digest-kolo4.md` (v repi) — DE kandidáti + zdroje.
- Kolo5 digest: `radar-digest-kolo5.md` (v repi) — IT/ES kandidáti + B2 Kaiserreich.
- Kolo6 (PR #6, 28.12.2026, deploy `8d62966`): tenké krajiny AT/BE/DK/MT/MD — `oevp-inseratenaffaere`, `signa-benko`, `kazachgate-reynders`, `bpost-krantencontract`, `britta-nielsen`, `minkkommissionen`, `vitals-steward`, `electrogas`, `furtul-miliardului`, `gutul-sor`; digest `radar-digest-kolo6.md`, `vk-kolo6-SPEC.md`; EN_ORIG v `build_cases_full.py` rozšírené o 4 EN-originály; kategoria_en fix 2 CZ EN kariet (pelta, nsa); `cases.json` 146 / `index.json` 1780 eventov; cache-bust 20261228a.
- Cleanup 28.12.2026: `overeno` = 2026-12-28 pre 88 sweepnutých kariet (96 kariet celkovo), `validate_pr.py` 0 chýb na 285 súboroch (zmazané 7 mŕtvych `vk-en/*.md.json` CZ kariet, doplnené `vk-cz/<cz>.{en,sk}.json` pre 6 CZ, `kategoria_en`/`country`/`stav` doplnené, 4× true demoted na 3, sasanka+pandemicka 6. riadok, rop-severozapad 3. anchor), index 1910 eventov, cache-bust 20261228d.
- Sweep 28.12.2026 (po kolo7): 88 `stav: behí` kariet preverených (10 dávok + 1 doplnková, `sweep-20261228/`), 20 DIFF → apply append-only do 20 kariet, 3 zatvorené (`ct` 2018, `kauza-exriaditela-sis` 2026, `msk-silnice-korupce` 2026, `zrusenie-sps` 2024), cases.json 157, index.json 1908 eventov, cache-bust 20261228c. Nové vk-en súbory pre 7 SK inline kariet + vk-cz msk .en/.sk.
- Kolo7 (PR #7, 28.12.2026): nové krajiny HR/SI/EL/PT/IE + LU (11 kariet) — app.js COUNTRY_LANG + UI_EXTRA (hr/sl/el/pt) + OVERENO_L/mesiace, EN_ORIG + `anglo-irish`,`siteserv`,`luxleaks`, cases.json 157, index.json 1880 eventov, cache-bust 20261228b.
- Kolo8 (PR #8, 29.12.2026): nová SK karta `olympic-arena-samorin` (Olympic Arena v Šamoríne za 20 mil. €; Verejné financie, behí) — vk-cases + vk-en + vk-dates, 6 anchorov (SOŠV, NKÚ, Pravda, CRZ, Denník N, ASB), 1 video (Zastavme korupciu), fix `scripts/build_cases_full.py` (vk-cases nový slug fallback B→R), cases.json 158, index.json 1918 eventov, cache-bust 20261229a.
- Pozn.: na tomto PC (user, nie nizo) je pracovná kópia `C:/Users/user/vk/veritaslibera`; `build_cases_full.py`/`build_index.py` majú cesty `B = C:/Users/nizo` — build sa spúšťa z kópií v `C:/Users/user/vk/buildenv/` (B → buildenv s prev/master/inline súbormi, R → repo).

## 6. Rýchle overenie stavu

```bash
git -C "<working copy>" pull origin main
curl -s https://veritaslibera.eu/cases.json | python -c "import json,sys;c=json.load(sys.stdin);print({k:len(v) for k,v in c.items()})"
gh pr list -R NizoNizoX/veritaslibera && gh run list -R NizoNizoX/veritaslibera -L 5
```

## 7. Kontakt / autor

Miloš Nižňanský — owner, rozhoduje merge + deploy. Komunikácia po slovensky,
konzervatívne výdavky na modely, priebežné percentá pri dlhých dávkach.
