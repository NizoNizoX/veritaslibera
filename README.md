# Veritas Libera — veritaslibera.eu

Kurátorský archív verejných kauz (Slovensko + stredná a západná Európa) s overiteľnými
zdrojmi. Každá kauza je plnohodnotný dossier: úvod, kľúčové postavy, časová os, financie,
súdne rozhodnutia, videá a zdroje — primárny zdroj vždy ako prvý anchor.

## Stav archívu

- **158 kariet**: 66 SK · 17 CZ · 13 HU · 62 EÚ (DE, PL, RO, ES, IT, FR, AT, BE, DK, MT, MD, HR, SI, EL, PT, IE, LU, CZ…)
- 3 mutácie každej karty: **pôvodný jazyk** (orig) + **EN** + **SK**; pri SK kartách orig+EN.
  Čeština pri CZ kartách nie je „mutácia navyše" — originál CZ karty je česky.
- 1 900+ dátumových bodov v časovej osi celého archívu (`index.json`), fulltext bez diakritiky,
  filter podľa kategórie a krajiny.

## Architektúra

Statické SPA bez build-stepu: `index.html`, `app.js`, `styles.css`, obsah výhradne v
`cases.json` + odvodený `index.json`. Hosting GitHub Pages (branch `main`), doména
veritaslibera.eu cez Cloudflare DNS proxy. Push na `main` = deploy za ~60–90 s.

- `vk-cases/`, `vk-en/` — SK karty (pôvodné)
- `vk-cz/`, `vk-hu/`, `vk-eu/` — triplet `.md.json` / `.en.json` / `.sk.json` pre ďalšie krajiny
- `vk-dates/` — ISO sidecare `{slug, timeline[], courts[]}` pre časovú os
- `api/` — Cloudflare Worker `vl-api` (inbox návrhov od verejnosti, KV, rate-limit, honeypot)

Dáta `vk-*/` nie sú na webe viditeľné, kým neprebehne build — preto môžu prispievatelia
pridávať karty bez rizika zmeny produkcie.

## Ako pridať novú kauzu (cesta pre agentov aj ľudí)

1. Načítaj **[HANDOFF.md](HANDOFF.md)** (aktuálny stav + pravidlá v jednom),
   **[AGENTS.md](AGENTS.md)** (schéma, tvrdé pravidlá, radar) a
   **[RUNBOOK-DEEPSEEK.md](RUNBOOK-DEEPSEEK.md)** (krok za krokom, fact-briefy, mesačné mapy
   všetkých jazykov, pravidlá výberu modelu).
2. Vytvor triplet + sidecar podľa zlatých vzorov (`vk-eu/ziobro-fundusz.*`).
3. **PR na `main`** — priamy push je zamknutý branch protection. CI
   (`.github/workflows/validate-card-batch.yml`) skontroluje schému každej zmenenej karty;
   zelená CI je podmienka merge.
4. Udržiavateľ zrevizuje fakty + živé odkazy, mergne, spustí build
   (`scripts/build_cases_full.py` + `scripts/build_index.py`), cache-bust a push.
5. Návrhy od verejnosti: `#/navrh` formulár → Worker KV inbox (triáž, publikácia iba touto
   pipeline cestou).

Generovanie textov: **deepseek-chat alebo gemini-flash-lite — nikdy DashScope/Alibaba qwen**
(content filter blokuje kriminálne/politické dossier texty, HTTP 400; overené na 2 dávkach).

## Lokálny náhľad

```bash
python -m http.server 8792   # v koreni repa; otvoriť http://127.0.0.1:8792
```

## Ďalšie čítanie

- [AGENTS.md](AGENTS.md) — pravidlá obsahu, radar, deploy, známe pasti
- [UPDATE-WORKFLOW.md](UPDATE-WORKFLOW.md) — udržiavanie kariet so `stav: behí` (append invariant)
- [CONTRIBUTING.md](CONTRIBUTING.md) + PR template — schéma pre prispievateľov
