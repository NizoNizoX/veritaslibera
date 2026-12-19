# VK-KOLO5-SPEC — karty kolo 5 (Taliansko / Španielsko / Nemecko) — čítaj CELÝ pred prvým write_file

## Súbory ktoré vytvoriť (pre slug <slug> a country <CC> = ES|IT|DE)
1. `<R>/vk-eu/<slug>.md.json`  — ORIGINÁL v jazyku krajiny (ES = španielčina, IT = taliančina, DE = nemčina)
2. `<R>/vk-eu/<slug>.en.json`  — angličtina (+ pole `kategoria_en`)
3. `<R>/vk-eu/<slug>.sk.json`  — slovenčina
4. `<R>/vk-dates/<slug>.dates.json` — ISO sidecar
kde `<R>` = `C:/Users/nizo/AppData/Local/hermes/cache/scratch/veritaslibera`

## Presná schéma karty (JSON objekt, schema v1 + facet fields)
{
 "slug": "<slug>",
 "emoji": "<1 emoji>",
 "title": "<=50 znakov v KAŽDOM jazyku, nominatív",
 "period": "YYYY–YYYY alebo YYYY– (VŽDY en-dash U+2013 – nikdy ASCII -)",
 "desc": "1–2 vety, jazykom súboru",
 "kategoria": "KANONICKÁ SLOVENSKÁ hodnota — ROVNAKÁ v md/en/sk; porovnáva sa presne: Korupcia | Politika | Organizovaný zločin | Justícia | Verejné financie | ...",
 "country": "<CC> — rovnaké v md/en/sk",
 "themes": ["<z enumu: korupcia, fondy_EÚ, justícia, zdravie_pandemia, energetika, migrácia, organizovaný_zločin, bezpecnost, digital>"],
 "stav": "behí | uzavreté (právoplatné) | nevyriešené   (doslovne 'behí' — bez háčika na e, s dĺžňom na i)",
 "rok_zaciatok": <int>, "rok_koniec": <int alebo null>,
 "videoUrls": [["<11znakove YT ID>", "<titul videa v jazyku súboru>", "<1 veta popis v jazyku súboru>"]],
 "sections": {
   "intro": "<p>…</p><p>…</p> — 2–3 odseky HTML, <strong> na kľúčové mená/čísla",
   "sources_intro": "<a href=\"URL\" target=\"_blank\" rel=\"noopener\">Label</a> · … — 3–6 anchorov, PRVÝ = primárny zdroj; hrefy MUSIA BYŤ BYTE-IDENTICKÉ vo všetkých troch jazykoch, label prelož do jazyka súboru",
   "figures": [["Meno", "rola/popis"]],   // 3–6
   "timeline": [["<dátum>", "<udalosť>", true|null]],   // 6–10, PRESNE 1–3 majú true
   "financial": ["<strong>číslo</strong> kontext"],   // 0–5
   "courts": [["<dátum>", "<rozhodnutie>", true|null]]  // 0–5
 }
}
V `.en.json` navyše `"kategoria_en"` (mapa: Korupcia→Corruption, Politika→Politics, Organizovaný zločin→Organized crime, Justícia→Justice, Verejné financie→Public finances, Nevyriešené prípady→Unsolved cases, Podsvetie 90. rokov→90s underworld, Nebezpečné zbrane→Dangerous weapons). `.sk.json` a `.md.json` kategoria_en NEMÁ.

## Sidecar
{"slug":"<slug>","timeline":["YYYY-MM-DD" alebo "YYYY-MM" alebo "YYYY" alebo null, ... presne toľko položiek ako timeline],"courts":[... rovnako dlhé ako courts ...]}
Presnosť len po úroveň, ktorú hovorí label: "15. Dezember 2026" → "2026-12-15"; "Dezember 2026" → "2026-12"; "2026" → "2026"; bez roka v labele → null. ROK v labele sa MUSÍ zhodovať s rokom v ISO.

