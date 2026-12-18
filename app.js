// ===================================================================
// Veritas Libera — App (Viacero kauz Edition)
// Single-page application, no dependencies
// ===================================================================

(() => {
  'use strict';

  // ─── State ────────────────────────────────────────────────
  let isAdmin = false;

  // ─── Case Data ────────────────────────────────────────────
  // Each case is a self-contained "unified article" with intro, figures, timeline, etc.
  // ─── Data + i18n layer ─────────────────────────────────────
  let CASES = [];
  let EN_BY_SLUG = {};
  let LANG = localStorage.getItem('vl-lang') === 'en' ? 'en' : 'sk';
  const CAT_EN = { 'Politika': 'Politics', 'Korupcia': 'Corruption', 'Organizovaný zločin': 'Organized crime', 'Podsvetie 90. rokov': '1990s underworld', 'Justícia': 'Justice', 'Nevyriešené prípady': 'Unsolved cases', 'Verejné financie': 'Public finances', 'Nebezpečné zbrane': 'Dangerous weapons' };
  const UI = {
    sk: {
      heroTag: 'Overené fakty. Bez filtru.',
      heroSub: 'Verejný priestor pre overené kauzy s citovanými zdrojmi.<br/>Každé tvrdenie má overiteľný zdroj.',
      ctaCases: '📚 Politické kauzy', ctaAbout: 'ℹ️ O projekte',
      allcases: 'Všetky kauzy', viewAll: 'Zobraziť všetky kauzy →',
      kauzySub: 'Kompletný prehľad najvýznamnejších politických, korupčných a kriminálnych kauz na Slovensku — každá s overeným dossierom a zdrojmi.',
      searchPh: 'Hľadať kauzu…', filterAll: 'Všetko', read: 'Čítať článok →',
      intro: 'Úvod', figures: 'Kľúčové postavy', timeline: 'Časová os udalostí',
      financial: 'Finančné aspekty', courts: 'Súdne rozhodnutia',
      videos: '🎬 Videá a reportáže na YouTube', videosAudio: '🎬 Audionahrávky na YouTube',
      videosIntro: 'Videozáznamy, reportáže a diskusie ku kauze:',
      videosAudioIntro: 'Originálne nahrávky kauzy dostupné na YouTube:',
      sources: 'Zdroje:', period: 'Obdobie',
      subtitle: 'Kompletný prehľad kauzy — od počiatkov po súčasné súdne rozhodnutia.',
      related: '📌 Ďalšie kauzy', author: 'Autor:', team: 'Kurátorský tím Veritas Libera',
      verified: 'Všetky informácie majú overiteľné zdroje. Posledná aktualizácia: december 2026.',
      nfTitle: 'Stránka nenájdená', nfBody: 'Hľadaná kauza neexistuje alebo bola odstránená.',
      home: '← Domov', about: 'O projekte →', originals: 'Originál: slovenčina · Preklad: strojový (EN)',
      aboutTitle: 'O projekte Veritas Libera',
      aboutLead: 'Dotazovateľný archív slovenských verejných kauz — politika, korupcia, organizovaný zločin, justícia. Každé tvrdenie má zdroj.',
      aboutBody: `
        <div class="about-section">
          <h2>Čo tu nájdete</h2>
          <p>Každá kauza je štruktúrovaný dossier: úvod, kľúčové postavy, časová os, finančné aspekty, súdne rozhodnutia, videá a reportáže a kompletný zoznam zdrojov. Aktuálne <strong>60 kauz</strong>.</p>
        </div>
        <div class="about-section">
          <h2>Ako overujeme</h2>
          <ul class="about-list">
            <li><strong>Základ tvorí archív Spisovňa</strong> — overené dossierly, ktoré citujú TASR, SITA, SME, Denník N a noviny.sk.</li>
            <li><strong>Každý fakt má zdroj</strong> — nič nevymýšľame; ak kauza nie je v archíve, spracúvame ju z domácej quality žurnalistiky (Denník N, TASR, Reportér…).</li>
            <li><strong>Prirozená atribúcia</strong> — sporné tvrdenia uvádzame tak, ako ich zdroje: „podľa médií“, „podľa obžaloby“.</li>
            <li><strong>Súdne fakty</strong> pochádzajú z oznámení prokuratúry a rozsudkov, nie z dohadov.</li>
          </ul>
        </div>
        <div class="about-section">
          <h2>Jazyky</h2>
          <p>Obsah zachovávame v originálnom jazyku. Angličtina je strojový preklad — označený, predgenerovaný, prepínateľný cez 🌐 v menu. Voľba jazyka sa pamätá.</p>
        </div>
        <div class="about-section">
          <h2>Smer</h2>
          <p>Archív sa pripravuje na kauzy z celej EÚ: ako prvá Česko, radar nových kauz z inštitucionálnych zdrojov (OLAF, EÚ dvor audítorov, Eurojust, ICIJ, najčítanejšie médium krajín) a vyhľadávanie podľa krajiny, témy a stavu konania.</p>
        </div>
        <div class="about-section">
          <h2>Poznámka</h2>
          <p>Obsah je kurátorovaný — nie je používateľsky generovaný a nejde o právne poradenstvo. Stav faktov: december 2026.</p>
        </div>`,
      homeBtn: 'Domov'
    },
    en: {
      heroTag: 'Verified facts. No filter.',
      heroSub: 'A public space for verified cases with cited sources.<br/>Every claim has a traceable source.',
      ctaCases: '📚 Political cases', ctaAbout: 'ℹ️ About',
      allcases: 'All cases', viewAll: 'View all cases →',
      kauzySub: 'A complete overview of the most significant political, corruption and criminal cases in Slovakia — each with a verified dossier and sources.',
      searchPh: 'Search cases…', filterAll: 'All', read: 'Read the case →',
      intro: 'Introduction', figures: 'Key figures', timeline: 'Timeline of events',
      financial: 'Financial aspects', courts: 'Court decisions',
      videos: '🎬 Videos & reports on YouTube', videosAudio: '🎬 Wiretap recordings on YouTube',
      videosIntro: 'Video recordings, reports and discussions about the case:',
      videosAudioIntro: 'Original wiretap recordings of the case available on YouTube:',
      sources: 'Sources:', period: 'Period',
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
          <p>Each case is a structured dossier: introduction, key figures, timeline, financial aspects, court decisions, videos and coverage, and a full source list. Currently <strong>60 cases</strong>.</p>
        </div>
        <div class="about-section">
          <h2>How we verify</h2>
          <ul class="about-list">
            <li><strong>The core is the Spisovňa archive</strong> — fact-checked dossiers citing TASR, SITA, SME, Denník N and noviny.sk.</li>
            <li><strong>Every fact has a source</strong> — we invent nothing; when a case is missing from the archive, we build it from domestic quality journalism (Denník N, TASR, Reportér…).</li>
            <li><strong>Attribution</strong> — contested claims are reported as their sources state them: "according to the media", "according to the prosecution".</li>
            <li><strong>Court facts</strong> come from prosecutor announcements and rulings, not speculation.</li>
          </ul>
        </div>
        <div class="about-section">
          <h2>Languages</h2>
          <p>Content stays in its original language. English is a machine translation — labelled, pre-generated, switchable via 🌐 in the menu. Your choice is remembered.</p>
        </div>
        <div class="about-section">
          <h2>Roadmap</h2>
          <p>The archive is preparing for cases from across the EU: Czechia first, a radar of new cases from institutional sources (OLAF, European Court of Auditors, Eurojust, ICIJ, leading national media) and search by country, theme and status of proceedings.</p>
        </div>
        <div class="about-section">
          <h2>Note</h2>
          <p>Content is curated — not user-generated — and is not legal advice. Facts as of: December 2026.</p>
        </div>`,
      homeBtn: 'Home'
    }
  };
  function t(k) { return (UI[LANG] && UI[LANG][k]) || UI.sk[k]; }
  function langCase(c) { return LANG === 'en' && EN_BY_SLUG[c.slug] ? EN_BY_SLUG[c.slug] : c; }
  function catLabel(cat) { return LANG === 'en' ? (CAT_EN[cat] || cat) : cat; }
  async function loadDB() {
    try {
      const r = await fetch('cases.json?v=' + (window.__VLV || '20261218c'));
      const j = await r.json();
      CASES = j.sk || [];
      EN_BY_SLUG = {};
      (j.en || []).forEach(c => { EN_BY_SLUG[c.slug] = c; });
    } catch (e) { console.warn('cases.json load failed', e); }
  }
  function updateLangBtn() {
    const b = document.getElementById('lang-toggle');
    if (b) b.textContent = '🌐 ' + (LANG === 'sk' ? 'EN' : 'SK');
  }
  function setLang(l) { LANG = l; localStorage.setItem('vl-lang', l); updateLangBtn(); handleRoute(); }
  const IDX = { cat: null, q: '' };
  window.vlFilter = function (cat) { IDX.cat = (cat === '__all__' || IDX.cat === cat) ? null : cat; renderKauzyIndex(); };
  window.vlSearch = function (q) { IDX.q = q; const s = document.activeElement; renderKauzyIndex(); if (s && s.id === 'kauza-search') { const el = document.getElementById('kauza-search'); el.focus(); el.setSelectionStart ? el.setSelectionStart(q.length) : el.setSelectionRange(q.length, q.length); } };
  // ───────────────────────────────────────────────────────────


  // ─── Router ───────────────────────────────────────────────
  function handleRoute() {
    const hash = window.location.hash || '#/';
    
    if (hash === '#/admin') {
      renderAdminLogin();
    } else if (hash === '#/login-success') {
      isAdmin = true;
      renderAdminDashboard();
    } else if (hash === '/kauzy' || hash === '#/kauzy') {
      renderKauzyIndex();
    } else if (hash.startsWith('#/kauzy/')) {
      renderCaseArticle(hash);
    } else if (hash === '#/about') {
      renderAboutPage();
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
    html += `<section class="article-section fade-in-up"><h2 class="heading-md">${t('intro')}</h2>${cs.intro}<p class="text-small"><strong>${t('sources')}</strong> ${cs.sources_intro}</p></section>`;

    // Figures
    html += `<section class="article-section fade-in-up"><h2 class="heading-md">${t('figures')}</h2><ul class="article-list">${cs.figures.map(f => `<li><strong>${f[0]}</strong> — ${f[1]}</li>`).join('')}</ul></section>`;

    // Timeline
    html += `<section class="article-section fade-in-up"><h2 class="heading-md">${t('timeline')}</h2><div class="timeline">${cs.timeline.map(t => {
      const hlClass = t[2] ? ' highlight' : '';
      return `<div class="timeline-item${hlClass}"><div class="timeline-date">${t[0]}</div><p>${t[1]}</p></div>`;
    }).join('')}</div></section>`;

    // Financial
    if (cs.financial && cs.financial.length > 0) {
      html += `<section class="article-section fade-in-up"><h2 class="heading-md">${t('financial')}</h2><ul class="article-list">${cs.financial.map(f => `<li>${f}</li>`).join('')}</ul></section>`;
    }

    // Court decisions
    if (cs.courts && cs.courts.length > 0) {
      html += `<section class="article-section fade-in-up"><h2 class="heading-md">${t('courts')}</h2><ul class="article-list">${cs.courts.map(c => `<li><strong>${c[0]}:</strong> ${c[1]}</li>`).join('')}</ul></section>`;
    }

    // Videos (all cases with videoUrls)
    if (showVideos && vids.length > 0) {
      html += `<section class="article-section fade-in-up"><h2 class="heading-md">${['gorila','kauza-gorila'].includes(caseData.slug) ? t('videosAudio') : t('videos')}</h2><p>${['gorila','kauza-gorila'].includes(caseData.slug) ? t('videosAudioIntro') : t('videosIntro')}</p><div class="video-grid">${vids.map(v => `<div class="video-card"><iframe width="100%" height="315" src="https://www.youtube.com/embed/${v[0]}" title="${v[1]}" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe><h3>${v[1]}</h3><p class="text-small">${v[2]}</p><a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener">Original →</a></div>`).join('')}</div></section>`;
    }

    return html;
  }

  // ─── Render Homepage ─────────────────────────────────────
  function renderHomePage() {
    const app = document.getElementById('app');
    const featuredCases = CASES.slice(0, 4).map(langCase).map(c => 
      `<div class="case-preview-card" onclick="window.location.hash='#/kauzy/${c.slug}'">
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
          <h2 class="heading-md" style="text-align:center;">${t('allcases')}</h2>
          <div class="features-grid">
            ${featuredCases}
          </div>
          <div style="text-align:center;margin-top:1.5rem;">
            <a href="#/kauzy" class="btn btn-secondary">${t('viewAll')}</a>
          </div>
        </section>
      </div>
    `;
  }

  // ─── Render Kauzy Index ──────────────────────────────────
  function renderKauzyIndex() {
    const app = document.getElementById('app');
    
    const cats = [...new Set(CASES.map(c => c.kategoria).filter(Boolean))];
    const chips = `<button class="kchip${IDX.cat ? '' : ' active'}" onclick="vlFilter('__all__')">${t('filterAll')}</button>` +
      cats.map(cat => `<button class="kchip${IDX.cat === cat ? ' active' : ''}" onclick="vlFilter('${cat}')">${catLabel(cat)}</button>`).join('');
    let list = CASES.map(langCase);
    if (IDX.cat) list = list.filter(c => c.kategoria === IDX.cat);
    if (IDX.q) { const q = IDX.q.toLowerCase(); list = list.filter(c => (c.title + ' ' + c.desc).toLowerCase().includes(q)); }
    const cards = list.map(c => `
      <div class="kauza-card" onclick="window.location.hash='#/kauzy/${c.slug}'">
        <span class="case-emoji-large">${c.emoji}</span>
        <h3>${c.title}</h3>
        ${c.kategoria ? `<span class="kchip static">${catLabel(c.kategoria)}</span>` : ''}
        <span class="case-period">${c.period}</span>
        <p>${c.desc}</p>
        <span class="kauza-read-more">${t('read')}</span>
      </div>
    `).join('');

    app.innerHTML = `
      <div class="page">
        <div class="kauzy-hero">
          <h1 class="heading-xl fade-in-up">📜 ${t('allcases')}</h1>
          <p class="hero-subtitle">${t('kauzySub')}</p>
        </div>
        
        <div class="filter-bar"><input id="kauza-search" class="search-box" type="search" placeholder="${t('searchPh')}" oninput="vlSearch(this.value)" value="${IDX.q.replace(/"/g, '&quot;')}"/>${chips}</div>
        <p class="text-small kauzy-count">${list.length} / ${CASES.length}</p>
        <div class="kauza-grid">${cards}</div>
        
        <div class="cta-row" style="margin-top:2rem;">
          <a href="#/" class="btn btn-secondary">← Domov</a>
        </div>
      </div>
    `;
  }

  // ─── Render Case Article ─────────────────────────────────
  function renderCaseArticle(hash) {
    const slug = hash.replace('#/kauzy/', '');
    const found = CASES.find(c => c.slug === slug);
    if (!found) {
      renderNotFound();
      return;
    }
    const caseData = langCase(found);

    const app = document.getElementById('app');
    const showVideos = !!((caseData.videoUrls && caseData.videoUrls.length) || (caseData.sections && caseData.sections.videoUrls && caseData.sections.videoUrls.length));
    const articleBody = buildArticleHTML(caseData, showVideos);

    const otherCases = CASES.filter(c => c.slug !== slug).slice(0, 5).map(langCase);

    app.innerHTML = `
      <div class="page article-page">
        <article class="main-article">
          <header>
            <span class="text-overline">${t('heroTag')}</span>
            <h1 class="heading-xl">${caseData.emoji} ${caseData.title}</h1>
            <p class="text-subtitle">${t('period')}: <strong>${caseData.period}</strong> — ${t('subtitle')}</p>
          </header>
          
          ${articleBody}

          <!-- Related Cases -->
          <section class="article-section fade-in-up">
            <h2 class="heading-md">${t('related')}</h2>
            <div class="related-cases-grid">
              ${otherCases.map(c => `
                <div class="related-case-card" onclick="window.location.hash='#/kauzy/${c.slug}'">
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
              <p class="text-small">${t('verified')}</p>${LANG === 'en' ? `<p class="text-small text-muted">${t('originals')}</p>` : ''}
              <div class="cta-row" style="margin-top:1rem;">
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
  function renderAboutPage() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <div class="about-hero">
          <h1 class="heading-xl">${t('aboutTitle')}</h1>
          <p class="hero-subtitle">${t('aboutLead')}</p>
        </div>
        ${t('aboutBody')}
        <div class="cta-row" style="margin-top:2rem;">
          <a href="#/" class="btn btn-primary">${t('homeBtn')}</a>
          <a href="#/kauzy" class="btn btn-secondary">${t('viewAll')}</a>
        </div>
      </div>
    `;
  }

  // ─── Admin Login ──────────────────────────────────────────
  function renderAdminLogin() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
      <div class="admin-login">
        <h1 class="heading-lg">🔐 Správa obsahu</h1>
        <p class="text-subtitle">Prihlásenie do administračného panela</p>
        <form id="admin-form">
          <input type="password" id="admin-password" placeholder="Zadajte heslo..." required>
          <button type="submit" class="btn btn-primary" style="margin-top:1rem;width:100%;">Prihlásiť sa</button>
        </form>
        <a href="#/" class="text-small">← Späť domov</a>
      </div>
    `;
    
    document.getElementById('admin-form').addEventListener('submit', e => {
      e.preventDefault();
      const pw = document.getElementById('admin-password').value;
      if (pw === 'admin123') {
        window.location.hash = '#/login-success';
      } else {
        alert('Nesprávne heslo');
      }
    });
  }

  // ─── Admin Dashboard ──────────────────────────────────────
  function renderAdminDashboard() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
      <div class="page">
        <div class="admin-panel">
          <h1 class="heading-lg">📊 Administrácia</h1>
          <p class="text-subtitle">Správa faktov a obsahu</p>
          
          <div class="admin-stats">
            <div class="stat-card">
              <div class="stat-value">${CASES.length}</div>
              <div class="stat-label">Politických kauz</div>
            </div>
          </div>
          
          <div class="cta-row" style="margin-top:2rem;">
            <a href="#/" class="btn btn-secondary">← Domov</a>
            <a href="#/kauzy" class="btn btn-secondary">Všetky kauzy</a>
            <button class="btn btn-danger js-logout" id="logout-btn">Odhlásiť sa</button>
          </div>
        </div>
      </div>
    `;
    
    document.getElementById('logout-btn').addEventListener('click', () => {
      isAdmin = false;
      window.location.hash = '#/';
    });
  }

  // ─── Init ─────────────────────────────────────────────────
  async function init() {
    await loadDB();
    updateLangBtn();
    const lt = document.getElementById('lang-toggle');
    if (lt) lt.addEventListener('click', () => setLang(LANG === 'sk' ? 'en' : 'sk'));
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  }

  // Start when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
