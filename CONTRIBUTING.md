# CONTRIBUTING — ako pridať batch kauz (pre ľudí aj ich agentov)

Veritas Libera je kurátorský archív: externally submitted cases are accepted as PR batches and pass a hard format gate (CI) plus editorial review. Content decisions stay with the curator (Miloš Nižňanský) — the archive publishes only verified dossiers, never user text directly.

## Pravidlá, ktoré sú nediskutovateľné
1. **Žiadny vymyslený fakt.** Každé číslo, dátum a tvrdenie MUSÍ byť v niektorom z citovaných zdrojov. Sporné atribúovať: „podľa médií", „podľa obžaloby".
2. **3+ zdroje na kartu**, aspoň 2 voľne prístupné; primárny (inštitucionálny) zdroj ako prvý anchor.
3. **Kauza musí mať inštitucionálny rozmer** (štát, EÚ fondy, súdy, polícia, regulácia) a byť „alive po 2000" — buď behí, alebo súdne/finálna stopa po 2000.
4. **3 mutácie vždy**: originál jazyok (<slug>.md.json) + EN + SK. `kategoria` je kanonická slovenská hodnota vo všetkých troch.
5. **YouTube:** len reálne overené ID (inak prázdne pole).
6. **Dátumový sidecar** (viď nižšie) je súčasť batchu — bez neho CI nespadne len preto, že zabudol; spadne.

## Štruktúra batchu
```
vk-XX/<slug>.md.json     # originál (jazyok domácej reportáže)
vk-XX/<slug>.en.json     # + pole kategoria_en
vk-XX/<slug>.sk.json     # slovenská mutácia
vk-dates/<slug>.dates.json  # {"slug","timeline":[YYYY[-MM[-DD]]|null,...],"courts":[...]}
```
`XX` = ISO kód krajiny (sk=cases do vk-cases/ + vk-en/). Úplná schéma + pravidlá: `vk-radar-SPEC.md`. Dátové invarianty: `AGENTS.md`.

## Rýchly štart pre teba a tvojho agenta (kopíruj-paste)
```
Pomôž mi pridať batch kauz na veritaslibera.eu (repo: github.com/NizoNizoX/veritaslibera).

1) clone, fork alebo branch "batch-XX-<meno>".
2) prečítaj VK-RADAR-SPEC.md + CONTRIBUTING.md + AGENTS.md §2 (fact-check pravidlá).
3) navrhni digest 5-10 kandidátov (kauza, prečo, 3 zdroje s overenou živosťou, kategória,
   stav) a POČKAJ na moje schválenie — žiadne karty pred schválením.
4) po schválení: pre každú kartu web_extract zdroje, napíš 3 mutácie podľa schémy,
   date sidecar (timeline+courts, ISO alebo null — presný deň len ak je v labeli),
   video ID over cez https://www.youtube.com/oembed?url=...&format=json (200 = OK).
5) lokálne: python scripts/validate_pr.py <zoznam súborov> — musí byť 0 errors.
6) PR s vyplneným template. Píš po slovensky/česky, dňe v jazyku súboru.
7) po merge: kurátor rebuildne index a deployne; ty nič further nerob.
```

## Validácia
Lokálne: `python scripts/validate_pr.py vk-XX/foo.md.json vk-XX/foo.en.json vk-XX/foo.sk.json vk-dates/foo.dates.json ...`
CI: `.github/workflows/validate-card-batch.yml` spúšťa rovnaký skript na všetky zmenené `vk-*/**/*.json` v PR.

## Čo sa deje po PR
1. CI zelený → kurátor číta karty (vecná kontrola spot checks proti zdrojom).
2. Schválenie → merge → `build_cases_full.py` + `build_index.py` rebuild (len kurátor).
3. Zamietnutie → commit s dôvodom (aby sa o dva mesiace nespúšťal ten istý batch znova).

## Finančné a právne
- Príspevky sú dobrovoľné bez nároku na odmenu; publikácia ostáva pod Veritas Libera.
- Ak tvoja krajina vyžaduje súhlas subjektov na spracovanie mien: public figures in public-interest cases are covered; súkromné osoby anonymizuj („muž B.", iniciály ako v zdrojoch).
- Sponzoring ani iná forma spolupráce neovplyvňuje výber obsahu.
