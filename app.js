// ===================================================================
// Veritas Libera — App (Viacero kauz Edition)
// Single-page application, no dependencies
// ===================================================================

(() => {
  'use strict';

  // ─── State ────────────────────────────────────────────────
  const SUBMIT_API = 'https://vl-api.milos-niznansky.workers.dev/api/submit';

  // ─── Case Data ────────────────────────────────────────────
  // Each case is a self-contained "unified article" with intro, figures, timeline, etc.
  // ─── Data + i18n layer ─────────────────────────────────────
  let CASES_SK = [];
  let CASES_CZ = [];
  let EN_BY_SLUG = {};
  let CZ_EN_BY_SLUG = {};
  let SK_CZ_BY_SLUG = {};
  let CZ_ORIGINALS_BY_SLUG = {}; // Separate from CZ_EN for cz-mode lookup
  let LANG = localStorage.getItem('vl-lang');
  if (LANG === 'cz' || LANG === 'sk_cz') LANG = (LANG === 'cz') ? 'orig' : 'sk'; // legacy migration
  if (LANG !== 'orig' && LANG !== 'en' && LANG !== 'sk') LANG = 'sk';
  const CAT_EN = { 'Politika': 'Politics', 'Korupcia': 'Corruption', 'Organizovaný zločin': 'Organized crime', 'Podsvetie 90. rokov': '1990s underworld', 'Justícia': 'Justice', 'Nevyriešené prípady': 'Unsolved cases', 'Verejné financie': 'Public finances', 'Nebezpečné zbrane': 'Dangerous weapons' };
  
  // All cases (SK originals + CZ dossiers) for combined listing
  let ALL_CASES = [];
  const UI = {
    sk: {
      heroTag: 'Overené fakty. Bez filtru.',
      heroSub: 'Verejný priestor pre overené kauzy s citovanými zdrojmi.<br/>Každé tvrdenie má overiteľný zdroj.',
      ctaCases: '📚 Politické kauzy', ctaAbout: 'ℹ️ O projekte',
      allcases: 'Všetky kauzy', viewAll: 'Zobraziť všetky kauzy →',
      kauzySub: 'Dotazovateľný archív kauz verejného zájmu z celej Európy — politika, korupcia, organizovaný zločin, justícia. Každá kauza má overený dossier a zdroje.',
      searchPh: 'Hľadať kauzu…', filterAll: 'Všetko', read: 'Čítať článok →',
      intro: 'Úvod', figures: 'Kľúčové postavy', timeline: 'Časová os udalostí',
      financial: 'Finančné aspekty', courts: 'Súdne rozhodnutia',
      videos: '🎬 Videá a reportáže na YouTube', videosAudio: '🎬 Audionahrávky na YouTube',
      videosIntro: 'Videozáznamy, reportáže a diskusie ku kauze:',
      videosAudioIntro: 'Originálne nahrávky kauzy dostupné na YouTube:',
      sources: 'Zdroje:', timeline: '📅 Časová os', timeline: 'Časová os', sourcesTitle: '📚 Zdroje a overenie', sourcesNote: 'Kauza spracovaná z uvedených primárnych zdrojov; sporné tvrdenia sú atribúované.', period: 'Obdobie',
      subtitle: 'Kompletný prehľad kauzy — od počiatkov po súčasné súdne rozhodnutia.',
      related: '📌 Ďalšie kauzy', author: 'Autor:', team: 'Kurátorský tím Veritas Libera',
      verified: 'Všetky informácie majú overiteľné zdroje. Posledná aktualizácia: december 2026.',
      nfTitle: 'Stránka nenájdená', nfBody: 'Hľadaná kauza neexistuje alebo bola odstránená.',
      home: '← Domov', about: 'O projekte →', originals: 'Originál: slovenčina · Preklad: strojový (EN)',
      aboutTitle: 'O projekte Veritas Libera',
      aboutLead: 'Dotazovateľný archív európskych kauz verejného zájmu — politika, korupcia, organizovaný zločin, justícia. Každé tvrdenie má zdroj.',
      aboutBody: `
        <div class="about-section">
          <h2>Čo tu nájdete</h2>
          <p>Každá kauza je štruktúrovaný dossier: úvod, kľúčové postavy, časová os, finančné aspekty, súdne rozhodnutia, videá a reportáže a kompletný zoznam zdrojov. Archív pokrýva Európu — <strong>{N} kauz</strong> z krajín {C} je live, ďalšie európske krajiny pribúdajú.</p>
        </div>
        <div class="about-section">
          <h2>Ako overujeme</h2>
          <ul class="about-list">
            <li><strong>Slovenský základ tvorí archív Spisovňa</strong> — overené dossierly citujúce TASR, SITA, SME, Denník N a noviny.sk; české kauzy z iDNES, Seznam Zpráv, Deník N a NKÚ.</li>
            <li><strong>Pre každú krajinu používame domáce quality médiá</strong> a inštitucionálne zdroje (Eurojust, OLAF, EÚ dvor audítorov, národné kontrolné úrady, ICIJ).</li>
            <li><strong>Každý fakt má zdroj</strong> — nič nevymýšľame.</li>
            <li><strong>Prirozená atribúcia</strong> — sporné tvrdenia uvádzame tak, ako ich zdroje: „podľa médií“, „podľa obžaloby“.</li>
            <li><strong>Súdne fakty</strong> pochádzajú z oznámení prokuratúry a rozsudkov, nie z dohadov.</li>
          </ul>
        </div>
        <div class="about-section">
          <h2>Jazyky</h2>
          <p>Každá kauza existuje v troch mutáciách: <strong>Originál</strong> (po slovensky alebo česky, tak ako ju napísali domáce médiá), <strong>English</strong> pre medzinárodného čitateľa a <strong>Slovensky</strong> — referenčná verzia archívu. Preklady sú strojové, predgenerované a označené; voľba jazyka sa pamätá.</p>
        </div>
        <div class="about-section">
          <h2>Smer</h2>
          <p>Archív je európsky projekt: po Slovensku a Česku postupne pribúdajú ďalšie krajiny EÚ. Nové kauzy vyhľadáva radar z inštitucionálnych zdrojov (OLAF, EÚ dvor audítorov, Eurojust, ICIJ) aj z najčítanejších médií danej krajiny; publikujeme len po overení.</p>
        </div>
        <div class="about-section">
          <h2>Podporte archív</h2>
          <p>Veritas Libera je bez reklám, bez plateného prístupu a bez politických sponzorov. Každá kauza stojí hodiny researchu, faktových kontrol a prekladov. Ak vám archív slúži, môžete ho podržať <a href="https://ko-fi.com/veritasliberaeu" target="_blank" rel="noopener">kávou na Ko-fi</a> — podpora nikdy neovplyvňuje obsah.</p>
        </div>
        <div class="about-section">
          <h2>Poznámka</h2>
          <p>Obsah je kurátorovaný — nie je používateľsky generovaný a nejde o právne poradenstvo. Stav faktov: december 2026.</p>
        </div>`,
      homeBtn: 'Domov',
      allCountries: 'Všetky krajiny',
      suggestTitle: 'Navrhnúť kauzu',
      suggestLead: 'Navrhni kauzu na overenie. Nezverejňujeme priamo — každý návrh spracujeme ako kauzu radaru: overíme zdroje a pridáme len preverený dossier.',
      suggestName: 'Názov kauzy',
      suggestCountry: 'Krajina (SK/CZ/EU)',
      suggestDesc: 'Popis (20-1500 znakov)',
      suggestSources: 'Odkazy na zdroje (aspoň 3, jeden na riadok)',
      suggestContact: 'Kontakt (nepovinný)',
      suggestBtn: 'Odoslať návrh',
      suggestOk: 'Ďakujeme, návrh bol prijatý do radu na overenie.',
      suggestErr: 'Návrh sa nepodarilo odoslať — skontroluj polia (min. 3 zdroje).',
      suggestLimit: 'Z tohto pripojenia sú už 3 návrhy v rade — skús neskôr.',
      suggestMissing: 'Chýba alebo je neplatné:', suggestFTitle: 'názov (3-120 znakov)', suggestFCountry: 'krajina (napr. SK)', suggestFDesc: 'popis (min. 20 znakov)', suggestFSources: 'zdroje (min. 3 platné URL)', suggestFContact: 'kontakt'
    },
    en: {
      heroTag: 'Verified facts. No filter.',
      heroSub: 'A public space for verified cases with cited sources.<br/>Every claim has a traceable source.',
      ctaCases: '📚 Political cases', ctaAbout: 'ℹ️ About',
      allcases: 'All cases', viewAll: 'View all cases →',
      kauzySub: 'A queryable archive of European cases of public interest — politics, corruption, organized crime, justice. Every case has a verified dossier and sources.',
      searchPh: 'Search cases…', filterAll: 'All', read: 'Read the case →',
      intro: 'Introduction', figures: 'Key figures', timeline: 'Timeline of events',
      financial: 'Financial aspects', courts: 'Court decisions',
      videos: '🎬 Videos & reports on YouTube', videosAudio: '🎬 Wiretap recordings on YouTube',
      videosIntro: 'Video recordings, reports and discussions about the case:',
      videosAudioIntro: 'Original wiretap recordings of the case available on YouTube:',
      sources: 'Sources:', timeline: 'Timeline', sourcesTitle: '📚 Sources & verification', sourcesNote: 'The case is built from the primary sources listed above; contested claims are attributed.', period: 'Period',
      subtitle: 'A complete overview of the case — from its origins to the current court rulings.',
      related: '📌 More cases', author: 'Author:', team: 'The Veritas Libera curation team',
      verified: 'All information has verifiable sources. Last updated: December 2026.',
      nfTitle: 'Page not found', nfBody: 'The case you are looking for does not exist or was removed.',
      home: '← Home', about: 'About →', originals: 'Original: Slovak · Translation: machine (EN)',
      aboutTitle: 'About Veritas Libera',
      aboutLead: 'A queryable archive of Slovak cases of public interest — politics, corruption, organized crime, justice. Every claim has a source.',
      aboutBody: `
        <div class="about-section">
          <h2>What you will find</h2>
          <p>Each case is a structured dossier: introduction, key figures, timeline, financial aspects, court decisions, videos and coverage, and a full source list. The archive covers Europe — <strong>{N} cases</strong> from {C} are live, more European countries are being added.</p>
        </div>
        <div class="about-section">
          <h2>How we verify</h2>
          <ul class="about-list">
            <li><strong>The Slovak core comes from the Spisovňa archive</strong> — fact-checked dossiers citing TASR, SITA, SME, Denník N and noviny.sk; Czech cases from iDNES, Seznam Zprávy, Deník N and the NKÚ.</li>
            <li><strong>For every country we use domestic quality media</strong> and institutional sources (Eurojust, OLAF, European Court of Auditors, national audit offices, ICIJ).</li>
            <li><strong>Every fact has a source</strong> — we invent nothing.</li>
            <li><strong>Attribution</strong> — contested claims are reported as their sources state them: "according to the media", "according to the prosecution".</li>
            <li><strong>Court facts</strong> come from prosecutor announcements and rulings, not speculation.</li>
          </ul>
        </div>
        <div class="about-section">
          <h2>Languages</h2>
          <p>Every case exists in three mutations: <strong>Original</strong> (Slovak or Czech, as domestic media wrote it), <strong>English</strong> for the international reader, and <strong>Slovak</strong> — the archive's reference version. Translations are machine-generated, pre-computed and labelled; your choice is remembered.</p>
        </div>
        <div class="about-section">
          <h2>Roadmap</h2>
          <p>The archive is a European project: after Slovakia and Czechia, further EU countries are being added. New cases are found by a radar built on institutional sources (OLAF, European Court of Auditors, Eurojust, ICIJ) and the most-read media of each country; we publish only after verification.</p>
        </div>
        <div class="about-section">
          <h2>Support the archive</h2>
          <p>Veritas Libera runs without ads, paywalls or political sponsors. Every case costs hours of research, fact-checking and translation. If the archive is useful to you, you can keep it going with <a href="https://ko-fi.com/veritasliberaeu" target="_blank" rel="noopener">a coffee on Ko-fi</a> — support never influences content.</p>
        </div>
        <div class="about-section">
          <h2>Note</h2>
          <p>Content is curated — not user-generated — and is not legal advice. Facts as of: December 2026.</p>
        </div>`,
      homeBtn: 'Home',
      allCountries: 'All countries',
      suggestTitle: 'Suggest a case',
      suggestLead: 'Suggest a case for verification. We do not publish submissions directly — every suggestion goes through the radar process: we verify the sources and add only a verified dossier.',
      suggestName: 'Case title',
      suggestCountry: 'Country (SK/CZ/EU)',
      suggestDesc: 'Description (20-1500 characters)',
      suggestSources: 'Source links (at least 3, one per line)',
      suggestContact: 'Contact (optional)',
      suggestBtn: 'Send suggestion',
      suggestOk: 'Thank you, your suggestion has been queued for verification.',
      suggestErr: 'The suggestion could not be sent — check the fields (min. 3 sources).',
      suggestLimit: 'There are already 3 suggestions queued from this connection — try again later.',
      suggestMissing: 'Missing or invalid:', suggestFTitle: 'title (3-120 chars)', suggestFCountry: 'country (e.g. SK)', suggestFDesc: 'description (min. 20 chars)', suggestFSources: 'sources (min. 3 valid URLs)', suggestFContact: 'contact'
    },
    cz: {
      heroTag: 'Ověřená fakta. Bez filtru.',
      heroSub: 'Veřejný prostor pro ověřené kauzy s citovanými zdroji.<br/>Každé tvrzení má dohledatelný zdroj.',
      ctaCases: '📚 Politické kauzy', ctaAbout: 'ℹ️ O projektu',
      allcases: 'Všechny kauzy', viewAll: 'Zobrazit všechny kauzy →',
      kauzySub: 'Dotazovatelný archiv kauz veřejného zájmu z celé Evropy — politika, korupce, organizovaný zločin, justice. Každá kauza má ověřený dossier a zdroje.',
      searchPh: 'Hledat kauzu…', filterAll: 'Vše', read: 'Číst článek →',
      intro: 'Úvod', figures: 'Klíčové postavy', timeline: 'Časová osa událostí',
      financial: 'Finanční aspekty', courts: 'Soudní rozhodnutí',
      videos: '🎬 Videa a reportáže na YouTube', videosAudio: '🎬 Odposlechy na YouTube',
      videosIntro: 'Videozáznamy, reportáže a diskuse k kauze:',
      videosAudioIntro: 'Původní nahrávky kauzy dostupné na YouTube:',
      sources: 'Zdroje:', timeline: 'Časová os', sourcesTitle: '📚 Zdroje a ověření', sourcesNote: 'Kauza je zpracována z uvedených primárních zdrojů; sporná tvrzení jsou atribována.', period: 'Období',
      subtitle: 'Kompletní přehled kauzy — od počátků po současná soudní rozhodnutí.',
      related: '📌 Další kauzy', author: 'Autor:', team: 'Kátorský tým Veritas Libera',
      verified: 'Všechny informace mají dohledatelné zdroje. Aktualizace: prosinec 2026.',
      nfTitle: 'Stránka nenalezena', nfBody: 'Hledaná kauza neexistuje nebo byla odstraněna.',
      home: '← Domů', about: 'O projektu →', originals: 'Originál: slovenčina/čeština · Překlad: strojový',
      aboutTitle: 'O projektu Veritas Libera',
      aboutLead: 'Dotazovatelný archiv kauz veřejného zájmu — politika, korupce, organizovaný zločin, justice. Každé tvrzení má zdroj.',
      aboutBody: `
        <div class="about-section">
          <h2>Co tu najdete</h2>
          <p>Každá kauza je strukturovaný dossier: úvod, klíčové postavy, časová osa, finanční aspekty, soudní rozhodnutí, videa a reportáže a kompletní seznam zdrojů. Archiv pokrývá Evropu — aktuálně <strong>{N} kauz</strong> ze zemí {C}, další evropské země přibývají.</p>
        </div>
        <div class="about-section">
          <h2>Jak ověřujeme</h2>
          <ul class="about-list">
            <li><strong>Slovenský základ tvoří archiv Spisovňa</strong> — ověřené dossierly citující TASR, SITA, SME, Denník N a noviny.sk; české kauzy z iDNES, Seznam Zpráv, Deník N a NKÚ.</li>
            <li><strong>Pro každou zemi používáme domácí quality média</strong> a institucionální zdroje (Eurojust, OLAF, Evropský účetní dvůr, nejvyšší kontrolní úřady, ICIJ).</li></li>
            <li><strong>Každý fakt má zdroj</strong> — nic nevymýšlíme; sporná tvrzení uvádíme tak, jak je zdroj uvádí: „podle médií“, „podle žaloby“.</li>
            <li><strong>Soudní fakta</strong> pocházejí z oznámení státních zastupitelství a rozsudků.</li>
          </ul>
        </div>
        <div class="about-section">
          <h2>Jazyky</h2>
          <p>Každá kauza existuje ve třech mutacích: <strong>Originál</strong> (slovensky nebo česky, jak ji napsala domácí média), <strong>English</strong> pro mezinárodního čtenáře a <strong>Slovensky</strong> — referenční verze archivu. Překlady jsou strojové, předgenerované a označené; volba jazyka se pamatuje.</p>
        </div>
        <div class="about-section">
          <h2>Podpořte archiv</h2>
          <p>Veritas Libera běží bez reklam, placeného přístupu a politických sponzorů. Každá kauza stojí hodiny rešerší, ověřování a překladů. Pokud vám archiv slouží, můžete ho podpořit <a href="https://ko-fi.com/veritasliberaeu" target="_blank" rel="noopener"> kávou na Ko-fi</a> — podpora nikdy neovlivňuje obsah.</p>
        </div>
        <div class="about-section">
          <h2>Poznámka</h2>
          <p>Obsah je kurátorovaný — není uživatelsky generovaný a nejde o právní poradenství. Stav faktů: prosinec 2026.</p>
        </div>`,
      homeBtn: 'Domů',
      allCountries: 'Všechny země',
      suggestTitle: 'Navrhnout kauzu',
      suggestLead: 'Navrhněte kauzu k ověření. Nezveřejňujeme přímo — každý návrh zpracujeme jako kauzu radaru: ověříme zdroje a přidáme jen prověřený dossier.',
      suggestName: 'Název kauzy', suggestCountry: 'Země (SK/CZ/EU)',
      suggestDesc: 'Popis (20-1500 znaků)', suggestSources: 'Odkazy na zdroje (alespoň 3, jeden na řádek)',
      suggestContact: 'Kontakt (nepovinný)', suggestBtn: 'Odeslat návrh',
      suggestOk: 'Děkujeme, návrh byl přijat do fronty na ověření.',
      suggestErr: 'Návrh se nepodařilo odeslat — zkontrolujte pole (min. 3 zdroje).',
      suggestLimit: 'Z tohoto připojení jsou už 3 návrhy ve frontě — zkuste to později.',
      suggestMissing: 'Chybí nebo je neplatné:', suggestFTitle: 'název (3-120 znaků)', suggestFCountry: 'země (např. SK)', suggestFDesc: 'popis (min. 20 znaků)', suggestFSources: 'zdroje (min. 3 platné URL)', suggestFContact: 'kontakt'
    }
  };
  
  // Get the actual case data for current language
  function langCase(c) {
    if (LANG === 'en') return EN_BY_SLUG[c.slug] || CZ_EN_BY_SLUG[c.slug] || c;
    if (LANG === 'sk') return SK_CZ_BY_SLUG[c.slug] || c;
    return c; // orig: each case in its own language
  }

  const CAT_CZ = { 'Politika': 'Politika', 'Korupcia': 'Korupce', 'Organizovaný zločin': 'Organizovaný zločin', 'Podsvetie 90. rokov': 'Podsvětí 90. let', 'Justícia': 'Justice', 'Nevyriešené prípady': 'Neobjasněné případy', 'Verejné financie': 'Veřejné finance', 'Nebezpečné zbrane': 'Nebezpečné zbraně' };
  function catLabel(cat) {
    if (LANG === 'en') return CAT_EN[cat] || cat;
    return cat;
  }
  
  // Translation lookup helper
  function t(k) { return (UI[LANG] && UI[LANG][k]) || UI.sk[k]; }
  const COUNTRY_LANG = { CZ: 'cz', SK: 'sk', FR: 'fr', BE: 'fr', DE: 'de', AT: 'de', IT: 'it', ES: 'es', DK: 'da', MT: 'en', MD: 'en', PL: 'pl', RO: 'ro', HR: 'hr', SI: 'sl', EL: 'el', PT: 'pt', IE: 'en', LU: 'en' };
  function renderTimelinePage() {
    const app = document.getElementById('app');
    const T = { sk: { title: 'Časová os všetkých kauz', sub: 'Kľúčové míľniky a súdne rozhodnutia naprieč archívom. Filtruj podľa roka a mesiaca.', year: 'Rok', month: 'Mesiac', allMonths: 'všetky mesiace', allYears: 'všetky roky', keyOnly: 'len kľúčové míľniky', courtsTag: 'súd' },
                en: { title: 'Timeline of all cases', sub: 'Key milestones and court rulings across the archive. Filter by year and month.', year: 'Year', month: 'Month', allMonths: 'all months', allYears: 'all years', keyOnly: 'key milestones only', courtsTag: 'court' },
                cz: { title: 'Časová osa všech kauz', sub: 'Klíčové milníky a soudní rozhodnutí napříč archívem.', year: 'Rok', month: 'Měsíc', allMonths: 'všechny měsíce', allYears: 'všechny roky', keyOnly: 'jen klíčové milníky', courtsTag: 'soud' } };
    const ui = T[LANG] || T.sk;
    const MONTHS = ['január','február','marec','apríl','máj','jún','júl','august','september','október','november','december'];
    ensureVLIndex();
    const state = { y: 'all', m: 'all', k: false };
    const TITLE_BY_SLUG = {}; ALL_CASES.map(langCase).forEach(c => { TITLE_BY_SLUG[c.slug] = c.title; });
    const draw = () => {
      if (!VL_INDEX) { document.getElementById('tl-body').innerHTML = '<p class="text-muted">…</p>'; return; }
      let ev = VL_INDEX.events.filter(e => e.d);
      if (state.y !== 'all') ev = ev.filter(e => e.d.slice(0, 4) === state.y);
      if (state.m !== 'all') ev = ev.filter(e => e.d.length >= 7 && (e.d + '-00').slice(5, 7) === state.m);
      if (state.k) ev = ev.filter(e => e.k);
      const years = [...new Set(VL_INDEX.events.filter(e => e.d).map(e => e.d.slice(0, 4)))].sort().reverse();
      document.getElementById('tl-filters').innerHTML =
        `<select id="tl-y" class="search-box small-select"><option value="all">${ui.allYears}</option>` + years.map(y => `<option ${state.y === y ? 'selected' : ''}>${y}</option>`).join('') + `</select>` +
        `<select id="tl-m" class="search-box small-select"><option value="all">${ui.allMonths}</option>` + MONTHS.map((n, i) => `<option value="${String(i + 1).padStart(2, '0')}" ${state.m === String(i + 1).padStart(2, '0') ? 'selected' : ''}>${n}</option>`).join('') + `</select>` +
        `<label class="tl-key"><input type="checkbox" ${state.k ? 'checked' : ''}/> ${ui.keyOnly}</label>`;
      document.getElementById('tl-y').onchange = e => { state.y = e.target.value; draw(); };
      document.getElementById('tl-m').onchange = e => { state.m = e.target.value; draw(); };
      document.querySelector('#tl-filters .tl-key input').onchange = e => { state.k = e.target.checked; draw(); };
      document.getElementById('tl-count').textContent = ev.length + ' záznamov';
      document.getElementById('tl-body').innerHTML = ev.slice(0, 300).map(e => {
        const dt = e.d.length === 4 ? e.d : e.d.length === 7 ? e.d.slice(0, 4) + ' ' + MONTHS[+e.d.slice(5, 7) - 1] : (+e.d.slice(8, 10)) + '. ' + MONTHS[+e.d.slice(5, 7) - 1] + ' ' + e.d.slice(0, 4);
        return `<div class="tl-row${e.k ? ' key' : ''}"><span class="tl-date">${dt}</span><span class="tl-txt">${e.t}${e.court ? ' <em class="tl-tag">' + ui.courtsTag + '</em>' : ''}</span><a class="tl-link" href="#/kauzy/${e.c}">${(FLAGS[e.y] || '') + ' ' + (TITLE_BY_SLUG[e.c] || e.c)}</a></div>`;
      }).join('') || '<p class="text-muted">Žiadne záznamy.</p>';
    };
    app.innerHTML = `
      <div class="page">
        <div class="about-hero">
          <h1 class="heading-xl">📅 ${ui.title}</h1>
          <p class="hero-subtitle">${ui.sub}</p>
        </div>
        <div class="filter-bar" id="tl-filters"></div>
        <p class="text-small kauzy-count" id="tl-count"></p>
        <div id="tl-body"></div>
        <p class="text-small mt-1"><a href="#/kauzy">← ${ui.title === 'Časová os všetkých kauz' ? 'Späť na kauzy' : '←'}</a></p>
      </div>`;
    draw();
  }

  const UI_EXTRA = {
    fr: { intro: 'Introduction', figures: 'Personnages clés', timeline: 'Chronologie', financial: 'Aspects financiers', courts: 'Décisions de justice', videos: '🎬 Vidéos et reportages (YouTube)', videosAudio: '🎬 Enregistrements (YouTube)', videosIntro: 'Enregistrements vidéo, reportages et débats sur l’affaire :', videosAudioIntro: 'Enregistrements originaux de l’affaire disponibles sur YouTube :', sources: 'Sources :', sourcesTitle: '📚 Sources et vérification', sourcesNote: 'Le dossier est établi à partir des sources primaires citées ; les affirmations contestées sont attribuées.', period: 'Période', related: '📌 Autres affaires', subtitle: 'Vue complète de l’affaire — des origines aux décisions de justice actuelles.' },
    de: { intro: 'Einführung', figures: 'Schlüsselfiguren', timeline: 'Zeitleiste', financial: 'Finanzielle Aspekte', courts: 'Gerichtsentscheidungen', videos: '🎬 Videos und Berichte (YouTube)', videosAudio: '🎬 Mitschnitte (YouTube)', videosIntro: 'Videoaufnahmen, Berichte und Diskussionen zum Fall:', videosAudioIntro: 'Originalaufnahmen des Falls auf YouTube:', sources: 'Quellen:', sourcesTitle: '📚 Quellen und Überprüfung', sourcesNote: 'Der Fall basiert auf den genannten Primärquellen; strittige Aussagen sind zugeschrieben.', period: 'Zeitraum', related: '📌 Weitere Fälle', subtitle: 'Kompletter Überblick — von den Anfängen bis zu den aktuellen Gerichtsentscheidungen.' },
    it: { intro: 'Introduzione', figures: 'Protagonisti', timeline: 'Cronologia', financial: 'Aspetti finanziari', courts: 'Sentenze', videos: '🎬 Video e reportage (YouTube)', videosAudio: '🎬 Registrazioni (YouTube)', videosIntro: 'Video, reportage e discussioni sul caso:', videosAudioIntro: 'Registrazioni originali del caso disponibili su YouTube:', sources: 'Fonti:', sourcesTitle: '📚 Fonti e verifica', sourcesNote: 'Il caso è costruito sulle fonti primarie citate; le affermazioni controverse sono attribuite.', period: 'Periodo', related: '📌 Altri casi', subtitle: 'Panoramica completa del caso — dalle origini alle attuali sentenze.' },
    es: { intro: 'Introducción', figures: 'Figuras clave', timeline: 'Cronología', financial: 'Aspectos financieros', courts: 'Sentencias', videos: '🎬 Vídeos y reportajes (YouTube)', videosAudio: '🎬 Grabaciones (YouTube)', videosIntro: 'Vídeos, reportajes y debates sobre el caso:', videosAudioIntro: 'Grabaciones originales del caso disponibles en YouTube:', sources: 'Fuentes:', sourcesTitle: '📚 Fuentes y verificación', sourcesNote: 'El caso se construye a partir de las fuentes primarias citadas; las afirmaciones controvertidas se atribuyen.', period: 'Periodo', related: '📌 Otros casos', subtitle: 'Visión completa del caso — desde los orígenes hasta las sentencias actuales.' },
    da: { intro: 'Introduction', figures: 'Nøglepersoner', timeline: 'Tidslinje', financial: 'Økonomiske aspekter', courts: 'Domme', videos: '🎬 Videoer og reportager (YouTube)', videosAudio: '🎬 Optagelser (YouTube)', videosIntro: 'Videooptagelser, reportager og debat om sagen:', videosAudioIntro: 'Originale optagelser fra sagen på YouTube:', sources: 'Kilder:', sourcesTitle: '📚 Kilder og verifikation', sourcesNote: 'Sagen er bygget på de nævnte primærkilder; omtvistede påstande er tillagt.', period: 'Periode', related: '📌 Andre sager', subtitle: 'Fuld oversigt over sagen — fra start til de nuværende domme.' },
    ro: { intro: 'Introducere', figures: 'Personaje cheie', timeline: 'Cronologie', financial: 'Aspecte financiare', courts: 'Hotărâri judecătorești', videos: '🎬 Video și reportaje (YouTube)', videosAudio: '🎬 Înregistrări (YouTube)', videosIntro: 'Înregistrări video, reportaje și dezbateri despre caz:', videosAudioIntro: 'Înregistrări originale ale cazului disponibile pe YouTube:', sources: 'Surse:', sourcesTitle: '📚 Surse și verificare', sourcesNote: 'Dosarul se bazează pe sursele primare citate; afirmațiile contestate sunt atribuite.', period: 'Perioadă', related: '📌 Alte cazuri', subtitle: 'Privire de ansamblu completă — de la origini până la deciziile judecătorești actuale.' },
    pl: { intro: 'Wstęp', figures: 'Kluczowe postacie', timeline: 'Oś czasu', financial: 'Aspekty finansowe', courts: 'Wyroki sądów', videos: '🎬 Filmy i reportaże (YouTube)', videosAudio: '🎬 Nagrania (YouTube)', videosIntro: 'Nagrania wideo, reportaże i dyskusje o sprawie:', videosAudioIntro: 'Oryginalne nagrania sprawy na YouTube:', sources: 'Źródła:', sourcesTitle: '📚 Źródła i weryfikacja', sourcesNote: 'Sprawa oparta na cytowanych źródłach pierwotnych; kontrowersyjne tezy są przypisywane.', period: 'Okres', related: '📌 Inne sprawy', subtitle: 'Pełny przegląd sprawy — od początków do obecnych wyroków.' },
    hr: { intro: 'Uvod', figures: 'Ključne osobe', timeline: 'Vremenska crta', financial: 'Financijski aspekti', courts: 'Sudbene odluke', videos: '🎬 Videozapisi i reportaže (YouTube)', videosAudio: '🎬 Snimke (YouTube)', videosIntro: 'Videozapisi, reportaže i rasprave o slučaju:', videosAudioIntro: 'Izvorne snimke slučaja dostupne na YouTubeu:', sources: 'Izvori:', sourcesTitle: '📚 Izvori i provjera', sourcesNote: 'Slučaj je obrađen prema navedenim primarnim izvorima; sporne tvrdnje su pripisane.', period: 'Razdoblje', related: '📌 Druge istrage', subtitle: 'Cjelovit pregled slučaja — od početka do aktualnih sudskih odluka.' },
    sl: { intro: 'Uvod', figures: 'Ključne osebe', timeline: 'Časovnica', financial: 'Finančni vidiki', courts: 'Sodne odločbe', videos: '🎬 Videoposnetki in reportaže (YouTube)', videosAudio: '🎬 Posnetki (YouTube)', videosIntro: 'Videoposnetki, reportaže in razprave o zadevi:', videosAudioIntro: 'Izvirni posnetki zadeve na YouTubeu:', sources: 'Viri:', sourcesTitle: '📚 Viri in preverjanje', sourcesNote: 'Zadeva je obdelana po navedenih primarnih virih; sporne trditve so pripisane.', period: 'Obdobje', related: '📌 Druge preiskave', subtitle: 'Celovit pregled zadeve — od začetkov do aktualnih sodnih odločb.' },
    el: { intro: 'Εισαγωγή', figures: 'Βασικά πρόσωπα', timeline: 'Χρονολόγιο', financial: 'Οικονομικές πτυχές', courts: 'Δικαστικές αποφάσεις', videos: '🎬 Βίντεο και ρεπορτάζ (YouTube)', videosAudio: '🎬 Ηχογραφήσεις (YouTube)', videosIntro: 'Βίντεο, ρεπορτάζ και συζητήσεις για την υπόθεση:', videosAudioIntro: 'Αυθεντικές ηχογραφήσεις της υπόθεσης στο YouTube:', sources: 'Πηγές:', sourcesTitle: '📚 Πηγές και επαλήθευση', sourcesNote: 'Η υπόθεση βασίζεται στις αναφερόμενες πρωτογενείς πηγές· οι αμφισβητούμενοι ισχυρισμοί αποδίδονται.', period: 'Περίοδος', related: '📌 Άλλες υποθέσεις', subtitle: 'Πλήρης επισκόπηση της υπόθεσης — από την αρχή έως τις τρέχουσες δικαστικές αποφάσεις.' },
    pt: { intro: 'Introdução', figures: 'Figuras-chave', timeline: 'Cronologia', financial: 'Aspetos financeiros', courts: 'Decisões judiciais', videos: '🎬 Vídeos e reportagens (YouTube)', videosAudio: '🎬 Gravações (YouTube)', videosIntro: 'Vídeos, reportagens e debates sobre o caso:', videosAudioIntro: 'Gravações originais do caso disponíveis no YouTube:', sources: 'Fontes:', sourcesTitle: '📚 Fontes e verificação', sourcesNote: 'Caso elaborado a partir das fontes primárias citadas; as alegações controversas são atribuídas.', period: 'Período', related: '📌 Outros casos', subtitle: 'Visão completa do caso — das origens às decisões judiciais atuais.' },
  };
  function artMode(c) { return LANG === 'orig' ? (COUNTRY_LANG[(c && c.country) || 'SK'] || 'sk') : LANG; }
  function ta(k, c) { const m = artMode(c); return (UI[m] && UI[m][k]) || (UI_EXTRA[m] && UI_EXTRA[m][k]) || UI.sk[k]; }
  const OVERENO_L = { sk: 'Naposledy overené:', en: 'Last verified:', cs: 'Naposledy ověřeno:', de: 'Zuletzt geprüft:', fr: 'Dernière vérification :', it: 'Ultima verifica:', es: 'Última verificación:', da: 'Sidst verificeret:', ro: 'Ultima verificare:', pl: 'Ostatnia weryfikacja:', hr: 'Posljednja provjera:', sl: 'Nazadnje preverjeno:', el: 'Τελευταία επαλήθευση:', pt: 'Última verificação:' };
  function fmtOvereno(iso, lang) {
    if (!iso || String(iso).length < 10) return '';
    const d = +String(iso).slice(8, 10), m = +String(iso).slice(5, 7), y = String(iso).slice(0, 4);
    const SKM = ['januára','februára','marca','apríla','mája','júna','júla','augusta','septembra','októbra','novembra','decembra'];
    const CZM = ['ledna','února','března','dubna','května','června','července','srpna','září','října','listopadu','prosince'];
    const ENM = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    if (!m || m < 1 || m > 12) return String(iso);
    if (lang === 'sk') return d + '. ' + SKM[m - 1] + ' ' + y;
    if (lang === 'cs') return d + '. ' + CZM[m - 1] + ' ' + y;
    const HRM = ['siječnja','veljače','ožujka','travnja','svibnja','lipnja','srpnja','kolovoza','rujna','listopada','studenoga','prosinca'];
    const SLM = ['januarja','februarja','marca','aprila','maja','junija','julija','avgusta','septembra','oktobra','novembra','decembra'];
    const ELM = ['Ιανουαρίου','Φεβρουαρίου','Μαρτίου','Απριλίου','Μαΐου','Ιουνίου','Ιουλίου','Αυγούστου','Σεπτεμβρίου','Οκτωβρίου','Νοεμβρίου','Δεκεμβρίου'];
    const PTM = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
    if (lang === 'hr') return d + '. ' + HRM[m - 1] + ' ' + y;
    if (lang === 'sl') return d + '. ' + SLM[m - 1] + ' ' + y;
    if (lang === 'el') return d + ' ' + ELM[m - 1] + ' ' + y;
    if (lang === 'pt') return d + ' de ' + PTM[m - 1] + ' de ' + y;
    return d + ' ' + ENM[m - 1] + ' ' + y;
  }
  function overenoNote(c) {
    if (!c || !c.overeno) return '';
    const m = artMode(c);
    return ' ' + (OVERENO_L[m] || OVERENO_L.en) + ' ' + fmtOvereno(c.overeno, m) + '.';
  }
  
  // Czech/English UI snippets for case-level display
  const LABELS = {
    cz: { intro: 'Úvod', figures: 'Figury', timeline: 'Časová osa', financial: 'Finanční stránky', courts: 'Soudní procesy', sources: 'Zdroje', videos: 'Videa a záznamy', related: 'Související kauzy' },
    en: { intro: 'Introduction', figures: 'Key Figures', timeline: 'Timeline', financial: 'Financial Trail', courts: 'Court Proceedings', sources: 'Sources', videos: 'Videos & Recordings', related: 'Related Cases' },
    sk: { intro: 'Úvod', figures: 'Kľúčové figúry', timeline: 'Časová os', financial: 'Finančné stopy', courts: 'Sudné konania', sources: 'Zdroje', videos: 'Videá a nahrávky', related: 'Súvisiace kauzy' }
  };
  
  function lbl(k) { return (LABELS[LANG] && LABELS[LANG][k]) || LABELS.sk[k]; }
  

  async function loadDB() {
    try {
      const r = await fetch('cases.json?v=' + (window.__VLV || '20261229a'));
      const j = await r.json();
      
      // Load Slovak originals
      CASES_SK = j.sk || [];
      EN_BY_SLUG = {};
      (j.en || []).forEach(c => { EN_BY_SLUG[c.slug] = c; });
      
      // Load Czech originals
      CASES_CZ = [...(j.cz || []), ...(j.hu || []), ...(j.eu || [])];
      CZ_EN_BY_SLUG = {};
      SK_CZ_BY_SLUG = {};
      CZ_ORIGINALS_BY_SLUG = {};
      if (j.cz) {
        (j.cz || []).forEach(c => { 
          CZ_ORIGINALS_BY_SLUG[c.slug] = c;
        });
      }
      (j.sk_cz || []).forEach(c => { SK_CZ_BY_SLUG[c.slug] = c; });
      (j.sk_hu || []).forEach(c => { SK_CZ_BY_SLUG[c.slug] = c; });
      (j.sk_eu || []).forEach(c => { SK_CZ_BY_SLUG[c.slug] = c; });

      // Build CZ->EN map from EN dictionary (cases with country=CZ)
      if (j.en) {
        (j.en || []).forEach(c => {
          if (c.country && c.country !== 'SK' && c.slug) {
            CZ_EN_BY_SLUG[c.slug] = c;
          }
        });
      }
      
      // Build combined list: all SK cases + all CZ cases
      ALL_CASES = [...CASES_SK, ...CASES_CZ];
    } catch (e) { console.warn('cases.json load failed', e); }
  }
  function updateLangBtn() {
    const sel = document.getElementById('lang-select');
    if (sel) sel.value = LANG;
  }
  function setLang(l) {
    LANG = l; localStorage.setItem('vl-lang', l); updateLangBtn(); handleRoute();
  }
  const IDX = { cat: null, q: '', country: null, page: 1 };
  const PAGE_SIZE = 10;
  var FLAGS = { SK: '🇸🇰', CZ: '🇨🇿', DE: '🇩🇪', PL: '🇵🇱', IT: '🇮🇹', ES: '🇪🇸', FR: '🇫🇷', HU: '🇭🇺', AT: '🇦🇹', RO: '🇷🇴', BG: '🇧🇬', GR: '🇬🇷', PT: '🇵🇹', NL: '🇳🇱', BE: '🇧🇪', EU: '🇪🇺', DK: '🇩🇰', MT: '🇲🇹', MD: '🇲🇩', LV: '🇱🇻' }
  let VL_INDEX = null, VL_INDEX_BEGUN = false, IDX_MAP = null;
  function ensureVLIndex() {
    if (VL_INDEX_BEGUN) return; VL_INDEX_BEGUN = true;
    fetch('index.json?v=20261218b').then(r => r.json()).then(d => {
      VL_INDEX = d; IDX_MAP = new Map(d.full.map(f => [f.c, f.b])); renderKauzyIndex();
    }).catch(() => { VL_INDEX_BEGUN = false; });
  }
  function scoreTokens(slug, toks) {
    const b = IDX_MAP && IDX_MAP.get(slug); if (!b) return -1;
    let sc = 0;
    for (const t of toks) {
      let i = -1, n = 0;
      while ((i = b.indexOf(t, i + 1)) !== -1) { n++; if (n > 99) break; }
      if (!n) return -1;
      sc += n;
    }
    return sc;
  }
  window.vlFilter = function (cat) { IDX.cat = (cat === '__all__' || IDX.cat === cat) ? null : cat; IDX.page = 1; renderKauzyIndex(); };
  window.vlCountry = function (code) { IDX.country = (code === '__all__' || IDX.country === code) ? null : code; IDX.cat = null; IDX.page = 1; renderKauzyIndex(); };
  window.vlSearch = function (q) { IDX.q = q; IDX.page = 1; const s = document.activeElement; renderKauzyIndex(); if (s && s.id === 'kauza-search') { const el = document.getElementById('kauza-search'); el.focus(); el.setSelectionStart ? el.setSelectionStart(q.length) : el.setSelectionRange(q.length, q.length); } };
  // ───────────────────────────────────────────────────────────


  // ─── Router ───────────────────────────────────────────────
  function handleRoute() {
    const hash = window.location.hash || '#/';
    if (hash !== handleRoute.lastHash) {
      window.scrollTo(0, 0);
      handleRoute.lastHash = hash;
      handleRoute.navTs = Date.now();
      [40, 150, 400, 900].forEach(ms => setTimeout(() => {
        if (handleRoute.navTs && window.scrollY > 10) window.scrollTo(0, 0);
      }, ms));
    }
    
    if (hash === '#/inbox') {
      renderInboxPage();
    } else if (hash === '/kauzy' || hash === '#/kauzy' || hash === '#/' || hash === '' || hash === '#') {
      renderKauzyIndex();
    } else if (hash.startsWith('#/kauzy/')) {
      renderCaseArticle(hash);
    } else if (hash === '#/about') {
      renderAboutPage();
    } else if (hash === '#/soukromie') {
      renderPrivacyPage();
    } else if (hash === '#/cas') {
      renderTimelinePage();
    } else if (hash === '#/navrh') {
      renderSuggestPage();
    } else {
      renderHomePage();
    }
    
    updateNav();
  }

  function updateNav() {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.setAttribute('aria-current', 'false');
      if (link.dataset.route === currentHash()) {
        link.setAttribute('aria-current', 'true');
      }
    });
  }

  function currentHash() {
    return window.location.hash || '#/';
  }

  // ─── Helper: build article HTML ──────────────────────────
  function buildArticleHTML(caseData, showVideos) {
    const cs = caseData.sections;
    const vids = cs.videoUrls || (caseData.videoUrls || []);
    let html = '';

    // Intro
    html += `<section class="article-section fade-in-up"><h2 class="heading-md">${ta('intro', caseData)}</h2>${cs.intro}</section>`;

    // Figures
    html += `<section class="article-section fade-in-up"><h2 class="heading-md">${ta('figures', caseData)}</h2><ul class="article-list">${cs.figures.map(f => `<li><strong>${f[0]}</strong> — ${f[1]}</li>`).join('')}</ul></section>`;

    // Timeline
    html += `<section class="article-section fade-in-up"><h2 class="heading-md">${ta('timeline', caseData)}</h2><div class="timeline">${cs.timeline.map(t => {
      const hlClass = t[2] ? ' highlight' : '';
      return `<div class="timeline-item${hlClass}"><div class="timeline-date">${t[0]}</div><p>${t[1]}</p></div>`;
    }).join('')}</div></section>`;

    // Financial
    if (cs.financial && cs.financial.length > 0) {
      html += `<section class="article-section fade-in-up"><h2 class="heading-md">${ta('financial', caseData)}</h2><ul class="article-list">${cs.financial.map(f => `<li>${f}</li>`).join('')}</ul></section>`;
    }

    // Court decisions
    if (cs.courts && cs.courts.length > 0) {
      html += `<section class="article-section fade-in-up"><h2 class="heading-md">${ta('courts', caseData)}</h2><ul class="article-list">${cs.courts.map(c => `<li><strong>${c[0]}:</strong> ${c[1]}</li>`).join('')}</ul></section>`;
    }

    // Videos (all cases with videoUrls)
    if (showVideos && vids.length > 0) {
      html += `<section class="article-section fade-in-up"><h2 class="heading-md">${['gorila','kauza-gorila'].includes(caseData.slug) ? ta('videosAudio', caseData) : ta('videos', caseData)}</h2><p>${['gorila','kauza-gorila'].includes(caseData.slug) ? ta('videosAudioIntro', caseData) : ta('videosIntro', caseData)}</p><div class="video-grid">${vids.map(v => `<div class="video-card"><iframe width="100%" height="315" src="https://www.youtube-nocookie.com/embed/${v[0]}" title="${v[1]}" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe><h3>${v[1]}</h3><p class="text-small">${v[2]}</p><a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener">Original →</a></div>`).join('')}</div></section>`;
    }

      // ── Sources section (parsed anchors, styled list) ──
    const anchors = (cs.sources_intro || '').match(/<a[^>]*>[\s\S]*?<\/a>/g) || [];
    if (anchors.length) {
      html += `<section class="article-section fade-in-up sources-section"><h2 class="heading-md">${ta('sourcesTitle', caseData)}</h2><ul class="sources-list">` +
        anchors.map(a => `<li>${a}</li>`).join('') +
        `</ul><p class="text-small text-muted">${ta('sourcesNote', caseData)}${overenoNote(caseData)}</p></section>`;
    }
  return html;
  }

  // ─── Render Homepage ─────────────────────────────────────
  function renderHomePage() {
    const app = document.getElementById('app');
    const featuredCases = ALL_CASES.slice(0, 4).map(langCase).map(c => 
      `<div class="case-preview-card" data-go="#/kauzy/${c.slug}">
        <span class="case-emoji">${c.emoji}</span>
        <h3>${c.title}</h3>
        <p>${c.desc.substring(0, 120)}…</p>
        <span class="case-period">${c.period} →</span>
      </div>`
    ).join('');
    
    app.innerHTML = `
      <div class="page hero">
        <h1 class="heading-xl fade-in-up">
          <span class="highlight-green">Veritas Libera</span><br/>
          ${t('heroTag')}
        </h1>
        <p class="hero-subtitle fade-in-up fade-in-up-delay-1">
          ${t('heroSub')}
        </p>
        <div class="cta-row justify-center fade-in-up fade-in-up-delay-2">
          <a href="#/kauzy" class="btn btn-primary">${t('ctaCases')}</a>
          <a href="#/about" class="btn btn-secondary">${t('ctaAbout')}</a>
        </div>
        
        <section class="section-gap">
          <h2 class="heading-md tc">${t('allcases')}</h2>
          <div class="features-grid">
            ${featuredCases}
          </div>
          <div class="tc mt-15">
            <a href="#/kauzy" class="btn btn-secondary">${t('viewAll')}</a>
          </div>
        </section>
      </div>
    `;
  }

  // ─── Render Kauzy Index ──────────────────────────────────
  function renderKauzyIndex() {
    const app = document.getElementById('app');
    
    // Count by country
    const CC = {};
    ALL_CASES.forEach(c => { const k = c.country || 'SK'; CC[k] = (CC[k] || 0) + 1; });
    const CC_TEXT = Object.entries(CC).map(([k, v]) => v + ' ' + k).join(' · ');
    
    const FLAGS = { SK: '🇸🇰', CZ: '🇨🇿', DE: '🇩🇪', PL: '🇵🇱', IT: '🇮🇹', ES: '🇪🇸', FR: '🇫🇷', HU: '🇭🇺', AT: '🇦🇹', RO: '🇷🇴', BG: '🇧🇬', GR: '🇬🇷', PT: '🇵🇹', NL: '🇳🇱', BE: '🇧🇪', EU: '🇪🇺', DK: '🇩🇰', MT: '🇲🇹', MD: '🇲🇩', LV: '🇱🇻' };
    const countryCodes = [...new Set(ALL_CASES.map(c => c.country || 'SK'))];
    const cchips = `<button class="kchip cchip${IDX.country ? '' : ' active'}" data-country="__all__">${t('allCountries')}</button>` +
      countryCodes.map(code => `<button class="kchip cchip${IDX.country === code ? ' active' : ''}" data-country="${code}">${code}</button>`).join('');
    const cats = [...new Set(ALL_CASES.map(langCase).map(c => c.kategoria).filter(Boolean))];
    const chips = `<button class="kchip${IDX.cat ? '' : ' active'}" data-filter="__all__">${t('filterAll')}</button>` +
      cats.map(cat => `<button class="kchip${IDX.cat === cat ? ' active' : ''}" data-filter="${cat}">${catLabel(cat)}</button>`).join('');
    let list = ALL_CASES.map(langCase);
    if (IDX.country) list = list.filter(c => (c.country || 'SK') === IDX.country);
    if (IDX.cat) list = list.filter(c => c.kategoria === IDX.cat);
    if (IDX.q) {
      const q = IDX.q.toLowerCase();
      if (VL_INDEX && q.length >= 2) {
        const fold = x => x.normalize("NFD").replace(/[̀-ͯ]/g, "");
        const toks = [...new Set([...q.split(/\s+/).filter(Boolean), ...q.split(/\s+/).filter(Boolean).map(fold)])];
        list = list.map(c => ({ c, s: Math.max(scoreTokens(c.slug, toks), (c.title + ' ' + c.desc).toLowerCase().includes(q) ? 1 : 0) }))
                   .filter(x => x.s > 0);
        ensureVLIndex();
        const scored = list.slice();
        list = scored.sort((a, b) => b.s - a.s).map(x => x.c);
        list._scored = true;
      } else {
        if (q.length >= 2) ensureVLIndex();
        list = list.filter(c => (c.title + ' ' + c.desc).toLowerCase().includes(q));
      }
    }
    // Sort: SK first alphabetically, then CZ alphabetically (skip when relevance-ranked)
    if (!list._scored) list.sort((a, b) => {
      const ca = a.country || 'SK';
      const cb = b.country || 'SK';
      if (ca !== cb) return ca === 'SK' ? -1 : 1;
      return a.title.localeCompare(b.title);
    });
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (IDX.page > totalPages) IDX.page = totalPages;
    if (IDX.page < 1) IDX.page = 1;
    const pageList = list.slice((IDX.page - 1) * PAGE_SIZE, IDX.page * PAGE_SIZE);
    const pager = totalPages > 1 ? `<div class="pager">` +
      `<button class="kchip${IDX.page === 1 ? ' disabled' : ''}" ${IDX.page > 1 ? "data-page=\"" + (IDX.page - 1) + "\"" : 'disabled'}>←</button>` +
      Array.from({ length: totalPages }, (_, i) => i + 1)
        .filter(p => p === 1 || p === totalPages || Math.abs(p - IDX.page) <= 2)
        .map((p, i, arr) => (i > 0 && p - arr[i - 1] > 1 ? '…' : '') + `<button class="kchip page-chip${p === IDX.page ? ' active' : ''}" data-page="${p}">${p}</button>`)
        .join('') +
      `<button class="kchip${IDX.page === totalPages ? ' disabled' : ''}" ${IDX.page < totalPages ? "data-page=\"" + (IDX.page + 1) + "\"" : 'disabled'}>→</button>` +
      `</div>` : '';
    window.vlPage = function (p) { IDX.page = p; renderKauzyIndex(); const g = document.querySelector('.kauzy-hero'); if (g) g.scrollIntoView({ behavior: 'smooth' }); };
    const cards = pageList.map(c => {
      return `<div class="kauza-card" data-go="#/kauzy/${c.slug}">
        <span class="case-emoji-large">${c.emoji}</span>
        <h3>${c.title}</h3>
        ${c.kategoria ? `<span class="kchip static">${catLabel(c.kategoria)}</span>` : ''}
        <span class="case-period">${c.period}</span>
        <p>${c.desc}</p>
        <span class="kauza-read-more">${t('read')}</span>
        <span class="country-badge">${FLAGS[c.country || 'SK'] || '🏳️'} ${c.country || 'SK'}</span>
      </div>`;
    }).join('');

    app.innerHTML = `
      <div class="page">
        <div class="kauzy-hero">
          <h1 class="heading-xl fade-in-up">📜 ${t('allcases')}</h1>
          <p class="hero-subtitle">${t('kauzySub')}</p>
        </div>
        
        <div class="filter-bar chips-row">${cchips}<a class="kchip timeline-link" href="#/cas">${t("timeline")}</a></div>
        <div class="filter-bar"><input id="kauza-search" class="search-box" type="search" placeholder="${t('searchPh')}" data-search="1" value="${IDX.q.replace(/"/g, '&quot;')}"/></div>
        <div class="filter-bar chips-row">${chips}</div>
        <p class="text-small kauzy-count">${list.length} / ${ALL_CASES.length} kauz (${CC_TEXT}) · str. ${IDX.page}/${totalPages}</p>
        <div class="kauza-grid">${cards}<a href="#/navrh" class="btn btn-secondary as-ac jc-c tc">➕ ${t('suggestTitle')}</a></div>${pager}
        
        <div class="cta-row mt-2">
          <a href="#/" class="btn btn-secondary">← Domov</a>
        </div>
      </div>
    `;
  }

  // ─── Render Case Article ─────────────────────────────────
  function renderCaseArticle(hash) {
    const slug = hash.replace('#/kauzy/', '');
    const found = ALL_CASES.find(c => c.slug === slug);
    if (!found) {
      renderNotFound();
      return;
    }
    const caseData = langCase(found);

    const app = document.getElementById('app');
    const showVideos = !!((caseData.videoUrls && caseData.videoUrls.length) || (caseData.sections && caseData.sections.videoUrls && caseData.sections.videoUrls.length));
    const articleBody = buildArticleHTML(caseData, showVideos);

    const otherCases = ALL_CASES.filter(c => c.slug !== slug).slice(0, 5).map(langCase);

    app.innerHTML = `
      <div class="page article-page">
        <article class="main-article">
          <header>
            <span class="text-overline">${t('heroTag')}</span>
            <h1 class="heading-xl">${caseData.emoji} ${caseData.title}</h1>
            <p class="text-subtitle">${ta('period', caseData)}: <strong>${caseData.period}</strong> — ${ta('subtitle', caseData)}</p>
          </header>
          
          ${articleBody}

          <!-- Related Cases -->
          <section class="article-section fade-in-up">
            <h2 class="heading-md">${t('related')}</h2>
            <div class="related-cases-grid">
              ${otherCases.map(c => `
                <div class="related-case-card" data-go="#/kauzy/${c.slug}">
                  <span class="case-emoji">${c.emoji}</span>
                  <h4>${c.title}</h4>
                  <p class="text-small">${c.desc.substring(0, 100)}…</p>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Footer -->
          <footer class="article-footer">
            <hr/>
            <div class="article-footer-content">
              <p class="text-large"><strong>${t('author')}</strong> ${t('team')}</p>
              <p class="text-small">${t('verified')}</p>${(LANG === 'en' || (LANG === 'sk' && caseData.country === 'CZ') || (LANG === 'orig' && false)) ? `<p class="text-small text-muted">${(function(){ if (LANG === 'en') return ta('originals', caseData); var o = caseData.country === 'CZ' ? 'čeština' : 'slovenčina'; return 'Pôvodný text: ' + o + ' — strojovo preložené do slovenčiny.'; })()}</p>` : ''}
              <div class="cta-row mt-1">
                <a href="#/" class="btn btn-secondary">${t('home')}</a>
                <a href="#/kauzy" class="btn btn-secondary">${t('viewAll')}</a>
                <a href="#/about" class="btn btn-secondary">${t('about')}</a>
              </div>
            </div>
          </footer>
        </article>
      </div>
    `;
  }

  // ─── 404 ─────────────────────────────────────────────────
  function renderNotFound() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <h1 class="heading-xl">${t('nfTitle')}</h1>
        <p class="text-subtitle">${t('nfBody')}</p>
        <a href="#/kauzy" class="btn btn-primary">${t('allcases')}</a>
      </div>
    `;
  }

  // ─── About Page ───────────────────────────────────────────
  function renderPrivacyPage() {
    const app = document.getElementById('app');
    const en = LANG === 'en';
    const body = en ? `
      <h1 class="heading-xl">🔒 Privacy & cookies</h1>
      <p class="hero-subtitle">Veritas Libera is a static archive. This page is the shortest privacy policy on the internet — because there is almost nothing to say.</p>
      <section class="article-section"><h2 class="heading-md">What we do NOT do</h2><p>No cookies, no local storage beyond your language choice, no analytics, no advertising, no tracking pixels, no third-party scripts. An independent scan confirms: the site sets no cookies and makes no external requests on the main pages.</p></section>
      <section class="article-section"><h2 class="heading-md">The one exception: video embeds</h2><p>Case articles embed YouTube videos via <strong>youtube-nocookie.com</strong> (no tracking cookies). Loading a video sends your IP address to Google — unavoidable for any embedded video. You can verify this is the only third-party origin in our Content-Security-Policy header.</p></section>
      <section class="article-section"><h2 class="heading-md">Suggestions form (#/navrh)</h2><p>Text you submit is stored in a Cloudflare Workers KV inbox (content, timestamp) and processed solely to consider it for publication. Legal basis: legitimate interest of maintaining public debate (Art. 6(1)(f) GDPR). We do not hand it to third parties. Ask by e-mail and we delete it.</p></section>
      <section class="article-section"><h2 class="heading-md">Server logs</h2><p>Hosting (Cloudflare, GitHub Pages) keeps standard security logs (IP, user agent) as required for operating any public website.</p></section>
      <section class="article-section"><h2 class="heading-md">Your rights</h2><p>Access, rectification, erasure, objection — write to <a href="mailto:milos.niznansky@gmail.com">milos.niznansky@gmail.com</a>. Controller: Miloš Nižňanský. No DPO required (no large-scale processing). Complaint authority: Office for Personal Data Protection of the SR, Hraničná 12, Bratislava.</p></section>
      <div class="cta-row mt-2"><a href="#/" class="btn btn-primary">${en ? 'Home' : 'Domov'}</a><a href="#/kauzy" class="btn btn-secondary">${en ? 'Cases' : 'Kauzy'}</a></div>` : `
      <h1 class="heading-xl">🔒 Ochrana súkromia a cookies</h1>
      <p class="hero-subtitle">Veritas Libera je statický archív. Táto stránka je najkratšie zdôvodnenie súkromia na internete — lebo nie je čo hlásiť.</p>
      <section class="article-section"><h2 class="heading-md">Čo nerobíme</h2><p>Žiadne cookies, žiadne analytics, žiadne reklamy, žiadne sledovacie pixely, žiadne cudzie skripty. Nezávislý scan potvrdil: web nenastavuje cookies a na hlavných stránkach neposiela externé požiadavky. Jediné, čo si prehliadač pamätá, je voľba jazyka (localStorage).</p></section>
      <section class="article-section"><h2 class="heading-md">Jediná výnimka: videá</h2><p>Články o kauzách vkladajú YouTube videa cez <strong>youtube-nocookie.com</strong> (bez sledovacích cookies). Pri načítaní videa sa Google odovzdáva tvoja IP adresa — pri akomkoľvek vloženom videu nevyhnutné. Overiteľné: je to jediná cudzia domena v našej CSP hlavičke.</p></section>
      <section class="article-section"><h2 class="heading-md">Formulár návrhov (#/navrh)</h2><p>Text návrhu sa ukladá do inboxu (Cloudflare Workers KV: obsah, čas), spracúva sa výhradne na zváženie publikovania. Právny základ: oprávnený záujem na verejnej diskusii (čl. 6(1)(f) GDPR). Tretím stranám nič neposkytujeme; na požiadanie mažeme.</p></section>
      <section class="article-section"><h2 class="heading-md">Serverové logy</h2><p>Hosting (Cloudflare, GitHub Pages) vedie štandardné bezpečnostné logy (IP, user agent), nevyhnutné pre prevádzku verejného webu.</p></section>
      <section class="article-section"><h2 class="heading-md">Tvoje práva</h2><p>Prístup, oprava, vymazanie, námietky — napíš na <a href="mailto:milos.niznansky@gmail.com">milos.niznansky@gmail.com</a>. Prevádzkovateľ: Miloš Nižňanský. DPO nie je potrebný (nespracúvame veľké objemy osobných údajov). Dozorový orgán: Úrad na ochranu osobných údajov SR, Hraničná 12, Bratislava.</p></section>
      <div class="cta-row mt-2"><a href="#/" class="btn btn-primary">Domov</a><a href="#/kauzy" class="btn btn-secondary">Kauzy</a></div>`;
    app.innerHTML = `<div class="page"><div class="about-hero">${body}</div></div>`;
  }

  function renderAboutPage() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <div class="about-hero">
          <h1 class="heading-xl">${t('aboutTitle')}</h1>
          <p class="hero-subtitle">${t('aboutLead')}</p>
        </div>
        ${t('aboutBody').replace('{N}', ALL_CASES.length).replace('{C}', [...new Set(ALL_CASES.map(c => c.country || 'SK'))].join(', '))}
        <div class="cta-row mt-2">
          <a href="#/" class="btn btn-primary">${t('homeBtn')}</a>
          <a href="#/kauzy" class="btn btn-secondary">${t('viewAll')}</a>
        </div>
      </div>
    `;
  }

  // ─── Suggest a Case ───────────────────────────────────────
  function renderSuggestPage() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <div class="about-hero">
          <h1 class="heading-xl">➕ ${t('suggestTitle')}</h1>
          <p class="hero-subtitle">${t('suggestLead')}</p>
        </div>
        <form id="suggest-form" class="admin-form" novalidate>
          <div class="form-group">
            <label for="suggest-title">${t('suggestName')}</label>
            <input id="suggest-title" name="title" type="text" required minlength="3" maxlength="120"/>
          </div>
          <div class="form-group">
            <label for="suggest-country">${t('suggestCountry')}</label>
            <input id="suggest-country" name="country" type="text" required minlength="2" maxlength="8" value="SK"/>
          </div>
          <div class="form-group">
            <label for="suggest-desc">${t('suggestDesc')}</label>
            <textarea id="suggest-desc" name="desc" rows="5" required minlength="20" maxlength="1500"></textarea>
          </div>
          <div class="form-group">
            <label for="suggest-sources">${t('suggestSources')}</label>
            <textarea id="suggest-sources" name="sources" rows="5" required placeholder="https://...&#10;https://...&#10;https://..."></textarea>
          </div>
          <div class="form-group">
            <label for="suggest-contact">${t('suggestContact')}</label>
            <input id="suggest-contact" name="contact" type="text" maxlength="80" autocomplete="email"/>
          </div>
          <div class="form-group hp-offscreen" aria-hidden="true">
            <label for="suggest-website">Website</label>
            <input id="suggest-website" name="website" type="text" tabindex="-1" autocomplete="off"/>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary" id="suggest-submit">${t('suggestBtn')}</button>
          </div>
          <p id="suggest-status" class="text-small mt-1" role="status" aria-live="polite"></p>
          <p class="text-small mt-1">${LANG === 'en' ? 'By submitting you agree to the <a href="#/soukromie">privacy policy</a> — the text is stored only in our moderation inbox.' : 'Odoslaním súhlasíš so <a href="#/soukromie">spracovaním</a> — text sa ukladá len do nášho moderačného inboxu.'}</p>
        </form>
        <div class="cta-row mt-2">
          <a href="#/kauzy" class="btn btn-secondary">${t('viewAll')}</a>
          <a href="#/" class="btn btn-secondary">${t('home')}</a>
        </div>
      </div>
    `;

    const form = document.getElementById('suggest-form');
    const status = document.getElementById('suggest-status');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const els = form.elements;
      const sources = (els.sources.value || '').split('\n').map(s => s.trim()).filter(Boolean);
      const payload = {
        title: (els.title.value || '').trim(),
        country: (els.country.value || '').trim(),
        desc: (els.desc.value || '').trim(),
        sources,
        contact: (els.contact.value || '').trim(),
        website: els.website.value || '',
      };
      status.textContent = '';
      const bad = [];
      if (payload.title.length < 3 || payload.title.length > 120) bad.push(t('suggestFTitle'));
      if (payload.desc.length < 20 || payload.desc.length > 1500) bad.push(t('suggestFDesc'));
      if (payload.country.length < 2 || payload.country.length > 8) bad.push(t('suggestFCountry'));
      if (payload.sources.length < 3 || !payload.sources.every(u => /^https?:\/\/.+/i.test(u))) bad.push(t('suggestFSources'));
      if (bad.length) { status.textContent = t('suggestMissing') + ' ' + bad.join(', ') + '.'; return; }
      try {
        const res = await fetch(SUBMIT_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        let data = null;
        try { data = await res.json(); } catch (_) {}
        if (data && data.ok === true) {
          status.textContent = t('suggestOk');
          form.reset();
        } else if (data && data.error === 'limit') {
          status.textContent = t('suggestLimit');
        } else if (data && data.error === 'invalid' && Array.isArray(data.fields)) {
          const L = { title: t('suggestFTitle'), desc: t('suggestFDesc'), country: t('suggestFCountry'), sources: t('suggestFSources'), contact: t('suggestFContact') };
          status.textContent = t('suggestMissing') + ' ' + data.fields.map(f => L[f] || f).join(', ') + '.';
        } else {
          status.textContent = t('suggestErr');
        }
      } catch (_) {
        status.textContent = t('suggestErr');
      }
    });
  }

  // ─── Admin Login ──────────────────────────────────────────
  function renderInboxPage() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <div class="about-hero">
          <h1 class="heading-xl">📥 Inbox návrhov</h1>
          <p class="hero-subtitle">Skrytá triážna stránka. Zadaj admin token — návrhy sa menia na stav priamo v KV.</p>
        </div>
        <div class="form-group mw-520">
          <input id="inbox-token" type="password" placeholder="Admin token" autocomplete="off"/>
          <button class="btn btn-primary" id="inbox-load" type="button">Načítať návrhy</button>
        </div>
        <div id="inbox-list"></div>
      </div>
    `;
    const load = async () => {
      const tok = document.getElementById('inbox-token').value.trim();
      const box = document.getElementById('inbox-list');
      if (!tok) { box.textContent = 'Chýba token.'; return; }
      box.textContent = 'Načítavam…';
      try {
        const r = await fetch(SUBMIT_API.replace('/api/submit', '/api/inbox'), { headers: { Authorization: 'Bearer ' + tok } });
        const d = await r.json();
        if (!d.ok) { box.textContent = 'Chyba: ' + (d.error || r.status); return; }
        if (!d.inbox.length) { box.textContent = 'Inbox je prázdny.'; return; }
        window.__inboxTok = tok;
        box.innerHTML = d.inbox.map(i => `
          <div class="inbox-card">
            <div><strong>${(i.title || '').replace(/</g, '&lt;')}</strong> <span class="kchip static">${i.country || '?'}</span> <span class="kchip static">${i.status || 'novy'}</span></div>
            <p class="text-small">${(i.desc || '').replace(/</g, '&lt;')}</p>
            <p class="text-small">${(i.sources || []).map(u => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/https?:\/\//,'').slice(0,60)}</a>`).join(' · ')}</p>
            <p class="text-small text-muted">${i.contact ? 'Kontakt: ' + i.contact.replace(/</g, '&lt;') + ' · ' : ''}${new Date(i.ts).toLocaleString('sk-SK')}</p>
            <div class="inbox-actions">
              <button class="btn btn-secondary" data-inbox="${i.id}" data-status="overuje_sa">✓ overuje_sa</button>
              <button class="btn btn-secondary" data-inbox="${i.id}" data-status="zamietnuta">✗ zamietnuta</button>
              <button class="btn btn-secondary" data-inbox="${i.id}" data-status="novy">↺ novy</button>
            </div>
          </div>`).join('');
      } catch (e) { box.textContent = 'Zlyhanie siete: ' + e; }
    };
    document.getElementById('inbox-load').addEventListener('click', load);
    window.vlInboxStatus = async (id, status) => {
      try {
        const r = await fetch(SUBMIT_API.replace('/api/submit', '/api/inbox/status'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (window.__inboxTok || '') },
          body: JSON.stringify({ id, status }),
        });
        const d = await r.json();
        if (d.ok) load(); else alert('Chyba: ' + (d.error || r.status));
      } catch (e) { alert('Zlyhanie: ' + e); }
    };
  }

  // ─── Init ─────────────────────────────────────────────────
  ['wheel', 'touchmove', 'keydown'].forEach(ev => window.addEventListener(ev, () => { handleRoute.navTs = 0; }, { passive: true }));
  async function init() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    await loadDB();
    updateLangBtn();
    const sel = document.getElementById('lang-select');
    if (sel) sel.addEventListener('change', () => setLang(sel.value));
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  }

  // CSP-safe event delegation (replaces inline onclick/oninput handlers)
  document.addEventListener('click', (ev) => {
    const go = ev.target.closest('[data-go]');
    if (go) { location.hash = go.getAttribute('data-go'); return; }
    const pg = ev.target.closest('[data-page]');
    if (pg) { window.vlPage(parseInt(pg.getAttribute('data-page'), 10)); return; }
    const ft = ev.target.closest('[data-filter]');
    if (ft) { window.vlFilter(ft.getAttribute('data-filter')); return; }
    const ct = ev.target.closest('[data-country]');
    if (ct) { window.vlCountry(ct.getAttribute('data-country')); return; }
    const ib = ev.target.closest('[data-inbox]');
    if (ib) { window.vlInboxStatus(ib.getAttribute('data-inbox'), ib.getAttribute('data-status')); return; }
  });
  document.addEventListener('input', (ev) => {
    const s = ev.target.closest('[data-search]');
    if (s) window.vlSearch(s.value);
  });

  // Start when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
