# UPDATE-WORKFLOW.md — ako udržiavať karty aktuálne

Platí pre veritaslibera.eu. Karty nie sú statické — väčšina je `stav: behí` a súdy/vyšetrovania sa hýbu. Tento dokument definuje, ako sa aktualizujú bez toho, aby sa porušila kurátorská disciplína.

## 1. Základ: každá karta má dátum overenia
- Pole `overeno` (rrrr-mm-dd) = kedy naposledy prebehla faktická kontrola voči zdrojom.
- V pätičke článku sa zobrazuje: „Naposledy overené: <date>" (nahradí globálne „december 2026").
- Podľa `overeno` + `stav` sa rozhoduje, čo sa aktualizuje.

## 2. Tri spúšťače aktualizácie
| spúšťač | kto to rozbehne | frekvencia |
|---|---|---|
| **A. Týždenný sweep** | agent (radar job) — cez `cron` alebo Milošovo „spust update sweep" | 1× týždenne, len karty so `stav=behí` |
| **B. Spravodajský trigger** | Miloš povie „aktualizuj <kauzu>" po veľkej správe (rozsudok, obžaloba, zrušenie väzby…) | ad hoc |
| **C. Oprava od čitateľa** | inbox `#/navrh` s typom `oprava` (pridať zaškrtávacie pole do formuláru) | triáž 1× týždenne spolu s návrhmi |

## 3. Postup aktualizácie karty (invariant!)
1. **Čítaj, neprepisuj:** existujúce timeline položky, intro vety aj source anchors sú nemenné. Aktualizácia = **append** nových timeline eventov + úprava `stav`/`rok_koniec`/`overeno` + prípadne nový source anchor. Ak zdroj starý fakt vyvráti, stará položka sa označí `(podľa neskorších zistení...)` a pripojí sa korekcia — nikdy sa nemazať bez dôvodu v commite.
2. **Roľy subagent (deepseek):** dostane 3 súbory karty (md/en/sk), zadanie „hľadaj správy od <overeno> pre <kauza>, vracaj LEN diff". Output: `{"add_timeline": [[date,event,true|null]], "set": {"stav": "...", "overeno": "..."}, "new_sources": [...]}`.
3. **Diff validácia:** skript `vk-update.py` (chýba—napísať) overí enumy, mesiacové jazyky, title<=50, a **diff oproti git HEAD** — nesmú zmiznúť žiadne staré položky.
4. **Schválenie:** Miloš dostane súhrn „5 kariet má nové udalosti: ..." (jedna veta na kartu). Bez „áno" sa nepíše.
5. **Zápis:** 3 mutácie naraz (md/en/sk), `build_cases_full.py` rebuild, cache-bust verzia, commit, push. Git história = audit trail každej zmeny.

## 4. Dávkovanie a cena
- Sweep: karty so `stav=behí` (~60 % archívu), balíky po 5 kariet na subagenta → ~12 subagentov/týždeň ≈ 0,5–1,5 €/týždeň (DeepSeek).
- Subagent hľadá `web_search "<kauza> <kľúčové meno>" + časové okno` — max 3 vyhľadávania na kartu, ak nič nové nenájde, vracia `NOCHANGE` a `overeno` sa posunie (kartu „nezahluíme" opakovanými hitmi).
- Karty `uzavreté (právoplatné)` a `nevyriešené` sa sweepujú 1× za štvrťrok (ECHR/obnova konania sú zriedkavé).

## 5. Čo aktualizácia NIE
- nie prepisovanie starých faktov „podľa dnešného poznania" — karta je dokument času, zmeny sa pripájajú;
- nie automatické publikovanie — brána schválenia zostáva (rovnako ako pri nových kauzách);
- nie newsfeed — ak je udalosť príliš drobná (predvolanie termínu), nepridáva sa; kritérium = mení timeline alebo stav.

## 6. Implementačné TODO (po kolo 2)
- [x] pridať pole `overeno` do všetkých kariet (initial = 2026-12-18) + zobraziť v pätičke článku — **hotové 19.12.2026** (136 kariet; 50× 2026-12-19 = sweep+kolo4/5, zvyšok 2026-12-18; app.js `overenoNote` v pätičke sources podľa jazyka; sync do variantov v builde)
- [ ] formulár `#/navrh`: pole `typ` (návrh/oprava) — oprava predvyplní URL kauzy
- [ ] `vk-update.py`: extract → diff → validácia → (po schválení) zápis 3 mutácií
- [ ] cron job „radar sweep" (týždenný) — výstup digest zmien, nie priamy zápis
- [ ] AGENTS.md §10 odkaz na tento súbor
