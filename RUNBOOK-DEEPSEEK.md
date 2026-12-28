# RUNBOOK — kolo3 Poľsko/Rumunsko (pre agentovu session na DeepSeek)

Jediný zdroj pravdy pre „ako robiť karty kolo3 a ako sa ide na produkciu".
Ak ti tento súbor stačí na samostatnú prácu, nič ďalšie od človeka nepotrebuješ.

## KROK 0 — over si MODEL (skôr než čokoľvek zapíšeš)
- Session MUSÍ bežať na `deepseek-chat` (provider `deepseek`), prípadne `deepseek-reasoner`.
- Ak zistíš model `qwen*` alebo provider `alibaba`/`dashscope`: vypíš presne
  `BAD MODEL: <model>/<provider>` a skonči. Dôvod: DashScope deterministicky blokuje
  dossier texty o zločine/násilí (HTTP 400 data_inspection_failed) — opakované pokusy
  sú zbytočné, len žerú quota.
- Poistka: ak agent-loop beží inde, généruj texty priamym volaním `api.deepseek.com/v1`
  (kľúč `DEEPSEEK_API_KEY` v `~/.hermes`/`.env` — mimo repa, nikam ho nekomentuj).

### Výber modelu pre deti — merané 28. 12. 2026 (deň kolo6 + kolo7 + sweep 88 behí kariet)
- **Lead/orchestrátor:** `deepseek-flash` stačí (overovanie DIFF-ov vo zdrojoch, preklady, skripty, build).
- **Generovanie kariet (triplet orig/en/sk, schema + parita + anchory): `deepseek-v4-pro`.**
  kolo6 deti $0.78, kolo7 deti $0.79; na flash ~$0.21, ale s 2–4× viac opráv — aj pro nechal
  2 chyby (vymenené polia v `videoUrls` pri agrokor, riadok osi na konci pri telekom-nova24tv).
- **Sweep deti (hľadaj + triáž NOCHANGE/DIFF, 9 kariet/dávka): `deepseek-flash` stačí.**
  Dnes $1.02 na pro → ~$0.26 na flash; každý DIFF aj tak overuje orchestrátor vo zdroji,
  riziko je len nižšia recall (viac prehliadnutých zmien = falošné NOCHANGE).
- Dnešná realita: $3.33 (lead $0.74 + kolo6 $0.78 + kolo7 $0.79 + sweep $1.02).
  Hybrid (sweep na flash) ≈ $2.57; all-flash ≈ $1.41 (cache-read ~0.003 $/M, in 0.15, out 0.60).
- `qwen*`/DashScope NIKDY (HTTP 400 data_inspection_failed) — ani na extrakciu.

## Kontext
- Repo: `NizoNizoX/veritaslibera`, branch `main`. Produkcia = GitHub Pages za Cloudflare DNS proxy.
- Pracovný adresár tohto repa na PC: `C:/Users/nizo/AppData/Local/hermes/cache/scratch/veritaslibera`
  (inokedy: `git clone https://github.com/NizoNizoX/veritaslibera.git`).
- Draft záznamy kariet sú aj mimo repa v `C:/Users/nizo/vk-eu/` a `C:/Users/nizo/vk-dates/`
  (záloha; autoritatívny ZDROJ = adresáre `vk-*/` priamo v repi).
- Formát karty: `vk-radar-SPEC.md` (schema v1). Zlaté vzory v repi:
  `vk-eu/ziobro-fundusz.*` (PL triplet), `vk-eu/arafat-smurd.*` (RO triplet), `vk-dates/ziobro-fundusz.dates.json`.

## Stav kolo3 (19. 12. 2026, ~11:20 SEČ)
KOMPLETNÉ (9 — neprepisovať, ak nájdeš faktickú chybu, oprav append-korekciou):
`ziobro-fundusz, srebrna-dwie-wieze, microsoft-tariceanu, arafat-smurd, pegasus-cba,
afera-wizowa, amber-gold, colectiv, georgescu-potra`

CHÝBA (4 — tvoja práca):
1. `mafia-paliwowa` (PL) 2. `getback` (PL) 3. `tel-drum-dragnea` (RO, over!) 4. `procana` (RO, over!)

## Fact-briefy chýbajúcich kariet
Web-verify each fact with `web_extract` of the sources; zdroj > zadanie; NIČ nevymýšľať.
Ak si istý len 2 faktami, card nerob a reportuj `THIN_SOURCES: <slug>`.

