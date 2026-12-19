# VK-RADAR-SPEC — kolo radar 2026-12 (8 kauz)

Platí pre všetky karty tohto kola. Čítaj celý pred prvým write_file.

## Formát karty (schema v1 + facet fields)
{
 "slug": "...",
 "emoji": "1 emoji",
 "title": "<=50 znakov v KAŽDOM jazyku, nominatív",
 "period": "YYYY–YYYY alebo YYYY– (en-dash U+2013)",
 "desc": "1-2 vety",
 "kategoria": "kanonická SLOVENSKÁ hodnota: Politika | Korupcia | Organizovaný zločin | Podsvetie 90. rokov | Justícia | Nevyriešené prípady | Verejné financie | Nebezpečné zbrane — v SK, EN aj CZ/HÚ súboroch VŽDY tá istá slovenská hodnota",
 "country": "SK|CZ|HU (rovnaké vo všetkých súboroch karty)",
 "themes": ["korupcia","fondy_EÚ","justícia","energetika","migrácia","organizovaný_zločin","bezpecnost","digital","zdravie_pandemia"],
 "stav": "behí | uzavreté (právoplatné) | nevyriešené  (pozor, doslovne 'behí' bez háčika, s dĺžňom na i)",
 "rok_zaciatok": 2021, "rok_koniec": null,
 "videoUrls": [ ["<11id>", "title", "1-veta popis"] ],   // LEN ID uvedené v zadaní kauzy (už overené), inak []
 "sections": {
  "intro": "2-3× <p>, <strong> na kľúčové mená/čísla",
  "sources_intro": "<a href=...>label</a> oddelené ' · ', prvý anchor = primárny zdroj kauzy",
  "figures": [["meno","role"]],   // 3-6
  "timeline": [["date","event",true|null]], // 6-10, presne 1-3× true
  "financial": ["<strong>číslo</strong> kontext"], // 0-5
  "courts": [["date","rozhodnutie",true|null]] // 0-5
 }
}

## Súbory na kauzu
- SK karta: C:/Users/nizo/vk-cases/<slug>.json (orig slovenčina) + C:/Users/nizo/vk-en/<slug>.json (EN, +pole kategoria_en: anglický ekvivalent)
- CZ karta: C:/Users/nizo/vk-cz/<slug>.md.json (orig čeština) + <slug>.en.json + <slug>.sk.json (po slovensky; SK/EN súbory obsahujú kategoria_en len v .en.json)
- HU karta: C:/Users/nizo/vk-hu/<slug>.md.json (orig maďarčina — prelož z EN zdroja, citácie mien zostávajú) + <slug>.en.json + <slug>.sk.json

## Tvrdé pravidlá
- Každý fakt/číslo/dátum MUSÍ byť v niektorom zo zadaných zdrojov alebo v zdroji, ktorý sám nájdeš a pridané do sources_intro. Nikdy nič nevymysľuj.
- Ak zdroj proti rieka zadaniu, platí ZDROJ a v report riadku to uveď.
- Sporné tvrdenia atribúovať: „podľa médií", „podľa obžaloby", „podľa EPPO".
- Dátumy v timeline/courts: SK súbory slovenské mesiace (marec 2026, 3. november 2026), CZ súbory české (březen, listopad), EN anglické, HU maďarské (2026. november 17.) — bez anglických mesiacov v ne-EN súboroch.
- sources_intro anchor label: "[Médium] — [kratší popis]" (napr. "EPPO — oznam obžaloby (okt 2026)").
- write_file jeden súbor naraz; do finálnej odpovede NIKDY nedávaj JSON, len cesty + validačný riadok per karta:
  "<slug> | kategoria=<..> country=<..> md/en/sk title=<n>/50 figs=<n> tl=<n>(true=<n>) courts=<n> fin=<n> vids=<n> OK|PROBLEM:<code>"
- ENV: execute_code a python -c sú odmietnuté — len read_file/write_file/web_search/web_extract.
