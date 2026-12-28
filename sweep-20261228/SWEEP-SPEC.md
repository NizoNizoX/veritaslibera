# SWEEP-SPEC — update sweep `stav: behí` (2026-12-28), LEN DIFF, žiadny zápis do kariet

## Cieľ
Pre každú kartu v tvojej dávke (viď `C:/Users/user/vk/veritaslibera/sweep-20261228/plan.md`, sekcia
`## Dávka N`) zisti, či od dátumu jej poslednej timeline položky (cutoff v pláne) vyšla **vecná
novinka** — nový rozsudok, žaloba, obžaloba, zadržanie, odsúdenie, právoplatnosť, meritórne
rozhodnutie, podanie obžaloby, zmena stavu — a vráť LEN diff. Karta = dokument času: staré položky
NEprepisuj, nič nemazaj, nič nedopĺňaj do intra.

## Kontext karty (ak treba detail)
`python C:/Users/user/vk/veritaslibera/sweep-20261228/show_card.py <slug>` vypíše kartu z cases.json
(title, desc, intro, timeline, courts, sources). NEČÍTAJ celý cases.json (má 2,7 MB) a nemeň ho.

## Pravidlá hľadania
- Max **3 `web_search` na kartu** (napr. „<kauza> <hlavné meno> prosinec 2026", „<case> verdict 2026",
  „<case> judgement 2026"). Kvalitné zdroje: oficiálne súdy/prokuratúry, RTVE/EFE/ANSA/APA/MTI/ČTK/
  TASR/PAP/Reuters/AFP/BBC/Guardian/Le Monde/DW/Deutschlandfunk/El País/Il Post/Index.hr/RTV SLO/
  eKathimerini/ECO/RTÉ/fuentes oficiales. Tabloidy a blogy NIE.
- Novinka sa počíta, len ak je **reálna a datovateľná** (dátum udalosti v článku) a mení timeline
  alebo stav. Predvolanie termínu / procesné rozhodnutia bez meritória / šum = `NOCHANGE` (uveď `note` prečo).
- Ak novinka príde z nového URL, pridaj ju do `new_sources` a **over liveness** curlom s browser UA
  (200/403-paywall = ok; 404 = vynechaj a radšej žiadny diff).
- Všetko over faktmi: dátum, suma, meno, súd. Ak si nie istý, radšej `NOCHANGE` s poznámkou.
- Nové timeline položky píš v **jazyku originálu karty** (`orig_lang` v pláne). Dátumy v tvare tejto
  mutácie: sk „15. decembra 2026", cs „15. prosince 2026", hu „2026. december 15.", pl „15 grudnia 2026",
  ro „15 decembrie 2026", de „15. Dezember 2026", fr „15 décembre 2026", es „15 de diciembre de 2026",
  it „15 dicembre 2026", en „15 December 2026", da „15. december 2026", hr „15. prosinca 2026.",
  sl „15. decembra 2026", el „15 Δεκεμβρίου 2026", pt „15 de dezembro de 2026".
  Formát položky: `[date, event, true|null]` — `true` len ak má karta menej ako 3 `true` celkovo (inak null).
- Preklad do `.en/.sk` NEROBÍŠ (urobí orchestrátor po schválení) — vraciaš len originálny text eventu.

## Výstup
1. Zapíš JSON súbor `C:/Users/user/vk/veritaslibera/sweep-20261228/part<N>.json` (N = číslo dávky z plánu), tvar:
```
{
 "batch": N,
 "cards": [
   {"slug": "...", "status": "NOCHANGE", "note": "..."},
   {"slug": "...", "status": "DIFF",
    "add_timeline": [["<date label>", "<event v orig jazyku>", null]],
    "set": {"stav": "behí|uzavreté (právoplatné)|nevyriešené", "rok_koniec": 2026 alebo null},
    "new_sources": [{"url": "https://...", "label_orig": "...", "label_en": "...", "label_sk": "..."}],
    "note": "..."}
 ]
}
```
`"set"` a `"new_sources"` môžu chýbať, ak sa nič nemení.
2. Do odpovede NIKDY nedávaj JSON. Vráť len jeden riadok na kartu:
   `<slug> | NOCHANGE` alebo `<slug> | DIFF: <1 veta po slovensky čo sa stalo>`.
3. Nezapisuj do žiadnych kariet ani do cases.json ani do gitu. Len `part<N>.json`.

## Poznámka k čerstvosti
Karty vygenerované 28. 12. 2026 (kolo6 a kolo7: AT/BE/DK/MT/MD a HR/SI/EL/PT/IE/LU) už obsahujú
správy do 28. 12. 2026 — tam hľadaj len udalosti PO dátume poslednej timeline položky a `NOCHANGE`
je úplne normálne. Rovnako karty, ktorých posledná položka je december 2026. Heroicky vymýšľať
udalosť netreba — radšej poctivé NOCHANGE s poznámkou.