## Jazyky a dátumy (toto rozhoduje o validácii)
- `.md.json` dátumy: ES mesiace enero…diciembre; IT gennaio…dicembre; DE Januar…Dezember. `.en.json` anglické; `.sk.json` slovenské (január… december, genitív povolený: januára…decembra).
- ROVNAKÉ ČÍSLICE VO VŠETKÝCH TROCH JAZYKOCH: validátor porovnáva SET tokenov `\d+` (hrefy odstráni). Dátumy píš slovne s rovnakými číslami: "15. Dezember 2026" / "15 December 2026" / "15. decembra 2026"; NIKDY číselný tvar "15.12.2026" v jednom jazyku a slovný v druhom. Sumy rovnako: "12 Jahre" / "12 years" / "12 rokov"; "12 Jahre und 3 Monate" / "12 years and 3 months" / "12 rokov a 3 mesiace". Nepridávaj nuly ani oddeľovače, ktoré originál nemá ("1 620" nie "1620"; "73 Millionen" / "73 million" / "73 miliónov"). Poradové čísla rovnakou číslicou vo všetkých jazykoch. Čísla zákonov (§ 308) neprekladaj.
- `title`: spočítaj znaky (vrátane diakritiky) — max 50 v každom jazyku.
- `period`: en-dash.
- V celom texte žiadne CJK ani cyrilské znaky. V DE origináli sú April/August/September/November legálne nemecké mesiace; DE-orig karta nesmie v `.md.json` obsahovať anglické January/February/March/May/June/July/October/December. V ES/IT origináloch sa nesmú objaviť anglické mesiace.

## Tvrdé obsahové pravidlá
- KAŽDÝ fakt, číslo, dátum, suma MUSÍ byť v zdroji z `sources_intro`. Brief je druhá ruka — ak je v rozpore so zdrojom, PLATÍ ZDROJ a uveď to v reporte. Nevymýšľaj, neriaď čísla. Ak fakt nevieš podložiť, vynechaj ho (ak by timeline klesol pod 6, over ďalšie fakty web_extractom z uvedených URL).
- Sporné tvrdenia atribútuj: «podľa žaloby/prokuratúry», «podľa súdu», «podľa médií».
- Nepoužívaj iné zdroje než tie z briefu; ak nutne treba, použi URL z rovnakej domény nájdenú vo výsledku vyhľadávania, over ju a až potom pridaj do sources_intro (max 6 anchorov).
- Preklady `.en` a `.sk` NESMÚ pridať ani ubrať žiadny fakt; intro, desc, timeline, figures, financial, courts = verný preklad originálu.
- Súdy v SK: Tribunal Supremo → Najvyšší súd, Audiencia Nacional → Národný súd (Audiencia Nacional), Corte di Cassazione → Kasačný súd, OLG Koblenz → Vrchný krajinský súd Koblenec, Landgericht → Krajinský súd, BGH → Spolkový súdny dvor. V EN nechaj pôvodné názvy.

## Postup
1. Prečítaj brief tejto karty (`<R>/kolo5-briefs/<slug>.md`).
2. `web_extract` URL zo briefu (2–4 stačí) — vytiahni presné dátumy, sumy, čísla a mená.
3. Napíš 4 súbory cez `write_file` (jeden po druhom), platný JSON.
4. Skontroluj: title ≤50 v každom jazyku; timeline 6–10 a true 1–3; figures 3–6; rovnaké hrefy vo všetkých 3; rovnaké číselné tokeny vo všetkých 3; žiadne CJK/cyrilika.
5. Do finálnej odpovede NIKDY nedávaj JSON. Len zoznam 4 ciest + jeden validačný riadok:
`<slug> | kategoria=<..> country=<..> md/en/sk title=<n>/<n>/<n> figs=<n> tl=<n>(true=<n>) courts=<n> fin=<n> vids=<n> OK|PROBLEM:<dôvod>`
