# VK-DATES-SPEC — backfill date_iso (mechanická extrakcia, žiadna tvorba)

Task: pre KAŽDÚ kartu v tvojom zozname vyťažiť štruktúrovaný dátum pre každý
timeline event a každú court položku. Píšeš LEN sidecar súbor — KARTY NEMENÍŠ.

## Vstup
Súbor je originál karty (.json/.md.json). Pozri pola sections.timeline a sections.courts.
Očakávaj labely v jazyku súboru: SK (január…december), CZ (leden…prosinec),
HU (2026. november 17. formát), DE (Sommer 2017, Januar…), FR/ES/IT/DA/EN.

Mapa mesiacov (príznaky): SK január=1…december=12 · CZ únor=2, duben=4, červen=6,
červenec=7, září=9, říjen=10, listopad=11, prosinec=12 · HU január…december (maď. písmená)
DE Januar,Februar,März,April,Mai,Juni,Juli,August,September,Oktober,November,Dezember
FR janvier,février,mars,avril,mai,juin,juillet,août,septembre,octobre,novembre,décembre
ES enero,febrero,marzo,abril,mayo,junio,julio,agosto,septiembre/octubre,diciembre
IT gennaio,febbraio,marzo,aprile,maggio,gugno,luglio,agosto,settembre,ottobre,novembre,dicembre
DA januar…december · EN January…December
Ročné obdobia: jar/jaro/tavasz/frühling=3–5 (m=null), leto/léto/nyár/Sommer=6–8, jeseň/podzim/ősz/Herbst=9–11, zima/zima/tél/Winter=12–2.

## Výstup (presne tento formát)
Jeden sidecar na kartu: C:/Users/nizo/vk-dates/<slug>.dates.json
{
 "slug": "<slug>",
 "timeline": ["YYYY-MM-DD" | "YYYY-MM" | "YYYY" | null, ...],
 "courts":   [ ... rovnako, presne dlhé ako pole v karte ... ]
}
- Poradie = poradie položiek v karte. Dĺžka poľa MUSÍ sedieť.
- Ak label neobsahuje rok NIKDE (napr. len „neskôr", „medzitým") => null.
- Pravidlá presnosti:
  * deň vyplň LEN ak je v labeliexplicitný („13. októbra 2025" → 2025-10-13);
    „október 2025" → 2025-10; „2025" / „rok 2025" / „2025." → 2025
  * „koncom júla 2026" → 2026-07 (žiadny deň!), „polovica roka 2024" → 2024
  * „Sommer 2017" → 2017; „jan.–marec 2024" → 2024-01
  * HU „2026. november 17." → 2026-11-17
  * obdobia („marec 2023 – február 2025") ber PRVÝ dátum
  * rozsah bez roka na konci („2010–2014") → 2010
- Nikdy nepridávaj rok, ktorý nie je v labeli ani zjavne v kontexte udalosti. Pochybuješ sa => radšej kratší formát (YYYY namiesto YYYY-MM).
- Formát: ISO s lomenýmičiarkami? NIE — presne „YYYY-MM-DD", „YYYY-MM" alebo „YYYY" (reťazec), alebo null.

## Invariant
- Karty sa nemenia. Ak zistíš v karte dátumový rozpor (label vs period), zapíš to do reportu, nezapisuj do karty.

## Report (len text, nie JSON)
<slug> tl=<n>/<n> courts=<n>/<n> exact=<n> month=<n> year=<n> null=<n> OK
a na konok riadok: TOTAL <súbory> files, <X> flags
