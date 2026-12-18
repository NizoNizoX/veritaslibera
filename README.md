# Veritas Libera — veritaslibera.eu

Kurátorský archív verejných kauz s overiteľnými zdrojmi. Pôvodne Slovensko (dossierly zo
spisovna.sk + domáca quality žurnalistika), pripravuje sa rozšírenie na EÚ (prvá Czechy).

- **61 kariet** (55 s predgenerovaným EN prekladom, 6 legacy s SK fallbackom), SK/EN prepínač,
  filter podľa kategórie, fulltext.
- Každá kauza = štruktúrovaný dossier: úvod, kľúčové postavy, časová os, financie, súdne
  rozhodnutia, videá, zdroje (primárny odkaz vždy prvý).

## Architektúra

Statické SPA bez build-stepu: `index.html`, `app.js`, `styles.css`, obsah výhradne v
`cases.json` (`{"sk":[...], "en":[...]}`). Hosting GitHub Pages, doména cez Cloudflare.
Admin route existuje, je skrytá a nefunkčná — content changes go through git.

## Práca s obsahom

**Návod pre agentov: [AGENTS.md](AGENTS.md)** — schéma, pravidlá fact-checku, postup pridania
kauzy, radar nových kauz, deploy + cache-bust, známe pasti.

## Lokálny náhľad

```bash
python -m http.server 8792   # v koreni repa; otvoriť http://127.0.0.1:8792
```
