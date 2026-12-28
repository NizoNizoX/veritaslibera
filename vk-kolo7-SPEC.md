# kolo7 SPEC — pridavanie kartic (triplet + sidecar) pre Veritas Libera

Cital si tento subor PRVY, potom svoj brief `kolo7-briefs/<slug>.md` a zlaty vzor uvedeny v brieffe.
Vsetky cesty su absolutne, Windows forward-slash (`C:/Users/user/vk/veritaslibera/...`).
Jazyk odpovede: slovensky. Nevypisuj JSON do odpovede, len validačný riadok.

## 1. Subory, ktore musis zapisat (4 na kazdu kartu)

- `C:/Users/user/vk/veritaslibera/vk-eu/<slug>.md.json` — ORIGINAL (jazyk podla briefu)
- `C:/Users/user/vk/veritaslibera/vk-eu/<slug>.en.json` — anglictina
- `C:/Users/user/vk/veritaslibera/vk-eu/<slug>.sk.json` — slovencina
- `C:/Users/user/vk/veritaslibera/vk-dates/<slug>.dates.json` — sidecar datumov

Nic ine nemen (ziadne cases.json, app.js, index.html, ziaden git, ziaden commit).
Pis kazdy subor jednym `write_file` (JSON s `ensure_ascii=False`, pekne odsadeny, uvodna `{`).

## 2. Schema karty (schema v1) — presne tieto kluce

Kopia zlateho vzoru tej istej krajiny (klucove mena MUSIA sediet):
orig: `slug, emoji, title, period, desc, kategoria, country, themes, stav, rok_zaciatok, rok_koniec, videoUrls, sections, overeno`
EN:   rovnake + `kategoria_en` (a bez `overeno`)
SK:   rovnake ako orig, bez `overeno`

- `slug`, `country`, `emoji`, `period`, `kategoria`, `themes`, `stav`, `rok_zaciatok`, `rok_koniec` = IDENTICKE vo vsetkych troch suboroch (nemennene, neprekladane).
- `title` <= 50 znakov (ratane vratane diakritiky), v jazyku daneho suboru, nominativ.
- `period` = `"YYYY–YYYY"` alebo `"YYYY–"` s EN-DASH U+2013. Musi sediet s `rok_zaciatok`/`rok_koniec`.
- `desc` = 1-2 vety, jazyky podla suboru.
- `kategoria` = kanonicka SLOVENSKA hodnota (Politika | Korupcia | Organizovany zlocin | Podsvetie 90. rokov | Justicia | Nevyriesene pripady | Verejne financie | Nebezpecne zbrane) — presne ako v briefe, aj v EN a SK subore.
- `kategoria_en` len v `.en.json` (anglicky preklad enumu, napr. "Corruption", "Public finances", "Politics", "Justice").
- `themes` = z enumu: korupcia, fondy_EU, justicia, zdravie_pandemia, energetika, migracia, organizovany_zlocin, bezpecnost, digital.
- `stav` = DOSLOVNE `behí` | `uzavreté (právoplatné)` | `nevyriešené`.
- `overeno` = `"2026-12-28"` (len v orig subore).
- `sections` = {`intro`, `sources_intro`, `figures`, `timeline`, `financial`, `courts`}
  - `intro`: HTML, 2-3 odseky `<p>...</p>` (>=2 odseky), `<strong>` na kluce mena a cisla; ZIADNE nadpisy.
  - `sources_intro`: anchor `<a href="URL" target="_blank" rel="noopener">LABEL</a>` oddelene ` · ` (medzera, strednik, medzera).
    - presne tolko anchorov ako je v brieffe (3-6), PRVY = primarny.
    - hrefy MUSIA byt BYTE-IDENTICKE v .md/.en/.sk (copy-paste, nikdy neprepisuj URL).
    - label v jazyku daneho suboru; DIGITY v labeli musia byt rovnake vo vsetkych troch jazykoch (pouzi slovne mesiace, nie `17.12.2026`).
  - `figures`: `[["meno", "rola/popis"], ...]` 3-6 polozek.
  - `timeline`: `[["datum", "udalost", true|null], ...]` 6-10 polozek, presne 1-3 maju `true`.
    Datum v jazyku suboru (SK: `14. augusta 2025`, EN: `14 August 2025`, DE: `14. August 2025`, FR: `14 août 2025`, DA: `14. august 2025`).
  - `financial`: zoznam stringov `<strong>cislo</strong> kontext`, 0-5 polozek (ak nie je co, `[]`).
  - `courts`: `[["datum", "rozhodnutie", true|null], ...]` 0-5 polozek.
- `videoUrls`: `[[id, titul, 1-vetny popis], ...]` — POUZI LEN ID Z BRIEFU, s realnym titulom (preloz ho do jazyka suboru), popis preloz. Ak brief nema video, `[]`. ID nikdy nemen.

