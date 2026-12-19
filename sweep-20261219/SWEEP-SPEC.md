# SWEEP-SPEC — update sweep `stav: behí` (2026-12-19), LEN DIFF, žiadny zápis do kariet

## Cieľ
Pre každú kartu v tvojej dávke (viď `sweep-20261219/plan.md`) zisti, či od dátumu jej poslednej timeline položky vyšla **vecná novinka** (nový rozsudok, žaloba, obžaloba, zadržanie, odsúdenie, právoplatnosť, meritórne rozhodnutie, podanie obžaloby, zmena stavu) — a vráť LEN diff. Karta = dokument času: staré položky NEprepisuj, nič nemazaj, nič nedopĺňaj do intra.

## Pravidlá hľadania
- Max **3 `web_search` na kartu** (napr. „<kauza> <hlavné meno> <aktuálny mesiac/rok>" alebo „<kauza> rozsudok 2026", „<case> verdict 2026"). Kvalitné zdroje: oficiálne súdy/prokuratúry, CGPJ/ANSA/RTVE/EFE/APA/MTI/ČTK/TASR/PAP/Reuters/Deutschlandfunk/Il Post/El País/Le Monde… Tabloidy a blogy NIE.
- Novinka sa počíta, len ak je **reálna a datovateľná** (dátum udalosti v článku) a mení timeline alebo stav. Predvolanie termínu / procesné rozhodnutia bez meritória / šum = `NOCHANGE` (uveď `note` prečo).
- Ak novinka príde z nového URL, pridaj ju do `new_sources` a **over liveness** curlom s browser UA (200/403-paywall = ok; 404 = vynechaj a radšej žiadny diff).
- Všetko over fackami: dátum, suma, meno, súd. Ak si nie istý, radšej `NOCHANGE` s poznámkou.
- Nové timeline položky píš v **jazyku originálu karty** (orig_lang v pláne; sk = slovenčina, cs = čeština, hu = maďarčina, pl, ro, de, fr, es, it, en, da), dátumy v tvare tejto jazykovej mutácie (sk „15. decembra 2026", cs „15. prosince 2026", hu „2026. december 15.", pl „15 grudnia 2026", ro „15 decembrie 2026", de „15. Dezember 2026", fr „15 décembre 2026", es „15 de diciembre de 2026", it „15 dicembre 2026", en „15 December 2026", da „15. december 2026"). Formát dátumovej položky: `[date, event, true|null]` (true = zlomový bod; max 1–3 true celkovo — ak už karta má 3 true, nové daj null).
- Preklad do `.en/.sk` NEROBÍŠ (urobí orchestrátor po schválení) — vraciaš len originálny text eventu. OK.

## Výstup
1. Zapíš JSON súbor `C:/Users/nizo/AppData/Local/hermes/cache/scratch/veritaslibera/sweep-20261219/part<N>.json` (N = číslo tvojej dávky), tvar:
{
 "batch": N,
 "cards": [
   {"slug": "...", "status": "NOCHANGE", "note": "..."},
   {"slug": "...", "status": "DIFF", "add_timeline": [["<date>", "<event v orig jazyku>", null]], "set": {"stav": "behí|uzavreté (právoplatné)|nevyriešené", "rok_koniec": 2026 alebo null}, "new_sources": [{"url": "https://...", "label_orig": "...", "label_en": "...", "label_sk": "..."}], "note": "..."}
 ]
}
2. Do odpovede NIKDY nedávaj JSON. Vráť len jeden riadok na kartu: `<slug> | NOCHANGE` alebo `<slug> | DIFF: <1 veta po slovensky čo sa stalo>`.
3. Nezapisuj do žiadnych kariet ani do cases.json ani do gitu. Len part<N>.json.

## Poznámka k čerstvosti
Karty vygenerované dnes (kolo4 DE a kolo5 IT/ES) už obsahujú správy do 19.12.2026 — tam hľadaj len udalosti po dátume poslednej timeline položky; ak je posledná položka 12/2026, `NOCHANGE` je normálne a časté.
