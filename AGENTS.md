# AGENTS.md — Veritas Libera (veritaslibera.eu)

> Príručka pre agentov, ktorí tu upravujú obsah alebo pridávajú kauzy.
> Drž sa jej doslovne — každé pravidlo tu existuje preto, lebo bez neho niečo zlyhalo.
> **Nová session: začni `HANDOFF.md` (aktuálny stav), potom tento súbor + `RUNBOOK-DEEPSEEK.md`.**

## 1. Čo toto je

Kurátorský archív verejných kauz (SK + CZ + HU + EÚ, 125 kariet). Statické SPA bez build-stepu:
`index.html` + `app.js` + `styles.css` + **`cases.json`** (jediný zdroj obsahu), hosting GitHub Pages
(repo `NizoNizoX/veritaslibera`, branch `main`), doména veritaslibera.eu cez Cloudflare proxy.
Dátové adresáre kariet: `vk-cases/ vk-en/ vk-cz/ vk-hu/ vk-eu/ vk-dates/` (triedy `vk-*`).
Admin route `#/admin` je skrytá (mimo menu) a nefunkčná — neopravovať; editor obsahu sa pripravuje
cez Cloudflare Worker+KV. Zatiaľ platí: **obsah sa mení iba commitom `cases.json`**.

## 2. Dátová schéma každej kauzy („schema v1", používa sa od 2026-12)

```
{
 "slug": "string, unikátny, lowercase-hyphen",
 "emoji": "1 emoji",
 "title": "<=50 znakov, nominatív, jazyk = originál",
 "period": "YYYY–YYYY alebo YYYY– (pokračujúca) — VŽDY en-dash U+2013, nie pomlčka ASCII",
 "desc": "1-2 vety na kartu",
 "kategoria": "PRÍSNE jedna z: Politika | Korupcia | Organizovaný zločin | Podsvetie 90. rokov | Justícia | Nevyriešené prípady | Verejné financie | Nebezpečné zbrane",
 "videoUrls": [ [ "<11-znakové YT ID>", "názov videa", "1-vetný popis" ] ],   // max 3, inak []
 "sections": {
   "intro": "2-3 odseky HTML <p>...</p>, <strong> na kľúčové mená/čísla",
   "sources_intro": "<a href=...>label</a> oddelené ' · ' — PRVÝ anchor je zdrojové dossier, 2-4 ďalšie primárne zdroje",
   "figures": [ ["meno", "role/popis"] ],          // 3-6
   "timeline": [ [ "date", "event", true|null] ],   // pri nových kartách 6-10; append pri update môže prekročiť 10 (validátor vyžaduje min 6); presne 1-3 majú true (zlomové body)
   "financial": [ "<strong>číslo</strong> kontext" ],  // 0-5
   "courts": [ ["date/rok", "rozhodnutie", true|null] ] // 0-5
 }
}
```

`cases.json` má tvar `{"sk": [ ...úplné objekty... ], "en": [ ...preklady... ]}`.
- EN objekt = ekvivalent SK s preloženým display-textom; NIKDY nemeniť `slug, emoji, period, kategoria, videoUrls ID, URL, číslice v dátumoch`. Pridať len `kategoria_en` (map `CAT_EN` v kóde).
- Chýbajúca EN = frontend automaticky siahne po SK (nie je to chyba).
- SK dáta: `3. november 2020`, `marec 2026`, `2016` — slovenské názvy mesiacov. EN súbor: anglické.

## 3. Tvrdé pravidlá OBSAHU (nie sú voliteľné)

1. **Každý fakt musí spätne vychádzať zo zdroja** (dossier alebo ním citovaný článok). Nikdy nevymýšľať dátumy, čísla, sumy.
2. **Sporné/tvrdené veci atribúovať**: „podľa médií", „podľa obžaloby", „podľa policajného záznamu".
3. `videoUrls`: iba 11-znakové ID priamo z `youtube.com/watch?v=...` nájdené vo výsledkoch vyhľadávania, a **PO zahrnutí skontrolovať existenciu**: `curl -o /dev/null -w "%{http_code}" "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json"` musí vrátiť 200. Žiadne AI-generované ID.
4. Prvý anchor `sources_intro` = primárny zdroj kauzy (spisovna dossier, alebo najkvalitnejší článok ak kauza v archíve nie je).
5. Slovenské kauzy: obsah po slovensky; EN verzia nesmie krátiť ani rozširovať oproti SK.

