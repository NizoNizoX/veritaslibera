/* ===================================================================
   Veritas Libera — Application logic
   Hash-routing SPA · localStorage fallback · Cloudflare KV API
   All UI text in Slovak; comments in English.
   =================================================================== */

// ── Configuration ────────────────────────────────────────────

const API_BASE = window.location.hostname === 'veritaslibera.eu' || window.location.hostname === 'www.veritaslibera.eu'
  ? 'https://veritaslibera-api.veritaslibera.workers.dev'
  : 'http://localhost:8787'; // dev: run `npx wrangler dev` locally

const ADMIN_PASSWORD_HASH = 'vl2026';       // MVP placeholder — use bCrypt or hashpw in production
const STORAGE_KEY = 'vl_facts';
const CATEGORIES = [
  { key: 'environment', label: 'Životné prostredie', icon: '🌍' },
  { key: 'technology',  label: 'Technológie',        icon: '⚡' },
  { key: 'health',      label: 'Zdravie',             icon: '❤️' },
  { key: 'society',     label: 'Spoločnosť',           icon: '🤝' },
  { key: 'science',     label: 'Veda',                 icon: '🔬' },
  { key: 'economy',     label: 'Ekonomika',            icon: '📈' },
];

// ── Seed data (default facts for a fresh install) ─────────────

const SEED_FACTS = [
  {
    id: 'seed-1',
    text: 'Podiel obnoviteľných zdrojov energie v EÚ presiahol 40 % celkovej výroby elektriny po prvý raz v histórii.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.iea.org/commentaries/renewables-share-electricity-eu-hits-new-record'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T08:00:00Z',
    updatedAt: '2026-12-17T08:00:00Z',
    featured: true,
    views: 1240,
  },
  {
    id: 'seed-2',
    text: 'Počet ľudí s prístupom k internetu na svete sa za posledých 10 rokov zvýšil o 2,8 miliardy na 5,4 miliardy.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.itu.int/en/about-itum/Pages/default.aspx'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T09:30:00Z',
    updatedAt: '2026-12-17T09:30:00Z',
    featured: false,
    views: 870,
  },
  {
    id: 'seed-3',
    text: 'Čítanie aspoň 30 minút denne znižuje hladinu stresu o 68 % podľa štúdie na Univerzite Sussex.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.sussex.ac.uk/news/reading-stress-relief'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T10:00:00Z',
    updatedAt: '2026-12-17T10:00:00Z',
    featured: false,
    views: 2100,
  },
  {
    id: 'seed-4',
    text: 'Globálna miera extrémnej chudoby klesla pod 9 % — najnižšia hodnota od roku 1820.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.worldbank.org/en/topic/poverty/overview'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T11:15:00Z',
    updatedAt: '2026-12-17T11:15:00Z',
    featured: false,
    views: 1560,
  },
  {
    id: 'seed-5',
    text: 'Vedeckí pracovníci potvrdeným objavom rozšírili známe hranice vesmíru novou galaxiou vo vzdialenosti 13,6 miliardy svetelných rokov.',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.nasa.gov/news/hubble-discovers-farthest-galaxy'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T13:00:00Z',
    updatedAt: '2026-12-17T13:00:00Z',
    featured: false,
    views: 950,
  },
  {
    id: 'seed-6',
    text: 'Svetové lesné porasty sa za posledných 20 rokov zvýšili o 2 miliardy stromov vďaka masívnym sadbenej iniciatívam.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.unep.org/explore-topics/nature-solution/solution/reafforesting-earth'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T14:30:00Z',
    updatedAt: '2026-12-17T14:30:00Z',
    featured: false,
    views: 730,
  },
];

// ── Storage layer ─────────────────────────────────────────────

/** Load all facts from localStorage */
function loadLocalFacts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) { /* corrupt → reset below */ }
  // Seed on first launch
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_FACTS));
  return [...SEED_FACTS];
}

/** Save facts to localStorage */
function saveLocalFacts(facts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(facts));
}

/** Fetch facts from Cloudflare Workers KV API */
async function fetchAPIFacts() {
  try {
    const res = await fetch(`${API_BASE}/api/facts?status=published&limit=100`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.facts || []).map(normalizeFact);
  } catch (_) {
    return null;
  }
}

