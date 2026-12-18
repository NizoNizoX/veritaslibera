---
name: Navrhnúť kauzu
description: Navrhni kauzu na overenie (3+ overiteľné zdroje, verejný význam)
title: "[Návrh kauzy] "
labels: [kauza-navrh]
body:
  - type: markdown
    attributes:
      value: |
        ## Pravidlá pre návrh kauzy

        Ďakujeme za tip. **Nezverejňujeme priamo** — každý návrh najprv overíme a do archívu sa dostane len preverený dossier.

        Návrh musí spĺňať:
        - **aspoň 3 overiteľné zdroje** (funkčné URL primárnych článkov, súdnych/prokurátorských dokumentov, kontrolných úradov),
        - **verejný význam** — inštitucionálna kauza, nie súkromná hádka,
        - **právny/verejný život po roku 2000** (žaloba, rozsudok, dopad) — kauza môže trvať aj dlhšie,
        - žiadne tvrdenia bez zdroja, žiadne neoverené obvinenia voči menovaným osobám.

        Ak nemáš aspoň 3 zdroje, návrh radšej pošli po získaní ďalších.
  - type: textarea
    id: nazov
    attributes:
      label: Názov kauzy
      description: Krátky výstižný názov (3-120 znakov).
      placeholder: napr. Kauza XYZ
    validations:
      required: true
  - type: textarea
    id: popis
    attributes:
      label: Popis
      description: O čo ide, kľúčové osoby/inštitúcie, prečo je to verejná kauza (20-1500 znakov).
      placeholder: Čo sa stalo, kto v tom figuruje, prečo to má verejný význam…
    validations:
      required: true
  - type: textarea
    id: zdroje
    attributes:
      label: Zdroje (URL)
      description: Aspoň 3 odkazy, jeden na riadok. Musia byť http(s) URL.
      placeholder: |
        https://...
        https://...
        https://...
    validations:
      required: true
  - type: input
    id: kontakt
    attributes:
      label: Kontakt (nepovinný)
      description: E-mail alebo iný kontakt, ak sa s tebou môžeme spojiť (max 80 znakov).
      placeholder: meno@example.com
    validations:
      required: false
