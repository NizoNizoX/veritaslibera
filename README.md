# Veritas Libera — Overené fakty. Dnes.

Kurátorská platforma pre overené fakty s pozitívnym obsahom. Každý fakt má overiteľný zdroj.

## Záměr

Platforma publikuje **overené, kladné fakty** z rôznych oblastí: životné prostredie, technológie, zdravie, spoločnosť, veda, ekonomika. Na rozdiel od konvenčných platforiem tu nehrozia používateľské tvrdenia ani debaty — obsah je kurátorovaný zo spoľahlivých primárnych zdrojov.

## Architektúra

```
┌──────────────┐    ┌──────────────────┐
│  GitHub Pages │───▶│   Static SPA     │
│  (files)      │    │  HTML/CSS/JS     │
└──────────────┘    └───────┬──────────┘
                            │  fetch()
                    ┌───────▼──────────┐
                    │ Workers KV API   │
                    │ (optional/back)  │
                    │ /api/facts       │
                    │ /api/fact/:id    │
                    └──────────────────┘
```

- **Frontend:** Vanilní JS, hash-routing (`#/feed`, `#/fact/:id`, `#/admin`, `#/about`)
- **Hosting:** GitHub Pages (flat repo root)
- **Backend:** Cloudflare Workers KV (persistentná vrstva nad localStorage)
- **Štýl:** Editoriálny look, tmavá téma so zelenými akcentmi, Google Fonts (DM Serif Display + Inter)

## Rýchly štart

```bash
# Lokálny development server
npx wrangler dev --port 8787

# Alebo len staticky: otvoriť index.html priamo v prehliadači
# (localStorage funguje bez backendu)
```

## Deploy na GitHub Pages

1. Pushnutie do main/master vetvy repozitára `NizoNizoX/veritaslibera`
2. GitHub Actions alebo nastavenie Pages v Settings → Pages → Source: GitHub Actions / Push
3. Konfigurovať CNAME (súbor `CNAME` už obsahuje `veritaslibera.eu`)
4. DNS records smerejú A record na `185.199.108.153` (Cloudflare proxy)

## Cloudflare Worker deploys

```bash
npx wrangler deploy api/worker.js
```

Pribudnúť treba binding na KV namespace (`FACTS`) a admin password env var.

## Štruktúra súborov

```
/
├── index.html          # SPA shell (HTML5, meta tagy, OG/social)
├── styles.css          # Kompletne nový dizajn (dark theme + green)
├── app.js              # Router + všetky stránky + storage layer
├── api/worker.js       # Cloudflare Workers KV REST API
├── README.md           # Tento súbor
└── CNAME               # veritaslibera.eu
```

Jeden level — žiadne podadresáre! GitHub Pages vyžaduje flat štruktúru.

## Admin panel

Heslo: `vl2026` (MVP placeholder — zmeniť v `app.js` konštante `ADMIN_PASSWORD_HASH`).

Funkcie:
- Pridať fakt (text, kategória, zdroje, featured flag)
- Upraviť existujúci fakt
- Odstrániť fakt
- Dashboard so statistikami

## Vývojová poznámka

- Všetko je čisto client-side (žiadny build step)
- API fallback: Ak je dostupný Cloudflare Worker API → použije ho, inak localStorage
- Hash routing: `#/`, `#/feed`, `#/fact/{id}`, `#/admin`, `#/about`
- Testovacie fakty sa seed-nu automaticky pri prvom spustení