## 4. Pridanie novej kauzy — postup (osvedčený, ~3-5 min/kauza)

1. **Zdrojový text**: ak existuje `https://spisovna.sk/kauza/<slug>` (HTTP 200), stiahnuť a spracovať z neho. Ak 404, stavať z domácej quality žurnalistiky (Denník N, TASR, SITA, SME, Reportér, noviny.sk) — minimálne 3 nezávislé články; tabloidy len s atribúciou „podľa médií".
2. **Generovanie**: subagent na modeli **deepseek-chat (provider `deepseek`) alebo gemini-flash-lite (provider `google`)**.
   **NIKDY DashScope/Alibaba qwen modely** — texty s násilím/extrémizmom deterministicky odmietnu (`HTTP 400 data_inspection_failed`) uprostred práce. Toto zablokovalo 2 z 12 dávok pri buildu archívu.
   V prompte subagentovi: presná schéma sekcie 2, tvrdé pravidlá sekcie 3, výsledok zapísať SUBOROM (`write_file`), do odpovede len cesty + validačný riadok (nepchať JSON do kontextu — vie mať státisíce znakov).
3. **Validácia** (skriptom, nie očami): title<=50, kategoria zo 8, period regex `\d{4}(–\d{4}|–)`, figures 3-6, timeline min 6 (nové karty 6-10, append môže prekročiť) s 1-3× true, financial 0-5, courts 0-5, intro>=2 `<p>`, správny prvý anchor, žiadne cudzie mesiace v SK (POZOR: validačný regex musí byť case-sensitive — `november/december/september/august` sú zhodné SK/EN, case-insensitive dáva false positive), oEmbed 200 pre každé video.
4. **Záloha dát** (mimo repa, na PC Miloša): `C:\Users\nizo\veritaslibera-cases-master.json` (SK), `C:\Users\nizo\vk-cases\<slug>.json`, `C:\Users\nizo\vk-en\<slug>.json`. Stav 19.12.2026: `cases.json` sk:65 / en:119 / cz:17 / sk_cz:17 / hu:13 / sk_hu:13 / eu:30 / sk_eu:30 = 125 kariet — autoritatívny súhrn je vždy HANDOFF.md §2 + live, tu len backup cesty.
5. **Rebuild `cases.json`**: `C:\Users\nizo\build_cases_json.py` (zlúči master + inline + vk-en) alebo append priamo do poľa.
6. **Commit + push** (sekcia 6).

## 5. Hľadanie nových kauz — radar (dohodnutý dizajn)

Dvojprúdový; výstupom je VŽDY digest 5-10 kandidátov na schválenie človekom (brána kvality + legálna poistka), nikdy auto-publish:
- **Prúd pozornosti**: most-read RSS vlajkových médií (iDNES, Seznam Zprávy, Deník N, Spiegel Meistgelesen, Corriere più letti…), Google Trends trending-now per krajina, Google News RSS. Rozhoduje **trvalosť** pokrytia (týždne), nie jednodňový spike.
- **Prúd kvality**: OLAF tlačové správy, ECA špeciálne reporty, Eurojust výročné správy, národné Najvyššie kontrolné úrady, ICIJ databázy konzorcií (Panama/Pandora…), OCCRP, tlačovky prokuratúr a súdov.
- **Prúd migrácia** (od 18.12.2026): OLAF vyšetrovania Frontex, ECA audity azylového migračného fondu (AMIF), fondy EÚ na hranice, káuz okolo ubytovacích centier a prevádzačských sietí s inštitucionálnym rozmerom (nie denný migračný newsflow).
- **Triage gates**: EÚ krajina · inštitucionálny rozmer (nie jednorázová kriminálka) · téma zapadá do taxonómie · ≥3 nezávislé seriózne zdroje · dedup kľúč = krajina + hlavné osoby/inštitúcia + spisová značka (kauzy majú 5 prezývok).
- **Časový filter**: kauza má právny/verejný život po roku 2000 (žaloba, rozsudok, dopad) — NIE „začala po 2000" (inak vypadnú Sýkorovci, Fontána, nebankovky).
- **Pilot CZ** (iDNES/Seznam Zprávy/NKÚ), jazyk originál + predgenerovaná EN.
- Cena: digest ~0,20 €, dossier 0,30-0,70 € (DeepSeek priamo).