### mafia-paliwowa (PL) — kategoria=Organizovaný zločin, themes=[korupcia, bezpecnost], stav=behí, 2013–
- Vyber DPH pri obchode s palivami (nafta, benzín, oleje) 2013–2018, viacero organizovaných skupín.
- Vlákno Białystok: fikčné faktúry ~1,3 mld zł, škoda na DPH ~300 mil. zł, 127 osôb s obvineniami (stav 11/2026).
- Vlákno Rzeszów (PK + CBA): obžaloba 20.10.2026 (40 osôb, z toho 32 bývalých colníkov) a 10.11.2026
  (spolukierujący), spolu 41 obžalovaných pred SO Przemyśl; faktúry ~100 mil. zł, ohrozenie >17 mil. zł DPH.
- Zachodniopomorskie/katowické zatrženia 13.11.2026 (5 osôb, 2 väzby).
- Zdroje: https://cba.gov.pl/pl/aktualnosci/5360 , https://www.gov.pl/web/prokuratura-krajowa/kolejne-akty-oskarzenia-w-sprawie-wyludzen-vat-wsrod-oskarzonych-32-bylych-funkcjonariuszy-sluzby-celnej , https://www.cba.gov.pl/pl/aktualnosci/4520
- Video: `vScfTQLhvOM` (Superwizjer TVN)

### getback (PL) — kategoria=Organizovaný zločin, themes=[korupcia], stav=behí, 2018–
- GetBack SA (windykácia), korporátne dlhopisy ~2,5 mld zł (čísla sa v zdrojoch líšia — cituj presne zdroj!), distribúcia cez Idea Bank / Trigon / Lartiq TFI.
- Restrukturalizácia 2018; układ schválený 6.6.2019 (SR Wrocław-Fabryczna, 25 % pre obligatárov počas 8 rokov), stav pravoplatnosti over.
- KNF: zrušenie registrácie 2023 + pokuta (over detaily); NSA 24.3.2026 zamietol kasačnú sťažnosť Capitea SA — právoplatné.
- 16.12.2026: prvé rozsudky procesu s predajcami Idea Bank (Lódž) — prísnejšie ako návrhy prokurátora, neprávoplatné.
- Zdroje: https://www.knf.gov.pl , https://www.money.pl , https://bank.pl , https://www.gpw.pl
- Video: `[]` (existujúce videá sú len z partizánskych kanálov — nepoužiť)

### tel-drum-dragnea (RO) — over! kategoria=Korupcia|Verejné financie, themes=[korupcia, fondy_EÚ]
- Liviu Dragnea (PSD, prezydent CJ Teleorman): fiktívne zakázky čerpania fondov EÚ cez firmy Tel Drum + Drăceașu.
- Zisti SKUTOČNÝ právny stav: rozsudok 1. stupňa? ICCJ definitíva? samostatná kauza Referendum (3 r 6 m, okt 2022, prepustenie 2024?).
- POVINNÉ: min. 3 solídne zdroje (digi24.ro, hotnews.ro, g4media.ro, mediafax.ro). Inak `THIN_SOURCES`.
- Video: `[]`

### procana (RO) — over! kategoria=Korupcia, themes=[korupcia]
- Kauza „Procana" (DNA ~2022): obžaloba z predaja hlasov za vládne nariadenie (rezort turizmu?).
- Over presné mená (Pavel Procan? ministri?), obvinenia, rozsudky.
- Min. 3 zdroje (g4media, reportereria/digi24, hotnews). Inak `THIN_SOURCES`.
- Video: `[]`

## Tiché pravidlá kariet (z AGENTS.md, skrátené)
- Každý fakt/číslo/dátum musí byť v zadanom alebo novo-nájdenom zdroji (pridanom do `sources_intro`).
- Sporné tvrdenia atribúovať: „podľa médií", „podľa obžaloby".
- `kategoria` = kanonická SLOVENSKÁ hodnota vo všetkých troch súboroch (Politika | Korupcia |
  Organizovaný zločin | Podsvetie 90. rokov | Justícia | Nevyriešené prípady | Verejné financie |
  Nebezpečné zbrane). `kategoria_en` len v `.en.json`.
- `country` = `PL`/`RO` (rovnaké vo všetkých súboroch). `stav` doslovne: `behí` | `uzavreté (právoplatné)` | `nevyriešené`.
- `themes` z enumu v špec. `videoUrls`: iba 11-znakové ID uvedené vyššie (mainstream: TVN24, Superwizjer,
  WP, Recorder, Antena 3 CNN, Digi24, Gândul, B1, Sekielski, Aleph) inak `[]`.
