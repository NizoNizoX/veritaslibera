# Veritas Libera — veritaslibera.eu

**Pravda bez cenzúry. Sloboda bez klamstiev.** Verejná platforma na overovanie tvrdení a dlhodobé sledovanie politických kauz na Slovensku.

Sesterská vizia projektu: `uncapped.eu` (dravá tvár pre širšie publikum — "Say It. Prove It.").

## Aktuálny stav (december 2026)

Web je **čisto statická SPA** — bez build stepu, bez backendu, bez API volaní.
Obsah je inline v `app.js` (pole `CASES`), stránka beží na GitHub Pages za Cloudflare.

### Obsah

- **11 politických kauz** ako články: Gorila, Nástenkový tender, Sasanka, Kauza CT,
  Váhostav, Bašternák/Bonaparte, Vražda J. Kuciaka a M. Kušnírovej, KTAG,
  Pandemické obstarávania, Vojna v polícii (§363), Zrušenie ŠP + novela Trestného zákona.
- Každá kauza má: úvod, kľúčové postavy, časovú os, finančné zložky, súdne rozhodnutia,
  zdroje (externé odkazy) a sekciu **🎬 Videá a reportáže na YouTube** (2–5 videí, všetky overené
  cez YouTube oEmbed — verejné a embednuteľné).
- Domovská stránka, index `/kauzy`, stránka „Ako to funguje" (`/about`).

### Routy (hash routing)

| Routa | Obsah |
|-------|-------|
| `#/` | Domovská stránka |
| `#/kauzy` | Zoznam všetkých kauz |
| `#/kauzy/<slug>` | Článok kauzy (slug napr. `gorila`, `kuciak`, `vojna-v-policii`) |
| `#/about` | Princípy platformy |
| `#/admin` | Len dekoratívny login — client-side heslo, **žiadne zabezpečenie**, bez write operácií |

## Dátový model

```js
const CASES = [
  {
    slug: 'gorila',            // URL #/kauzy/<slug>
    emoji: '🦍',
    title: 'Kauza Gorila',
    period: '2005–2025',
    desc: '…',
    videoUrls: [               // 2–5 záznamov; akceptované tu AJ v sections
      ['<11znakové YT ID>', 'Názov videa', 'Krátky popis kontextu'],
    ],
    sections: {
      intro, sources_intro,    // HTML reťazce
      figures: [[meno, rola], …],
      timeline: [[dátum, udalosť, highlight?], …],
      financial: […],          // HTML items
      courts: [[dátum, rozhodnutie], …],
    }
  },
]
```

`buildArticleHTML(caseData, showVideos)` renderuje sekciu videí, ak má kauza
`videoUrls` (na úrovni prípadu alebo v `sections`). Sekcia má vlastný nadpis pre
Gorilu („Audionahrávky") a generický pre ostatné („Videá a reportáže").

## Štruktúra repozitára

```
/
├── index.html          # SPA shell + <script src="app.js?v=…">
├── app.js              # CASES + router + renderovacie funkcie (jediný zdroj obsahu)
├── styles.css          # editoriálny dark theme (DM Serif Display + Inter)
├── CNAME               # veritaslibera.eu
├── api/worker.js       # ⚠️ LEGACY — Cloudflare Workers KV API, frontend ho nepoužíva
└── data/facts.json     # ⚠️ LEGACY — počiatočný dataset tvrdení, v app.js sa nenachádza
```

## Vývoj

```bash
# stiahnutie
git clone https://github.com/NizoNizoX/veritaslibera.git
# lokálny náhľad (čokoľvek, čo obsluží statické súbory)
python -m http.server 8000
# kontrola syntaxe JS
node --check app.js
```

Nová kauza: pridaj objekt do `CASES` (vrátane `videoUrls`) a do indexu sa dostane
automaticky. Pred pridaním YouTube videa **over cez oEmbed**, je verejné a
embednuteľné:

```bash
curl -s "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json"
```

## Deploy

1. Push na `main` → GitHub Pages (Source: branch `main`, root) automaticky.
2. Doména: `veritaslibera.eu` (CNAME → GitHub Pages), DNS spravuje Cloudflare
   (nameservery `nathan.ns.cloudflare.com` / `sue.ns.cloudflare.com`, free plán).
3. ⚠️ Cloudflare edge cache DRŽÍ staré `app.js`. Preto je odkaz versionovaný
   (`app.js?v=YYYYMMDDx` v `index.html`) — **pri každej zmene `app.js`
   zvýš verziu**, inak web bude vyzerať neaktualizovaný aj keď je deploy OK.

## Známe opomiania / TODO

- `api/worker.js` + KV backend (persistentné tvrdenia, challenge/defense flow) — nenasadený.
- `#/fact/…` routa bola odstránená (mŕtva).
- Admin heslo je plaintext v JS — pri reálnom backende presunúť na server.