### Návrhy od verejnosti (inbox)

Verejnosť posiela tip cez SPA `#/navrh` (POST `https://vl-api.milos-niznansky.workers.dev/api/submit`)
alebo GitHub issue šablónu `.github/ISSUE_TEMPLATE/kauza-navrh.md`.
- Úložisko: Worker KV binding **`INBOX`**, kľúč `inbox:<ts>-<hex>`, JSON `{ts, ip, status:"novy", title, country, desc, sources, contact}`; záznamy **vypršia po 180 dňoch**.
- Ochrany: **rate limit 3/hod/IP** (`rate:<ip>`, TTL 3600 s, IP z `cf-connecting-ip`), **honeypot pole `website`** (vyplnené → `{ok:false,error:"spam"}`, nič sa neuloží), validácia title 3-120 / desc 20-1500 / country 2-8 / 3-10 http(s) URL / contact ≤80.
- Týždenný triage:
  `curl -s -H "Authorization: Bearer <ADMIN_TOKEN>" https://vl-api.milos-niznansky.workers.dev/api/inbox`
  (bez `ADMIN_TOKEN` secretu → 503, zlý token → 401).
- Stavy: `novy` → `overuje_sa` → `publikovana` | `zamietnuta` — status sa mení priamo prepísaním KV záznamu.
- Publikácia **iba cez §4 pipeline**; návrh sa **nikdy nezverejňuje priamo do `cases.json` bez validácie**.

## 6. Deploy + verifikácia (po každej zmene)

```bash
cd <repo> && git add -A && git commit -m "<vecne>" && git push origin main
```
- **Cache-bust je SÚČASŤ commitu**: Pages drží staré `app.js`/`cases.json` cez Cloudflare edge. Pri zmene `app.js` alebo `cases.json` zvýš verziu na 3 miestach: `index.html` (`app.js?v=YYYYMMDDx`), `app.js` (`window.__VLV || '...'`) — a incrementuj písmeno (…b → …c).
- Overiť live (po 1-2 min):
```bash
curl -s https://veritaslibera.eu/index.html | grep -o "app.js?v=[0-9a-z]*"   # nová verzia
curl -sI "https://veritaslibera.eu/cases.json?v=<nova>" | grep -i content-length
```
a v browseri: `#/kauzy` súčet kariet, nová karta existuje, EN toggle drží po hard-reload.

## 7. Známe pasti (každá už reálne zabila čas)

- DashScope/qwen content filter — viď sekcia 4.2.
- GitHub Pages: plochá štruktúra; súbor `CNAME` s `veritaslibera.eu` musí ostať.
- `execute_code`/`python -c` bývajú v subagentoch a unattended turnoch odmietnuté — príkazy písať ako súbory a volať `python skript.py`.
- Cesty: natívne nástroje (python/git/curl) na Windows nerozumejú `/c/...` MSYS cestám — použiť `C:/Users/...`.
- `sed` s `#` v patterni (href="#/...") rozstrelí súbor — HTML meniť radšej python re.sub alebo patch nástrojom.
- Testovanie SPA: zmena iba hashu nespôsobí reload — pri testoch meniť `?t=<unikát>` v URL.
- Starý merge-bug (opravený): fixovací regex `January\s+(\d)` + `group(2)` orezal roky („December 2010" → „december 2"). Ak píšeš fix na dátumy, grabuj `\d{4}`.
- Heslo admin panelu bolo verejne v zdrojaku (`admin123`) — panel je stiahnutý z menu; ak ho oživíš, autentizáciu rieš na Workeri, nie v JS.

