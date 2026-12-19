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

- **125 kariet:** 65 SK · 17 CZ · 13 HU · 30 EÚ (7 PL, 5 RO, 7 DE, 3 FR, 1 each IT/ES/AT/BE/DK/MT/MD)
- Non-SK karta = triplet `vk-<región>/<slug>.{md,en,sk}.json` + sidecar `vk-dates/<slug>.dates.json`
- `index.json`: 1565 timeline eventov, 697 osôb, fulltext 125 (bez diakritiky, NFD normalizácia)
- Jazyky weba: **Originál / English / Slovensky** (žiadne CZ UI — čeština je originál CZ kariet)
- `app.js`: `COUNTRY_LANG` (PL→pl, RO→ro…), `UI_EXTRA` má dictá `pl`, `ro`; nadpisy kariet idú
  cez `ta(k, caseData)` — vždy v jazyku tej-ktorej karty
- Téma: **Editorial Light** (biela, serif, tenké čiary; redesign 18.–19. 12.)
- verzie: cache-bust reťazec `20261219X` v troch miestach: `index.html` (`app.js?v=`,
  `styles.css?v=`) a `app.js` (`window.__VLV || '...'`)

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
- Kolo3 digest: `radar-digest-kolo3.md` (v repi) — 11 kandidátov PL/RO, 10 spracovaných + Wirecard navyše.
- Kolo4 digest: `radar-digest-kolo4.md` (v repi) — DE kandidáti + zdroje.
- Tenké krajiny: IT: Sanitky/Padania; ES: Koldo/Barçenas.
- `og-cover.png` je ešte z tmavej éry — vygenerovať novú Editorial Light verziu.

## 6. Rýchle overenie stavu

```bash
git -C "<working copy>" pull origin main
curl -s https://veritaslibera.eu/cases.json | python -c "import json,sys;c=json.load(sys.stdin);print({k:len(v) for k,v in c.items()})"
gh pr list -R NizoNizoX/veritaslibera && gh run list -R NizoNizoX/veritaslibera -L 5
```

## 7. Kontakt / autor

Miloš Nižňanský — owner, rozhoduje merge + deploy. Komunikácia po slovensky,
konzervatívne výdavky na modely, priebežné percentá pri dlhých dávkach.
