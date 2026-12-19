# DATA-FLAGS — nájdené pri date backfilli (18.12.2026), na riešenie v update sweep

> **RIEŠENÉ 19.12.2026 (update kolo, schválené Milošom):** 57 kariet zjednotených —
> `period` = `rok_zaciatok`–`rok_koniec` (facet), opravené roky v master/inline/vk-* zdrojoch,
> varianty EN/SK synchronizované v `build_cases_full.py`; `sasanka` a `pandemicka-obstaravania`
> preklasifikované na `uzavreté (právoplatné)` (2010–2012, 2020–2022); `vojna-v-policii` a
> `pripad-exnamestnika-sis` ostali `behí`. Poradie timeline sa needitovalo (index triedi podľa
> `date_iso`). Tento súbor ostáva ako historický audit záznam.

Karty sa pri backfilli zámerne nemenili — toto sú inkonzistencie, ktoré videli deti.

## period vs timeline (period by mal sedieť na rozsah timeline)
- kauza-basternak: period 2016–, timeline začína február 2011 → periodic:2011
- kauza-burka: period 2020–, tl začína 8/2019
- kauza-dobytkar: period 2020–, tl začína 2013–2016
- gang-pitovcov: period 2005–2025, tl má 2026 udalosti (→ koniec? alebo 2005–)
- kauza-exriaditela-sis: period 2021–, tl od 2020-04
- kauza-gorila: period 2011–, tl od 2005-11
- kauza-majsky: period 2002–2024, tl 2001–2022
- kauza-mytnik: period 2021–, tl od 2013
- kauza-rezesovci: period 1994–2000, tl 1991–2018
- kauza-specialneho-prokuratora: period 2020–, tl od 2004
- kauza-vahostav: period 2015–, tl od 2014-10
- kauza-volzova: period 1997–2025, tl od 1996
- mikulas-cernak: period 1997–, tl začína „začiatok 90. rokov"
- pripad-dobrovodsky: period 2008–2018, court udalosť k novembru 2026
- vrazda-miroslava-sykoru: period 1997–2026, tl od január 1996 (VÚB krádež)
- vrazda-petra-congradyho: period 2004–2018, tl končí 15.11.2026 (uzavreté!) → rok_koniec + period 2004–2026, zvážiť stav
- stefan-svitek-posledna-poprava: period 1987–1990, tl 1960–1992
- seriovy-vrah-jozef-slovak: period 1978–1991, court 1993
- mol-ina-hernadi (HU): period 2009–, tl začína 2008 vége

## poradie timeline (vecne mimo — len kontrolovať, nie meniť texty)
- kauza-autostrada: „konec dubna 2026" pred „září 2025"
- kauza-ocistec: index2 (3.12.2021) pred index3 (4.11.2021)
- kauza-rezesovci, kuciak (Máj 2020 pred 30.4.2020), basternak (duplicitný Marec 2016 + mimo poradie), nku-protipovodnove (reversed 2025/2020–2024/2024), strelba-v-devinskej (júl pred máj 2011)

## vecné rozpory (highest priority — overiť pri ďalšom kole)
- kontrola-nku-hrad: T5 „Žalobce se nevzdal odvolání" vs C1 „Žalobce se rozhodl nepodat odvolání" (tá istá udalosť 2025-03!)