## 7b. Deploy realita (opravené 19.12.2026, DNS overene)
- Web sluzi GITHUB PAGES (repo NizoNizoX/veritaslibera, branch main) za Cloudflare proxy: DNS A veritaslibera.eu -> 185.199.108.153 (GitHub Pages range), www CNAME na apex. Push na main = Pages build = deploy (~60-90s). `server: cloudflare` header neznamena Workers!
- Workers `veritaslibera` + `veritasliberaweb` su REDUNDANTNE kopie (oba maju git-integraciu na ten isty rep a buildia pri kazdom pushi + pri kazdom PR = 2 zbytocne "Workers Builds" checky). Domena na ne neukazuje. Povolene zmazat oba (aspon odpojit ich Build & deploy integracie); vl-api ostava (API inboxu).
- Validacny PR gate: .github/workflows/validate-card-batch.yml (read-only permissions) — testovaci PR #1 potvrdil: pokazena_batch = 8 errors, zelena = 0.

## 8. Aktualizácia existujúcich kariet

Riadí ju [UPDATE-WORKFLOW.md](UPDATE-WORKFLOW.md) — invariant: staré položky sa nemenia, len append timeline + stav + overeno; diff validácia; schvaľovanie kolektívne raz týždenne.

## 9. Rýchly kontext rozhodnutí (majiteľ, 18.12.2026)

Vlastné dossierly (nie register odkazov) · originálny jazyk + predgenerovaná EN, online strojový preklad až neskôr cez Worker · radar s manuálnym schvaľovaním · po otestovaní SK verzie spustiť CZ · admin cez Worker+KV plánovať pred CZ.

## 10. Kolo3 PL/RO (19.12.2026) + RUNBOOK pre agentové session

- Radar kolo3 = Poľsko (7) + Rumunsko (6): karty v `vk-eu/` (triplet md/en/sk) + sidecare `vk-dates/`.
- Kompletných 9 z 13 (ziobro-fundusz, srebrna-dwie-wieze, microsoft-tariceanu, arafat-smurd,
  pegasus-cba, afera-wizowa, amber-gold, colectiv, georgescu-potra); chýba mafia-paliwowa,
  getback, tel-drum-dragnea, procana.
- **`RUNBOOK-DEEPSEEK.md`** = plný self-contained postup pre samostatnú session na DeepSeek
  (model gate, fact-briefy, mesačné mapy všetkých jazykov archívu, pravidlá, PR vs deploy).
- Jazyková realita archívu: `.md.json` originál v jazyku karty (PL/RO/FR/DE/ES/IT/DA/EN — MT karty po EN,
  BE po FR), `.sk.json` slovenčina, `.en.json` angličtina. Czech=orig jazyk CZ kariet, nie mutácia.

## 11. Voľba modelu pri fan-out (merané 28.12.2026 — kolo6 + kolo7 + sweep 88 behí)

- Lead/orchestrátor: `deepseek-flash` stačí.
- Deti na generovanie kariet (triplet orig/en/sk, schema + parita + anchory): **`deepseek-v4-pro`** —
  kolo6 $0.78, kolo7 $0.79; flash by bol ~$0.21, ale s 2–4× viac opráv (aj pro nechal 2 chyby:
  vymenené polia v `videoUrls` agrokor, riadok osi na konci telekom-nova24tv).
- Deti na sweep (hľadaj + triáž NOCHANGE/DIFF, 9 kariet/dávka): **`deepseek-flash` stačí** ($1.02 → ~$0.26);
  každý DIFF overuje orchestrátor vo zdroji, riziko je len nižšia recall.
- Spolu dnes $3.33; hybrid (sweep na flash) ≈ $2.57; all-flash ≈ $1.41.
- `qwen*`/DashScope nikdy (HTTP 400 data_inspection_failed).