/** Store a fact via API */
async function storeAPIFact(fact, password) {
  try {
    const res = await fetch(`${API_BASE}/api/fact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...fact, password }),
    });
    return res.ok ? await res.json() : null;
  } catch (_) { return null; }
}

/** Delete a fact via API */
async function deleteAPIFact(id, password) {
  try {
    const res = await fetch(`${API_BASE}/api/fact/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    return res.ok;
  } catch (_) { return false; }
}

/** Normalize any fact object to our canonical schema */
/** Generate a unique string ID */
function uid() {
  try { return crypto.randomUUID(); } catch (_) {}
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function normalizeFact(f) {
  return {
    id: f.id || uid(),
    text: f.text || '',
    category: f.category || 'society',
    status: f.status || 'draft',
    sourceLinks: Array.isArray(f.sourceLinks) ? f.sourceLinks : [],
    author: f.author || 'Anonym',
    createdAt: f.createdAt || new Date().toISOString(),
    updatedAt: f.updatedAt || new Date().toISOString(),
    featured: Boolean(f.featured),
    views: Number(f.views) || 0,
  };
}

/** Get all facts (API first, localStorage fallback) */
async function getAllFacts() {
  const api = await fetchAPIFacts();
  if (api && api.length > 0) return api;
  return loadLocalFacts();
}

/** Save a single fact (tries API, falls back to localStorage) */
async function saveFact(fact, isAdmin) {
  if (isAdmin) {
    const result = await storeAPIFact(fact, ADMIN_PASSWORD_HASH);
    if (result && result.success) return result;
  }
  const facts = loadLocalFacts();
  const idx = facts.findIndex(f => f.id === fact.id);
  if (idx >= 0) facts[idx] = fact;
  else facts.push(fact);
  saveLocalFacts(facts);
  return { success: true, fact };
}

/** Delete a fact */
async function removeFact(id, isAdmin) {
  if (isAdmin) {
    const ok = await deleteAPIFact(id, ADMIN_PASSWORD_HASH);
    if (ok) return;
  }
  const facts = loadLocalFacts().filter(f => f.id !== id);
  saveLocalFacts(facts);
}

// ── Utility helpers ────────────────────────────────────────────

function getCategory(cat) {
  return CATEGORIES.find(c => c.key === cat) || { key: cat, label: cat, icon: '📋' };
}

function escapeHtml(str) {
  if (!str) return '';
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('sk-SK', { day: 'numeric', month: 'long', year: 'numeric' });
}

function relativeDate(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return 'práve teraz';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `pred ${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `pred ${days}d`;
  return formatDate(iso);
}

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ── Router ─────────────────────────────────────────────────────

function getHash() {
  return window.location.hash || '#/';
}

function navigate(hash) {
  window.location.hash = hash;
}

function parseRoute() {
  const hash = getHash();
  if (hash === '#/' || hash === '#' || hash === '') return { page: 'home' };
  if (hash === '#/feed') return { page: 'feed' };
  if (hash === '#/about') return { page: 'about' };
  const match = hash.match(/^#\/fact\/([^/]+)$/);
  if (match) return { page: 'detail', id: match[1] };
  if (hash === '#/admin') return { page: 'admin' };
  return { page: 'notfound' };
}

let currentRoute = null;

async function route() {
  const route = parseRoute();
  if (currentRoute && currentRoute.page === route.page && route.page !== 'detail') return;
  currentRoute = route;
  updateActiveNav(route.page);
  const app = document.getElementById('app');

  switch (route.page) {
    case 'home':      renderHome(app); break;
    case 'feed':      renderFeed(app); break;
    case 'detail':    await renderDetail(app, route.id); break;
    case 'admin':     renderAdmin(app); break;
    case 'about':     renderAbout(app); break;
    default:          renderHome(app); break;
  }
}

function updateActiveNav(page) {
  document.querySelectorAll('.nav-link').forEach(link => {
    const rp = link.dataset.route;
    link.setAttribute('aria-current', (rp === '/' && page === 'home') || rp === `/${page}` ? 'true' : 'false');
  });
}

// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('nav-toggle');
  const links  = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    // Close mobile menu on link click
    links.addEventListener('click', e => {
      if (e.target.closest('.nav-link')) {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
});

window.addEventListener('hashchange', route);

// ── Page: Home (Landing) ───────────────────────────────────────

async function renderHome(app) {
  const facts = await getAllFacts();
  const featured = facts.find(f => f.featured && f.status === 'published');
  const recent   = facts.filter(f => f.featured !== true && f.status === 'published').slice(0, 3);

  app.innerHTML = `
    <main class="page">
      <!-- Hero -->
      <section class="hero section-gap fade-in-up">
        <p class="text-overline">Veritas Libera</p>
        <h1 class="heading-xl">Overené fakty.<br><span class="highlight-green">Dnes.</span></h1>
        <p class="hero-subtitle">Verejný priestor pre overené fakty s pozitívnym obsahom. Každé tvrdenie má overiteľný zdroj.</p>
        <div class="cta-row">
          <a href="#/feed" class="btn btn-primary">
            <span class="btn-icon">📰</span> Zobraziť denný prehľad
          </a>
          <a href="#/about" class="btn btn-secondary">
            <span class="btn-icon">ℹ️</span> O projekte
          </a>
        </div>
      </section>

      <!-- How it works -->
      <section class="section-gap">
        <div class="container container--wide">
          <p class="text-overline" style="text-align:center;margin-bottom:1rem;">Ako to funguje</p>
          <h2 class="heading-md" style="text-align:center;margin-bottom:2rem;">Kurátor vyberá. Zdroje overujú.</h2>
          <div class="features-grid">
            <div class="feature-card fade-in-up fade-in-up-delay-1">
              <div class="feature-icon">✍️</div>
              <h3>Kurátorský výber</h3>
              <p>Fakty nie sú používateľsky generované. Kurátori starostlivo vyberajú overené informácie zo spoľahlivých zdrojov.</p>
            </div>
            <div class="feature-card fade-in-up fade-in-up-delay-2">
              <div class="feature-icon">🔍</div>
              <h3>Overené zdroje</h3>
              <p>Každé fakto má priamo odkaz na primárny zdroj — vedeckú štúdiu, oficiálnu štatistiku alebo overiteľnú správu.</p>
            </div>
            <div class="feature-card fade-in-up fade-in-up-delay-3">
              <div class="feature-icon">🌱</div>
              <h3>Pozitívny content</h3>
              <p>Zameriavame sa na riešenia, úspechy a konštruktívny pokrok. Fakty, ktoré inšpirujú, nie rozdeľujú.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Featured fact -->
      ${featured ? `
      <section class="section-gap">
        <div class="container">
          <p class="text-overline">Dnešný vybraný fakt</p>
          <div class="fact-card fact-card--featured" onclick="navigate('#/fact/${featured.id}')" tabindex="0" role="link" aria-label="Prečítať fakt">
            <div class="fact-card__meta">
              <span class="badge badge--verified">✓ Overený fakt</span>
              <span class="badge badge--category">${getCategory(featured.category).icon} ${getCategory(featured.category).label}</span>
            </div>
            <p class="fact-card__text">"${escapeHtml(featured.text)}"</p>
            <div class="fact-card__footer">
              <span class="fact-card__author">${escapeHtml(featured.author)}</span>
              <span class="text-small">${relativeDate(featured.createdAt)}</span>
            </div>
          </div>
        </div>
      </section>
      ` : ''}

      <!-- Recent facts -->
      ${recent.length ? `
      <section class="section-gap">
        <div class="container">
          <h2 class="heading-md" style="margin-bottom:1.5rem;">Nedávne fakty</h2>
          ${recent.map(f => renderFactCardHTML(f)).join('')}
          <div style="text-align:center;margin-top:2rem;">
            <a href="#/feed" class="btn btn-secondary">Zobraziť všetko →</a>
          </div>
        </div>
      </section>
      ` : ''}
    </main>
  `;
}

// ── Page: Feed (Daily overview) ────────────────────────────────

let feedCategory = 'all';

async function renderFeed(app) {
  const facts = await getAllFacts();
  const published = facts.filter(f => f.status === 'published');
  published.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  app.innerHTML = `
    <main class="page">
      <section class="section-gap">
        <div class="container container--wide">
          <div class="facts-header">
            <h1>Denný prehľad</h1>
            <span class="text-small">${published.length} fakt${published.length !== 1 ? 'ov' : ''}</span>
          </div>

          <!-- Category filters -->
          <div class="filters-bar" id="filters-bar">
            <button class="filter-chip active" data-cat="all">Všetky</button>
            ${CATEGORIES.map(c => `<button class="filter-chip" data-cat="${c.key}">${c.icon} ${c.label}</button>`).join('')}
          </div>

          <!-- Facts list -->
          <div id="facts-list">
            ${renderFactCardsHTML(published)}
          </div>
        </div>
      </section>
    </main>
  `;

  // Filter handlers
  document.getElementById('filters-bar').addEventListener('click', e => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    feedCategory = chip.dataset.cat;
    applyFeedFilter();
  });
}

function applyFeedFilter() {
  const facts = getCurrentFactsFromDOM();
  const filtered = feedCategory === 'all'
    ? facts
    : facts.filter(f => f.category === feedCategory);
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const container = document.getElementById('facts-list');
  if (!container) return;
  if (!filtered.length) {
    container.innerHTML = '<div class="empty-state"><p>V tejto kategórii zatiaľ žiadne fakty.</p></div>';
  } else {
    container.innerHTML = renderFactCardsHTML(filtered);
  }
}

function getCurrentFactsFromDOM() {
  // Quick access to facts already loaded in the page
  return window.__cachedFacts || [];
}

function renderFactCardsHTML(facts) {
  if (!facts.length) return '<div class="empty-state"><p>Zatiaľ žiadne overené fakty. Skontrolujte neskôr.</p></div>';
  return facts.map((f, i) => `
    <div class="fade-in-up fade-in-up-delay-${Math.min(i + 1, 3)}">${renderFactCardHTML(f)}</div>
  `).join('');
}

function renderFactCardHTML(f) {
  const cat = getCategory(f.category);
  return `
    <article class="fact-card" onclick="navigate('#/fact/${f.id}')" tabindex="0" role="link" aria-label="Prečítať: ${escapeHtml(f.text).slice(0,60)}...">
      <div class="fact-card__meta">
        <span class="badge badge--verified">✓ Overený</span>
        <span class="badge badge--category">${cat.icon} ${cat.label}</span>
        <span class="fact-card__date">${formatDate(f.createdAt)}</span>
      </div>
      <p class="fact-card__text">"${escapeHtml(f.text)}"</p>
      ${f.sourceLinks.length ? `
        <p class="fact-card__source">Zdroj: <a href="${escapeHtml(f.sourceLinks[0])}" target="_blank" rel="noopener">${escapeHtml(f.sourceLinks[0].slice(0,80))}${f.sourceLinks[0].length > 80 ? '…' : ''}</a></p>
      ` : ''}
      <div class="fact-card__footer">
        <span class="fact-card__author">Autor: ${escapeHtml(f.author)}</span>
        <span class="text-small">Otvorené ${f.views || 0}×</span>
      </div>
    </article>
  `;
}

// ── Page: Fact Detail ──────────────────────────────────────────

async function renderDetail(app, id) {
  app.innerHTML = '<main class="page"><div class="container"><div class="loading">Načítavam…</div></div></main>';

  const facts = await getAllFacts();
  const fact  = facts.find(f => f.id === id);

  if (!fact) {
    app.innerHTML = `
      <main class="page">
        <div class="container">
          <div class="empty-state">
            <p class="heading-md" style="margin-bottom:0.5rem;">Fakt nenájdený</p>
            <p>Tento fakt neexistuje alebo bol odstránený.</p>
            <a href="#/feed" class="btn btn-secondary" style="margin-top:1rem;">← Späť na prehľad</a>
          </div>
        </div>
      </main>
    `;
    return;
  }

  // Increment views
  fact.views = (fact.views || 0) + 1;
  saveFact(fact);

  const related = facts.filter(f => f.category === fact.category && f.id !== fact.id && f.status === 'published').slice(0, 3);
  const cat     = getCategory(fact.category);

  app.innerHTML = `
    <main class="page">
      <article class="fact-detail container">
        <a href="#/feed" class="fact-detail__back">← Späť na prehľad</a>

        <div class="fact-detail__header">
          <div class="fact-card__meta" style="margin-bottom:1rem;">
            <span class="badge badge--verified">✓ Overený fakt</span>
            <span class="badge badge--category">${cat.icon} ${cat.label}</span>
          </div>
          <h1>${escapeHtml(fact.text)}</h1>
        </div>

        <p class="fact-detail__body">
          ${escapeHtml(fact.text)}
        </p>

        <div class="fact-detail__meta">
          <span>📅 ${formatDate(fact.createdAt)}</span>
          <span>✍️ ${escapeHtml(fact.author)}</span>
          <span>👁️ ${fact.views || 0} zobrazení</span>
        </div>

        ${fact.sourceLinks.length ? `
          <div class="fact-detail__sources">
            <h2>Zdroje</h2>
            ${fact.sourceLinks.map(s => `
              <div class="source-item">
                <span>🔗</span>
                <a href="${escapeHtml(s)}" target="_blank" rel="noopener">${escapeHtml(s)}</a>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="share-row">
          <button class="btn btn-sm btn-secondary" onclick="copyShareLink('${fact.id}')">
            📋 Skopírovať odkaz
          </button>
        </div>

        ${related.length ? `
          <div class="fact-detail__related" style="margin-top:3rem;">
            <h2>Súvisiace fakty</h2>
            ${related.map(r => renderFactCardHTML(r)).join('')}
          </div>
        ` : ''}
      </article>
    </main>
  `;
}

function copyShareLink(id) {
  const url = `${location.origin}${location.pathname}#/fact/${id}`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => toast('Odkaz skopírovaný!'));
  } else {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = url;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast('Odkaz skopírovaný!');
  }
}

// ── Page: Admin ────────────────────────────────────────────────

let adminLoggedIn = false;

function renderAdmin(app) {
  // Login gate
  if (!adminLoggedIn) {
    app.innerHTML = `
      <main class="page">
        <section class="admin-login container">
          <p class="text-overline">Admin panel</p>
          <h1 class="heading-lg">Správa faktov</h1>
          <p class="text-subtitle" style="margin:0 auto;">Prihláste sa pre správu kurátorského obsahu.</p>
          <form id="admin-login-form">
            <input type="password" id="admin-password" placeholder="Heslo" autocomplete="current-password" required>
            <button type="submit" class="btn btn-primary" style="width:100%;">Prihlásiť sa</button>
          </form>
          <a href="#/" class="btn btn-secondary" style="margin-top:1rem;display:inline-flex;">← Späť na domov</a>
        </section>
      </main>
    `;
    document.getElementById('admin-login-form').addEventListener('submit', e => {
      e.preventDefault();
      const pw = document.getElementById('admin-password').value;
      if (pw === ADMIN_PASSWORD_HASH) {
        adminLoggedIn = true;
        renderAdminDashboard(app);
      } else {
        toast('Nesprávne heslo');
      }
    });
    return;
  }

  renderAdminDashboard(app);
}

async function renderAdminDashboard(app) {
  const facts = await getAllFacts();
  const total     = facts.length;
  const todayStr  = new Date().toISOString().slice(0, 10);
  const publishedToday = facts.filter(f => f.status === 'published' && f.createdAt.slice(0,10) === todayStr).length;
  const cats      = new Set(facts.map(f => f.category));

  app.innerHTML = `
    <main class="page">
      <section class="admin-panel container">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2rem;flex-wrap:wrap;gap:0.75rem;">
          <div>
            <p class="text-overline">Admin panel</p>
            <h1 class="heading-lg">Správa faktov</h1>
          </div>
          <button class="btn btn-sm btn-secondary" onclick="adminLogout()">Odhlásiť</button>
        </div>

        <!-- Stats -->
        <div class="admin-stats">
          <div class="stat-card">
            <div class="stat-value">${total}</div>
            <div class="stat-label">Celkom faktov</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${publishedToday}</div>
            <div class="stat-label">Dnes publikovaných</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${cats.size}</div>
            <div class="stat-label">Kategórií</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${facts.reduce((s,f) => s + (f.views||0), 0).toLocaleString('sk-SK')}</div>
            <div class="stat-label">Zobrazení</div>
          </div>
        </div>

        <!-- Add / edit form -->
        <div class="admin-form" id="admin-add-form">
          <h2 id="form-title">Pridať nový fakt</h2>
          <form id="fact-form">
            <input type="hidden" id="edit-id" value="">
            <div class="form-group">
              <label for="fact-text">Text fakta *</label>
              <textarea id="fact-text" rows="4" required minlength="10"
                placeholder="Napíš overené tvrdenie, ktoré chceš zverejniť…"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="fact-category">Kategória</label>
                <select id="fact-category">
                  ${CATEGORIES.map(c => `<option value="${c.key}">${c.icon} ${c.label}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="fact-author">Autor / kurátor</label>
                <input type="text" id="fact-author" placeholder="Kurátorský tím VL">
              </div>
            </div>
            <div class="form-group">
              <label for="fact-sources">Zdroje (každý URL na novom riadku)</label>
              <textarea id="fact-sources" rows="3"
                placeholder="https://example.com/source&#10;https://another.com/data"></textarea>
            </div>
            <div class="form-actions" style="align-items:center;">
              <div class="check-group">
                <input type="checkbox" id="fact-featured">
                <label for="fact-featured">Zvýrazniť ako dnešný fakt</label>
              </div>
              <div class="check-group">
                <input type="checkbox" id="fact-draft" checked>
                <label for="fact-draft">Uložiť ako koncept (nie je viditeľný)</label>
              </div>
            </div>
            <div class="form-actions" style="margin-top:1rem;">
              <button type="submit" class="btn btn-primary">💾 Uložiť fakt</button>
              <button type="reset" class="btn btn-secondary" onclick="resetAdminForm()">Vyčistiť</button>
            </div>
          </form>
        </div>

        <!-- Fact list -->
        <div class="fact-list">
          <h2>Všetky fakty</h2>
          <div id="fact-management-table">
            ${renderFactManagementTable(facts)}
          </div>
        </div>
      </section>
    </main>
  `;

  // Form submission
  document.getElementById('fact-form').addEventListener('submit', async e => {
    e.preventDefault();
    const editId = document.getElementById('edit-id').value;
    const text       = document.getElementById('fact-text').value.trim();
    const category   = document.getElementById('fact-category').value;
    const author     = document.getElementById('fact-author').value.trim() || 'Kurátorský tím VL';
    const sourcesRaw = document.getElementById('fact-sources').value.trim();
    const sourceLinks = sourcesRaw.split('\n').map(s => s.trim()).filter(Boolean);
    const featured   = document.getElementById('fact-featured').checked;
    const isDraft    = document.getElementById('fact-draft').checked;

    let fact;
    if (editId) {
      fact = normalizeFact(loadLocalFacts().find(f => f.id === editId) || {});
      Object.assign(fact, { text, category, author, sourceLinks, featured, status: isDraft ? 'draft' : 'published' });
      fact.updatedAt = new Date().toISOString();
    } else {
      fact = normalizeFact({ text, category, sourceLinks, author, featured });
      fact.status = isDraft ? 'draft' : 'published';
      fact.createdAt = new Date().toISOString();
    }

    await saveFact(fact, true);
    toast(editId ? 'Fakt aktualizovaný!' : 'Fakt pridaný!');
    renderAdminDashboard(document.getElementById('app'));
  });
}

function renderFactManagementTable(facts) {
  if (!facts.length) {
    return '<div class="empty-state"><p>Žiadne fakty. Pridaj prvý!</p></div>';
  }
  // Sort newest first
  facts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return `
    <table class="list-table">
      <thead>
        <tr>
          <th>Status</th>
          <th>Kategória</th>
          <th>Text</th>
          <th>Dátum</th>
          <th>Akcie</th>
        </tr>
      </thead>
      <tbody>
        ${facts.map(f => {
          const cat = getCategory(f.category);
          const statusLabel = f.status === 'published' ? '✅' : '📝';
          const shortText = (f.text || '').slice(0, 60) + ((f.text || '').length > 60 ? '…' : '');
          return `
            <tr>
              <td>${statusLabel} ${f.status}</td>
              <td>${cat.icon} ${cat.label}</td>
              <td title="${escapeHtml(f.text)}">${escapeHtml(shortText)}</td>
              <td>${formatDate(f.createdAt)}</td>
              <td>
                <div class="list-actions">
                  <button class="btn btn-sm btn-secondary" onclick="editFact('${f.id}')">✏️</button>
                  <button class="btn btn-sm btn-danger" onclick="confirmDelete('${f.id}', '${escapeHtml(shortText).replace(/'/g,"\\'")}')">🗑️</button>
                </div>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

function editFact(id) {
  const facts = loadLocalFacts();
  const fact = facts.find(f => f.id === id);
  if (!fact) return;

  document.getElementById('edit-id').value = fact.id;
  document.getElementById('fact-text').value = fact.text;
  document.getElementById('fact-category').value = fact.category;
  document.getElementById('fact-author').value = fact.author;
  document.getElementById('fact-sources').value = (fact.sourceLinks || []).join('\n');
  document.getElementById('fact-featured').checked = !!fact.featured;
  document.getElementById('fact-draft').checked = fact.status !== 'published';
  document.getElementById('form-title').textContent = 'Upraviť fakt';

  // Scroll to form
  document.getElementById('admin-add-form').scrollIntoView({ behavior: 'smooth' });
}

async function confirmDelete(id, text) {
  if (!confirm(`Naozaj odstrániť tento fakt?\n"${text.slice(0,80)}…" `)) return;
  await removeFact(id, true);
  toast('Fakt odstránený.');
  renderAdminDashboard(document.getElementById('app'));
}

function resetAdminForm() {
  document.getElementById('edit-id').value = '';
  document.getElementById('form-title').textContent = 'Pridať nový fakt';
}

function adminLogout() {
  adminLoggedIn = false;
  navigate('#/admin');
}

// Expose functions globally for inline onclick handlers
window.editFact     = editFact;
window.confirmDelete = confirmDelete;
window.adminLogout   = adminLogout;
window.copyShareLink = copyShareLink;
window.navigate      = navigate;

// ── Page: About ────────────────────────────────────────────────

function renderAbout(app) {
  app.innerHTML = `
    <main class="page">
      <section class="container">
        <div class="about-hero">
          <p class="text-overline">O projekte</p>
          <h1 class="heading-lg">Prečo Veritas Libera?</h1>
          <p class="text-subtitle" style="margin:0 auto;">Veríme, že verejný priestor potrebuje miesto pre overené fakty, konštruktívny obsah a pozitívnu perspektívu.</p>
        </div>

        <div class="about-section">
          <h2>Náš cieľ</h2>
          <p>Veritas Libera je platforma pre <strong>kurátorský výber overených faktov</strong>. Naše fakty pochádzajú z:</p>
          <ul class="about-list">
            <li>Peer-reviewed vedeckých publikácií</li>
            <li>Oficiálnych štátnej a medzinárodnej štatistiky</li>
            <li>Overiteľných spravodajských správ z dôveryhodných zdrojov</li>
            <li>Úspešných príbehov z celého sveta</li>
          </ul>
        </div>

        <div class="about-section">
          <h2>Metodológia overovania</h2>
          <p>Každý fakt prechádza trojfázovým procesom pred zverejnením:</p>
          <ol class="about-list" style="list-style:decimal;padding-left:2rem;">
            <li><strong>Zdrojová analýza</strong> — identifikujeme primárny zdroj (studium, dátová sada, oficiálna publikácia).</li>
            <li><strong>Nezávislá validácia</strong> — fakt skontroluje druhý kurátor proti rovnakému zdroju.</li>
            <li><strong>Kontextualizácia</strong> — pridávame kontext, aby nebolo možné fakto vzťahovať mimo rámec pôvodného zistenia.</li>
          </ol>
        </div>

        <div class="about-section">
          <h2>Rozdiel oproti iným platformám</h2>
          <p>Namiesto debaty a konfliktu stavíme na <strong>riešeniach a úspechoch</strong>. Nie každý názor si zaslúži platnou, ale každý overený pozitivity áno.</p>
          <p>Nekomentujeme, nesporieme. Len publikujeme overený materiál so zdrojmi.</p>
        </div>

        <div class="about-section">
          <h2>Kontakt</h2>
          <p>Máte fakt, ktorý by sme mali zverejniť, alebo návrh spolupráce?</p>
          <p><a href="mailto:info@veritaslibera.eu">✉️ info@veritaslibera.eu</a></p>
          <p class="text-small" style="margin-top:0.5rem;">Fakty zasielané čitateľmi musíme vlastne overiť, než ich zverejníme.</p>
        </div>

        <div class="about-section">
          <h2>Právne poznámky</h2>
          <p>Veritas Libera je verejný dobrovoľný projekt. Obsah slúži informačné účely. Zdieľané fakty majú vždy odkaz na pôvodný zdroj — používateľ si môže overiť pravdivosť sám.</p>
          <p>Platforma rešpektuje principy EU Digital Services Act (DSA) v oblasti transparentnosti a zodpovednosti obsahu.</p>
        </div>

        <div style="text-align:center;padding:3rem 0;">
          <a href="#/" class="btn btn-secondary">← Späť na domov</a>
        </div>
      </section>
    </main>
  `;
}

// ── Initial boot ───────────────────────────────────────────────

// Cache facts for feed filter operations (avoid re-fetching)
const _origGetAllFacts = getAllFacts;
getAllFacts = async function() {
  const facts = await _origGetAllFacts();
  window.__cachedFacts = facts;
  return facts;
};

route(); // initial paint