## 3. Tvrdé pravidla (check ich porusi = karta sa vrati)

1. Kazdy fakt/datum/suma MUSI byt v niektorom z anchorov (stranka v `sources_intro`). Ak zdroj tvrdi iny datum/sumu ako brief, plati ZDROJ — napis to do odpovede ako jednu vetu.
2. Sporne veci atribuuj: podla obzaloby / podla vysetrovania / podla sudneho spisu / podla medii.
3. DIGIT-TOKEN PARITA: mnozina cisel (`\d+`) v `intro` + `timeline` + `courts` + `financial` + `figures` + `desc` + `title` + `sources_intro` LABELOV bez hrefov musi byt vo vsetkych troch jazykoch ROVNAKA. Preto:
   - tisice pisu vsetky jazyky rovnako s rovnakymi cislicami: DE `1.435`, EN `1,435`, SK `1 435` -> tokeny {1,435};
   - nikdy nepridavaj nuly navyse (`18 tis.` -> `18 thousand`, nie `18,000`), nepouzivaj zlomky typu `2,5` vs `2.5`;
   - roky, dni, cisla paragrafov nechaj v povodnom tvare.
4. ZAKAZANE znaky: cyrilica (U+0400-04FF) a CJK (U+4E00-9FFF) v ktoromkolvek subore. Ruske/nemecke nazvy prepis latinkou.
5. Mesiace: len mesiace daneho jazyka. EN subor: anglicke mesiace; orig podla briefu; SK slovenske (aj genitiv `augusta`, `decembra` je OK).
6. EN subor nesmie byt kratsi/obsahovo chudobnejsi ako original; SK je verny preklad orig.
7. Text nesmie obsahovat `<script>`, inline `onclick`, ani HTML mimo `<p>`, `<strong>`, `<em>` a anchorov v `sources_intro`.

## 4. Sidecar datumov

`vk-dates/<slug>.dates.json` = `{"slug": "<slug>", "timeline": [...], "courts": [...]}` kde kazda polozka je ISO datum odvodene z labelu na rovnakej pozicii:
- label s konkretnym dnom -> `"YYYY-MM-DD"` (napr. `6. marca 2024` -> `"2024-03-06"`)
- label len s mesiacom a rokom -> `"YYYY-MM"`
- label len s rokom -> `"YYYY"`
- label bez roka (napr. `júl 2020` ma rok; `jar 2024` nema presny den -> `"2024"`) -> `null` len ak rok v labeli vobec nie je.
Rok v ISO MUSI byt v labeli (validuje sa).

## 5. Sebakontrola (sprav ju pred odovzdanim, python scriptom alebo rucne)

- title <= 50 znakov v kazdom jazyku
- timeline 6-10, true pocet 1-3; figures 3-6; courts 0-5; financial 0-5; intro >= 2 `<p>`
- anchors 3-6, prvy = primarny, rovnake hrefy v 3 suboroch
- ziadna cyrilica/CJK
- sidecar dlzky sedia s timeline/courts karty
- `python C:/Users/user/AppData/Local/hermes/profiles/orchestrator/skills/research/veritaslibera-case-archive/scripts/validate_slugs.py --dir C:/Users/user/vk/veritaslibera/vk-eu --dates C:/Users/user/vk/veritaslibera/vk-dates <slug>` (ak prejde, super)

## 6. Format finalnej odpovede (jedna linka na kartu + poznamky)

`<slug> | kategoria=<..> country=<..> title=<n>/50 figs=<n> tl=<n>(true=<n>) courts=<n> vids=<n> OK|PROBLEM:<dovod>`
+ ak si zdroj opravil brief, veta `CORRECTION: ...`

## 7. Jazyky kola 7 (POZOR — nove jazyky archivu)

- HR = chorvatcina: siječanj, veljača, ožujak, travanj, svibanj, lipanj, srpanj, kolovoz, rujan, listopad, studeni, prosinac
- SI = slovincina: januar, februar, marec, april, maj, junij, julij, avgust, september, oktober, november, december
- EL = grectina: Ιανουάριος, Φεβρουάριος, Μάρτιος, Απρίλιος, Μάιος, Ιούνιος, Ιούλιος, Αύγουστος, Σεπτέμβριος, Οκτώβριος, Νοέμβριος, Δεκέμβριος (genitiv: Ιανουαρίου, Μαρτίου, ...). Grecke pismo je LEGALNE (validátor hlada len cyrilicu/CJK), ale NIKDY nedavaj cyrilicu.
- PT = portugalcina: janeiro, fevereiro, março, abril, maio, junho, julho, agosto, setembro, outubro, novembro, dezembro
- IE a LU = anglictina (original je EN; do EN suboru sa title/desc/intro nedavaju duplicitne, ale karta ma vsetky tri subory)
- EN a SK mutacie: klasicke anglicke / slovenske mesiace.