- Dátumy timeline/courts: `.md.json` v jazyku originálu (PL: „18 marca 2024", RO: „30 octombrie 2015"),
  `.sk.json` po slovensky („14. augusta 2025"), `.en.json` po anglicky. Sidecar = ISO: `{"slug","timeline":["2024-03-18",...],"courts":[...]}`.
- SKLOŇOVANÉ TVARY SÚ LEGÁLNE: „augusta", „decembra", „septembra" (sk genitív), „aprilie" (ro) —
  validácia mesiacov musí mať word-boundary, inak false-positive (známy past tohto projektu).

  MESIACE PODĽA JAZYKA ORIGINÁLU (archív pokrýva tieto; .md.json=pôvodný jazyk karty,
  .sk.json=sk, .en.json=en; krajina neurčuje jazyk automaticky — MT karty sú EN, BE karty FR):
  SK: január február marec apríl máj jún júl august september október november december (genitív: januára…decembra)
  CZ: leden únor březen duben květen červen červenec srpen září říjen listopad prosinec
  HU: január február március április május június július augusztus szeptember október november december (dátum: 2026. november 17.)
  PL: stycznia, lutego, marca, kwietnia, maja, czerwca, lipca, sierpnia, września, października, listopada, grudnia (mianownik: styczeń…grudzień)
  RO: ianuarie februarie martie aprilie mai iunie iulie august septembrie octombrie noiembrie decembrie (fără artikel: „30 octombrie 2015")
  EN: January…December („16 October 2017")
  DE: Januar Februar März April Mai Juni Juli August September Oktober November Dezember
  FR: janvier février mars avril mai juin juillet août septembre octobre novembre décembre („1er mai 2018")
  ES: enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre
  IT: gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre
  DA: januar februar marts april maj juni juli august september oktober november december
- Rozsahy: timeline 6–10 (presne 1–3× `true`), courts 0–5, figures 3–6, title ≤ 50 znakov, sources_intro 3–6 anchorov.
- `write_file` po jednom súbore; do finálnej odpovede NIKDY nedávaj JSON, len report riadky.
- Staré karty: čítaj, neprepisuj — aktualizácia = append + `stav`/`overeno`, nikdy nemazať.

## Deploy na produkciu
- Produkcia sa renderuje z `cases.json` + `index.json` (nie z `vk-*/`!). Push dátových kariet
  bez rebuildu web NEZMENÍ — preto sú bezpečné.
- PRavidelná cesta (default): **PR + CI gate**
  ```
  git checkout -b kolo3-zvysok
  git add vk-eu/ vk-dates/
  git commit -m "Kolo3 PL/RO: mafia-paliwowa, getback (+ tel-drum, procana ak overene)"
  git push -u origin kolo3-zvysok
  gh pr create --base main --title "kolo3 PL/RO zvysok" --body "radar kolo3; zdroje overene; 2 bonusy THIN_SOURCES ak nenajdene"
  ```
  CI `.github/workflows/validate-card-batch.yml` spustí `scripts/validate_pr.py` na zmenených
  `vk-*/*.json` — PR musí byt zelený.
- **Rebuild + push na main = nasadenie** (Pages 60–90 s):
  ```
  python scripts/build_cases_full.py && python scripts/build_index.py
  # cache-bust v index.html: app.js?v=<yyyymmdd+pismino>
  git add cases.json index.json index.html vk-eu/ vk-dates/ && git commit -m "..." && git push origin main
  curl -s https://veritaslibera.eu/index.html | grep -o "app.js?v=[^\"']*"   # nová verzia
  curl -sI "https://veritaslibera.eu/cases.json?v=<nova>" | grep -i content-length
  ```
  Rebuild/push na main urob LEN ak ti človek v tejto session explicitne povedol „pushni na produkciu".
  Inak nechaj PR otvorený a reportuj ho.

## Prístup na GitHub
- Na tomto PC: `gh auth status` = prihlásený NizoNizoX (HTTPS, keyring) — push funguje hneď.
- Na inom stroj: potrebuje ten istý fine-grained PAT (nie je v repi, nemixaj ho nikam).
  Ak ho session nemá, vypíš `NEED_GH_CRED` a skonči pri PR fáze (karty rovnako zapíš na disk).

## Report na konci
```
<slug> | kategoria=<..> country=<..> title=<n>/50 figs=<n> tl=<n>(true=<n>) courts=<n> vids=<n> OK|PROBLEM:<dovod>
PR: <url>   (alebo: PR withheld — waiting for human go)
```
