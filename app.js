// Veritas Libera - SPA Router & App Logic
const API_BASE = window.location.hostname === 'veritaslibera.eu'
  ? 'https://veritaslibera-api.veritaslibera.workers.dev'
  : 'https://veritasliberaweb.milos-niznansky.workers.dev';

// Storage
const STORAGE_KEY = 'vl_claims';

function getClaims() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveClaims(claims) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(claims));
}

// Router
function getHash() {
  return window.location.hash || '#/';
}

function navigate(hash) {
  window.location.hash = hash;
}

// API calls
async function fetchClaimsFromAPI(status, limit = 50) {
  try {
    let url = `${API_BASE}/api/claims?limit=${limit}`;
    if (status && status !== 'all') url += `&status=${status}`;
    const res = await fetch(url);
    const data = await res.json();
    return data.claims || [];
  } catch (e) {
    return null;
  }
}

async function fetchClaimFromAPI(id) {
  try {
    const res = await fetch(`${API_BASE}/api/claim/${id}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.claim || null;
  } catch (e) {
    return null;
  }
}

async function createClaimFromAPI(data) {
  try {
    const res = await fetch(`${API_BASE}/api/claim/new`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function challengeClaimFromAPI(id, data) {
  try {
    const res = await fetch(`${API_BASE}/api/claim/${id}/challenge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function defendClaimFromAPI(id, data) {
  try {
    const res = await fetch(`${API_BASE}/api/claim/${id}/defend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch (e) {
    return null;
  }
}

// Render functions
function renderHome() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <main class="hero">
      <h1>Karty na stôl. <span class="highlight">Bez kecov.</span></h1>
      <p class="subtitle">Verejný priestor pre overovanie tvrdení. Povedz to. Dokáž to.</p>
      <p class="tagline">Žiadne mazanie. Žiadny ban. Len dôkazy a argumenty.</p>

      <div class="hero-actions">
        <a href="#/claim/new" class="btn btn-primary">
          <span class="btn-icon">📢</span> Zverejniť tvrdenie
        </a>
        <a href="#/how" class="btn btn-secondary">
          <span class="btn-icon">⚖️</span> Ako to funguje
        </a>
      </div>

      <div class="features">
        <div class="feature">
          <div class="feature-icon">🔓</div>
          <h3>Sloboda zverejnenia</h3>
          <p>Ktokoľvek môže zverejniť akékoľvek tvrdenie bez predbežnej cenzúry.</p>
        </div>
        <div class="feature">
          <div class="feature-icon">⚖️</div>
          <h3>Právo na obhajobu</h3>
          <p>Spochybnené tvrdenie dostane verejný priestor na obhajobu s dôkazmi.</p>
        </div>
        <div class="feature">
          <div class="feature-icon">📊</div>
          <h3>Dôkazový scoring</h3>
          <p>Verejná oponentúra určí viditeľnosť. Bez kazu, len reputácia.</p>
        </div>
      </div>

      <div class="recent-claims">
        <h2>Posledné tvrdenia</h2>
        <div class="claims-list" id="claims-list">
          <p class="loading">Načítavam tvrdenia...</p>
        </div>
      </div>
    </main>
  `;

  loadRecentClaims();
}

async function loadRecentClaims() {
  const container = document.getElementById('claims-list');

  // Try API first
  const apiClaims = await fetchClaimsFromAPI('active', 5);
  if (apiClaims && apiClaims.length) {
    renderClaimsList(container, apiClaims);
    return;
  }

  // Fallback to localStorage
  const claims = getClaims().filter(c => c.status === 'active');
  claims.sort((a, b) => b.score - a.score);
  renderClaimsList(container, claims.slice(0, 5));
}

function renderClaimsList(container, claims) {
  if (!claims.length) {
    container.innerHTML = '<p class="empty">Zatiaľ žiadne tvrdenia. Buď prvý!</p>';
    return;
  }

  container.innerHTML = claims.map(claim => `
    <div class="claim-card">
      <div class="claim-header">
        <span class="status-badge ${claim.status}">${getStatusLabel(claim.status)}</span>
        <span class="claim-category">${claim.category === 'claim' ? '📊 Fakt' : '💭 Názor'}</span>
        <span class="claim-score">Skóre: ${claim.score}</span>
      </div>
      <p class="claim-text">"${escapeHtml(claim.text)}"</p>
      <div class="claim-meta">
        <span class="claim-author">Autor: ${escapeHtml(claim.author || 'Anonym')}</span>
        <span class="claim-date">${formatDate(claim.createdAt)}</span>
        <span class="claim-challenges">${claim.challenges?.length || 0} výziev · ${claim.defenses?.length || 0} obhajob</span>
      </div>
      <a href="#/claim/${claim.id}" class="claim-link">Zobraziť detail →</a>
    </div>
  `).join('');
}

function renderClaimNew() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <main class="container">
      <h1>📢 Zverejniť tvrdenie</h1>
      <p class="subtitle">Napíš tvrdenie ktoré chceš zverejniť. Bude dostupné verejne a iní ho môžu spochybniť.</p>

      <form id="claim-form" class="claim-form">
        <div class="form-group">
          <label for="category">Typ tvrdenia</label>
          <div class="radio-group">
            <label class="radio-label">
              <input type="radio" name="category" value="claim" checked>
              <span class="radio-content">
                <span class="radio-icon">📊</span>
                <div>
                  <strong>Faktické tvrdenie</strong>
                  <span class="radio-desc">Overiteľné tvrdenie (dáta, fakty, výpovede)</span>
                </div>
              </span>
            </label>
            <label class="radio-label">
              <input type="radio" name="category" value="opinion">
              <span class="radio-content">
                <span class="radio-icon">💭</span>
                <div>
                  <strong>Názor / Opinion</strong>
                  <span class="radio-desc">Subjektívne hodnotenie (nie je podrobené scoringu)</span>
                </div>
              </span>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label for="text">Tvrdenie *</label>
          <textarea id="text" name="text" rows="5" required minlength="10"
            placeholder="Napíš tvrdenie (min. 10 znakov). Napr: 'X má 50% podiel na trhu'..."></textarea>
          <span class="char-count"><span id="char-count">0</span>/500</span>
        </div>

        <div class="form-group">
          <label for="sources">Zdroje (voliteľné)</label>
          <textarea id="sources" name="sources" rows="3"
            placeholder="URL linky k primárnym zdrojom (každý na novom riadku)"></textarea>
        </div>

        <div class="form-group">
          <label for="author">Meno / Anonymita</label>
          <input type="text" id="author" name="author" placeholder="Tvoje meno alebo nech prázdne pre anonymný účet">
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary">
            <span class="btn-icon">🚀</span> Zverejniť tvrdenie
          </button>
          <a href="#/" class="btn btn-secondary">Zrušiť</a>
        </div>
      </form>

      <div id="success-message" class="success-message" style="display:none;">
        <div class="success-icon">✅</div>
        <h2>Tvrdenie zverejnené!</h2>
        <p>Tvoje tvrdenie je teraz verejne dostupné. Iní ho môžu spochybniť a ty ho môžeš obhájiť.</p>
        <a href="#/claims" class="btn btn-primary">Zobraziť všetky tvrdenia</a>
      </div>
    </main>
  `;

  // Character counter
  const textarea = document.getElementById('text');
  const charCount = document.getElementById('char-count');
  textarea.addEventListener('input', () => {
    charCount.textContent = textarea.value.length;
  });

  // Form submission
  document.getElementById('claim-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const form = e.target;
    const text = form.text.value.trim();
    const category = form.category.value;
    const sources = form.sources.value.trim().split('\n').filter(s => s.trim());
    const author = form.author.value.trim() || null;

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="btn-icon">⏳</span> Zverejňujem...';

    // Try API first
    const result = await createClaimFromAPI({ text, category, sourceLinks: sources, author });

    if (result && result.success) {
      showSuccess();
      return;
    }

    // Fallback to localStorage
    const claims = getClaims();
    const newClaim = {
      id: `claim-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      author: author,
      text,
      category,
      status: 'active',
      score: 100,
      challenges: [],
      defenses: [],
      sourceLinks: sources,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    claims.push(newClaim);
    saveClaims(claims);

    showSuccess();
  });

  function showSuccess() {
    document.getElementById('claim-form').style.display = 'none';
    document.getElementById('success-message').style.display = 'block';
  }
}

function renderClaimDetail(id) {
  const app = document.getElementById('app');
  app.innerHTML = `
    <main class="container">
      <div id="loading" class="loading">Načítavam tvrdenie...</div>
      <div id="claim-detail" style="display:none;"></div>
      <div id="error-message" class="error" style="display:none;"></div>
    </main>
  `;

  // Try API first
  fetchClaimDetail(id);
}

async function fetchClaimDetail(id) {
  const claim = await fetchClaimFromAPI(id);

  if (claim) {
    renderClaimDetailHTML(id, claim);
    return;
  }

  // Fallback to localStorage
  const localClaims = getClaims();
  const localClaim = localClaims.find(c => c.id === id);

  if (localClaim) {
    renderClaimDetailHTML(id, localClaim);
    return;
  }

  // Not found
  document.getElementById('loading').style.display = 'none';
  document.getElementById('error-message').style.display = 'block';
  document.getElementById('error-message').textContent = 'Tvrdenie nebolo nájdené.';
}

function renderClaimDetailHTML(id, claim) {
  const container = document.getElementById('claim-detail');
  document.getElementById('loading').style.display = 'none';
  container.style.display = 'block';

  const statusLabels = {
    active: '✅ Aktívne',
    challenged: '⚠️ Spochybnené',
    defending: '🛡️ Obhajuje sa',
    resolved: '✅ Vyriešené',
    unsubstantiated: '❌ Nepodložené',
  };

  container.innerHTML = `
    <div class="claim-header">
      <span class="status-badge ${claim.status}" style="font-size:1.1rem;">${statusLabels[claim.status] || claim.status}</span>
      <span class="claim-score-display">Skóre: ${claim.score}</span>
    </div>

    <div class="claim-body">
      <p class="claim-text">"${escapeHtml(claim.text)}"</p>
      ${claim.sourceLinks && claim.sourceLinks.length ? `
        <div class="claim-sources">
          <h4>Zdroje:</h4>
          ${claim.sourceLinks.map(s => `<a href="${escapeHtml(s)}" target="_blank">${escapeHtml(s)}</a>`).join('<br>')}
        </div>
      ` : ''}
    </div>

    <div class="claim-meta">
      <span class="claim-author">Autor: ${escapeHtml(claim.author || 'Anonym')}</span>
      <span class="claim-date">${formatDate(claim.createdAt)}</span>
      <span class="claim-challenges">${claim.challenges?.length || 0} výziev · ${claim.defenses?.length || 0} obhajob</span>
    </div>

    <div class="score-explanation">
      <details>
        <summary>📊 Ako funguje scoring?</summary>
        <div class="score-details">
          <p><strong>Začiatok:</strong> Skóre 100</p>
          <p><strong>Challenge:</strong> -15 za každú validnú výzvu</p>
          <p><strong>Obhajoba:</strong> +10 za obhajobu s dôkazmi</p>
          <p><strong>Nepodložené:</strong> Ak autor nepodloží po 48h → neutrálny štítok</p>
          <p><strong>Skóre 0:</strong> Žiadna algoritmická viditeľnosť</p>
        </div>
      </details>
    </div>

    <div class="challenges-section">
      <h2>⚖️ Výzvy <span class="challenges-count">(${claim.challenges?.length || 0})</span></h2>
      <div class="challenges-list" id="challenges-list">
        ${(claim.challenges || []).length ? (claim.challenges || []).map(c => `
          <div class="challenge-card">
            <div class="challenge-meta">
              <span>${escapeHtml(c.challenger || 'Anonym')}</span>
              <span>${formatDate(c.createdAt)}</span>
            </div>
            <p class="challenge-reasoning"><strong>Výzva:</strong> ${escapeHtml(c.reasoning)}</p>
            ${c.evidence ? `<p class="challenge-evidence"><strong>Dôkazy:</strong> ${escapeHtml(c.evidence)}</p>` : ''}
            ${c.sourceLinks && c.sourceLinks.length ? `
              <div class="challenge-sources">
                <strong>Zdroje:</strong>
                ${c.sourceLinks.map(s => `<a href="${escapeHtml(s)}" target="_blank">${escapeHtml(s)}</a>`).join(' · ')}
              </div>
            ` : ''}
          </div>
        `).join('') : '<p class="empty">Zatiaľ žiadne výzvy.</p>'}
      </div>

      ${(claim.status === 'active' || claim.status === 'challenged') ? `
        <div class="challenge-form-container">
          <h3>Spochybniť toto tvrdenie</h3>
          <p class="challenge-hint">Výzva musí byť založená na faktickej nepresnosti (nie nesúhlas). Pridaj zdroje a dôkazy.</p>
          <form id="challenge-form" class="challenge-form">
            <div class="form-group">
              <label for="challenge-reasoning">Prečo spochybňuješ?</label>
              <textarea id="challenge-reasoning" rows="4" required minlength="5"
                placeholder="Napíš prečo je toto tvrdenie nepresné..."></textarea>
            </div>
            <div class="form-group">
              <label for="challenge-evidence">Dôkazy / counter-evidence</label>
              <textarea id="challenge-evidence" rows="3"
                placeholder="Pridaj counter-dáta, štúdie, alebo logickú nesúdnosť..."></textarea>
            </div>
            <div class="form-group">
              <label for="challenge-sources">Zdroje</label>
              <textarea id="challenge-sources" rows="2"
                placeholder="URL linky k dôkazom (každý na novom riadku)"></textarea>
            </div>
            <button type="submit" class="btn btn-secondary">
              <span class="btn-icon">⚔️</span> Spochybniť tvrdenie
            </button>
          </form>
        </div>
      ` : ''}
    </div>

    <div class="defenses-section">
      <h2>🛡️ Obhajoby <span class="defenses-count">(${claim.defenses?.length || 0})</span></h2>
      <div class="defenses-list" id="defenses-list">
        ${(claim.defenses || []).length ? (claim.defenses || []).map(d => `
          <div class="defense-card">
            <div class="defense-meta">
              <span>${escapeHtml(d.author || 'Autor')}</span>
              <span>${formatDate(d.createdAt)}</span>
            </div>
            <p class="defense-text"><strong>Obhajoba:</strong> ${escapeHtml(d.text)}</p>
            ${d.evidence ? `<p class="defense-evidence"><strong>Dôkazy:</strong> ${escapeHtml(d.evidence)}</p>` : ''}
            ${d.sourceLinks && d.sourceLinks.length ? `
              <div class="defense-sources">
                <strong>Zdroje:</strong>
                ${d.sourceLinks.map(s => `<a href="${escapeHtml(s)}" target="_blank">${escapeHtml(s)}</a>`).join(' · ')}
              </div>
            ` : ''}
          </div>
        `).join('') : '<p class="empty">Zatiaľ žiadne obhajoby.</p>'}
      </div>

      ${(claim.status === 'challenged' && (claim.defenses || []).length === 0) ? `
        <div class="defense-form-container">
          <h3>Obháj svoje tvrdenie</h3>
          <p class="defense-hint">Máš 48h na obhajobu. Predlož primárne zdroje, dáta, metodiku.</p>
          <form id="defense-form" class="defense-form">
            <div class="form-group">
              <label for="defense-text">Tvoja obhajoba</label>
              <textarea id="defense-text" rows="5" required minlength="10"
                placeholder="Obháj svoje tvrdenie s dôkazmi..."></textarea>
            </div>
            <div class="form-group">
              <label for="defense-evidence">Dôkazy / primárne zdroje</label>
              <textarea id="defense-evidence" rows="3"
                placeholder="Pridaj primárne dáta, štúdie, metodiku..."></textarea>
            </div>
            <div class="form-group">
              <label for="defense-sources">Zdroje</label>
              <textarea id="defense-sources" rows="2"
                placeholder="URL linky k primárnym zdrojom..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary">
              <span class="btn-icon">🛡️</span> Predložiť obhajobu
            </button>
          </form>
        </div>
      ` : ''}
    </div>

    <div class="claim-actions">
      <a href="#/claims" class="btn btn-secondary">← Späť na zoznam</a>
      <a href="#/claim/new" class="btn btn-primary">📢 Nové tvrdenie</a>
    </div>
  `;

  // Challenge form
  const challengeForm = document.getElementById('challenge-form');
  if (challengeForm) {
    challengeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const reasoning = document.getElementById('challenge-reasoning').value.trim();
      const evidence = document.getElementById('challenge-evidence').value.trim();
      const sources = document.getElementById('challenge-sources').value.trim().split('\n').filter(s => s.trim());

      const btn = challengeForm.querySelector('button');
      btn.disabled = true;
      btn.innerHTML = '<span class="btn-icon">⏳</span> Spochybňujem...';

      // Try API
      const result = await challengeClaimFromAPI(id, { reasoning, evidence, sourceLinks: sources });

      if (result && result.success) {
        alert('Výzva bola odoslaná!');
        fetchClaimDetail(id);
        return;
      }

      // Fallback to localStorage
      const claims = getClaims();
      const claim = claims.find(c => c.id === id);
      if (claim) {
        claim.challenges.push({
          reasoning, evidence, sourceLinks: sources,
          challenger: 'anon-local-' + Math.random().toString(36).substr(2, 6),
          createdAt: new Date().toISOString(),
        });
        claim.status = 'challenged';
        claim.score = Math.max(0, claim.score - 15);
        saveClaims(claims);
        fetchClaimDetail(id);
      }

      btn.disabled = false;
      btn.innerHTML = '<span class="btn-icon">⚔️</span> Spochybniť tvrdenie';
    });
  }

  // Defense form
  const defenseForm = document.getElementById('defense-form');
  if (defenseForm) {
    defenseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = document.getElementById('defense-text').value.trim();
      const evidence = document.getElementById('defense-evidence').value.trim();
      const sources = document.getElementById('defense-sources').value.trim().split('\n').filter(s => s.trim());

      const btn = defenseForm.querySelector('button');
      btn.disabled = true;
      btn.innerHTML = '<span class="btn-icon">⏳</span> Predkladám obhajobu...';

      // Try API
      const result = await defendClaimFromAPI(id, { defense: text, evidence, sourceLinks: sources });

      if (result && result.success) {
        alert('Obhajoba bola predložená!');
        fetchClaimDetail(id);
        return;
      }

      // Fallback to localStorage
      const claims = getClaims();
      const claim = claims.find(c => c.id === id);
      if (claim) {
        claim.defenses.push({
          text, evidence, sourceLinks: sources,
          author: claim.author,
          createdAt: new Date().toISOString(),
        });
        claim.status = 'defending';
        claim.score = Math.min(100, claim.score + 10);
        saveClaims(claims);
        fetchClaimDetail(id);
      }

      btn.disabled = false;
      btn.innerHTML = '<span class="btn-icon">🛡️</span> Predložiť obhajobu';
    });
  }
}

function renderClaims() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <main class="container">
      <h1>📋 Všetky tvrdenia</h1>
      <p class="subtitle">Verejný zoznam všetkých zverejnených tvrdení, zoradených podľa skóre.</p>

      <div class="filters">
        <select id="filter-status" class="filter-select">
          <option value="all">Všetky stavy</option>
          <option value="active">Aktívne</option>
          <option value="challenged">Spochybnené</option>
          <option value="defending">Obhajujú sa</option>
          <option value="unsubstantiated">Nepodložené</option>
        </select>
        <select id="filter-category" class="filter-select">
          <option value="all">Všetky typy</option>
          <option value="claim">Faktické</option>
          <option value="opinion">Názory</option>
        </select>
        <button id="refresh-btn" class="btn btn-secondary">
          <span class="btn-icon">🔄</span> Obnoviť
        </button>
      </div>

      <div id="claims-list" class="claims-list">
        <p class="loading">Načítavam tvrdenia...</p>
      </div>
    </main>
  `;

  loadAllClaims();

  document.getElementById('filter-status').addEventListener('change', loadAllClaims);
  document.getElementById('filter-category').addEventListener('change', loadAllClaims);
  document.getElementById('refresh-btn').addEventListener('click', loadAllClaims);
}

async function loadAllClaims() {
  const status = document.getElementById('filter-status').value;
  const category = document.getElementById('filter-category').value;
  const container = document.getElementById('claims-list');

  // Try API
  const apiClaims = await fetchClaimsFromAPI(status);
  let claims = apiClaims || [];

  if (category !== 'all') {
    claims = claims.filter(c => c.category === category);
  }

  if (claims.length) {
    renderClaimsList(container, claims);
    return;
  }

  // Fallback to localStorage
  claims = getClaims();
  if (status !== 'all') {
    claims = claims.filter(c => c.status === status);
  }
  if (category !== 'all') {
    claims = claims.filter(c => c.category === category);
  }
  claims.sort((a, b) => b.score - a.score);
  renderClaimsList(container, claims);
}

function renderHow() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <main class="container">
      <h1>⚖️ Ako to funguje</h1>
      <p class="subtitle">Princípy, pravidlá a mechanizmus platformy Veritas Libera.</p>

      <div class="how-content">
        <section class="section">
          <h2>🔓 Princíp 1: Sloboda zverejnenia</h2>
          <p>Ktokoľvek môže zverejniť akékoľvek tvrdenie bez predbežnej cenzúry. Žiadne schválenie, žiadne moderovanie pred zverejnením.</p>
          <p><strong>Ako to funguje:</strong> Klikneš "Zverejniť tvrdenie", napíšes čo chceš povedať, a je to verejne dostupné.</p>
        </section>

        <section class="section">
          <h2>⚖️ Princíp 2: Právo na obhajobu</h2>
          <p>Keď niekto spochybní tvoje tvrdenie, nedostaneš ban ani mazanie. Dostaneš verejný priestor na obhajobu s dôkazmi.</p>
          <p><strong>Timeframe:</strong> Autor má 48 hodín na obhajobu po výzve. Ak nepredloží dôkazy, tvrdenie dostane neutrálny štítok.</p>
        </section>

        <section class="section">
          <h2>📊 Princíp 3: Dôkazový scoring</h2>
          <p>Skóre určuje viditeľnosť tvrdenia v algoritme. Transparentné, open-source, auditable.</p>
          <div class="score-table">
            <table>
              <thead><tr><th>Udalosť</th><th>Zmena skóre</th></tr></thead>
              <tbody>
                <tr><td>Zverejnenie</td><td>+100 (začiatok)</td></tr>
                <tr><td>Validná výzva</td><td>-15</td></tr>
                <tr><td>Obhajoba s dôkazmi</td><td>+10</td></tr>
                <tr><td>Neobhajoba po 48h</td><td>-30</td></tr>
                <tr><td>Skóre = 0</td><td>Neutrálny štítok, žiadna viditeľnosť</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="section">
          <h2>🛡️ Princíp 4: Žiadne mazanie</h2>
          <p>Tvrdenia sa nikdy nemažú. Ak autor nepodloží tvrdenie, dostane neutrálny štítok: <em>"Autor sa rozhodol toto tvrdenie nepodložiť dôkazmi"</em>. Tvrdenie zostáva viditeľné, len sa zmení jeho viditeľnosť v algoritme.</p>
        </section>

        <section class="section">
          <h2>🎯 Categorization: Claim vs Opinion</h2>
          <p><strong>Faktické tvrdenia (Claim):</strong> Overiteľné tvrdenia (dáta, fakty, výpovede). Podrobené scoringu.</p>
          <p><strong>Názory (Opinion):</strong> Subjektívne hodnotenia. Nie sú podrobené scoringu ani výzvam.</p>
          <ul>
            <li><strong>Claim:</strong> "X má 50% podiel na trhu" → podrobené scoringu</li>
            <li><strong>Opinion:</strong> "X je zlé" → nie je podrobené scoringu</li>
          </ul>
        </section>

        <section class="section">
          <h2>⚠️ Anti-manipulation</h2>
          <ul>
            <li><strong>Cooldown:</strong> 1 výzva na tvrdenie za 24h</li>
            <li><strong>Limit:</strong> Max 5 výziev na tvrdenie (po tom close)</li>
            <li><strong>Anonymita:</strong> Autori sú anonymní (anon-XXXXX), reputácia trackovaná</li>
            <li><strong>Community moderation:</strong> Validita výziev overená komunitou</li>
          </ul>
        </section>

        <section class="section">
          <h2>📜 Legal framework</h2>
          <p>Platforma je v súlade s EÚ DSA (Digital Services Act):</p>
          <ul>
            <li><strong>Right to reply:</strong> Autor má právo odpovedať na výzvu</li>
            <li><strong>Transparency:</strong> Scoring algoritmus je open-source</li>
            <li><strong>Appeal:</strong> User môže appeal scoring decision</li>
            <li><strong>No deletion:</strong> Tvrdenia sa nikdy nemažú</li>
          </ul>
        </section>
      </div>

      <div class="cta-section">
        <a href="#/claim/new" class="btn btn-primary">
          <span class="btn-icon">📢</span> Skúsiť teraz
        </a>
        <a href="#/" class="btn btn-secondary">Späť na domov</a>
      </div>
    </main>
  `;
}

function renderPrivacy() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <main class="container">
      <h1>🔒 Privacy Policy</h1>
      <p class="subtitle">Posledná aktualizácia: December 2026</p>

      <div class="how-content">
        <section class="section">
          <h2>1. Údaje ktoré zbierame</h2>
          <p>Veritas Libera nepozerá ani nepredáva žiadne osobné údaje. Tvrdenia sú anonymné (anon-XXXXX).</p>
          <ul>
            <li><strong>Local Storage:</strong> Dáta sa uchovávajú lokálne v prehliadači (localStorage)</li>
            <li><strong>API (voliteľné):</strong> Ak je backend aktívny, dáta sa uchovávajú v Workers KV</li>
            <li><strong>IP adresy:</strong> Nie sú zbierané ani logované</li>
          </ul>
        </section>

        <section class="section">
          <h2>2. Cookies</h2>
          <p>Platforma nepoužíva cookies. Všetky dáta sú v localStorage prehliadača.</p>
        </section>

        <section class="section">
          <h2>3. Cookies</h2>
          <p>Platforma nepoužíva cookies. Všetky dáta sú v localStorage prehliadača.</p>
        </section>

        <section class="section">
          <h2>4. Contact</h2>
          <p>Pre otázky: <a href="mailto:info@veritaslibera.eu">info@veritaslibera.eu</a></p>
        </section>
      </div>
    </main>
  `;
}

function renderTerms() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <main class="container">
      <h1>📜 Podmienky používania</h1>
      <p class="subtitle">Posledná aktualizácia: December 2026</p>

      <div class="how-content">
        <section class="section">
          <h2>1. Princíp žiadnej cenzúry</h2>
          <p>Veritas Libera neprovedie žiadne mazanie, blokovanie ani cenzúru obsahu. Tvrdenia zostávajú viditeľné navždy.</p>
        </section>

        <section class="section">
          <h2>2. Právo na obhajobu</h2>
          <p>Každý autor má právo obhájiť svoje tvrdenie pred verejnosťou. Výzvy musia byť založené na faktickej nepresnosti.</p>
        </section>

        <section class="section">
          <h2>3. Anti-manipulation</h2>
          <p>Platforma má opatrenia proti game-theory útokom (cooldown, limit výziev, community moderation).</p>
        </section>

        <section class="section">
          <h2>4. Legal compliance</h2>
          <p>Platforma dodržiava EÚ DSA (Digital Services Act). Žiadna manipulácia algoritmom bez transparentnosti.</p>
        </section>

        <section class="section">
          <h2>5. Contact</h2>
          <p>Pre otázky: <a href="mailto:info@veritaslibera.eu">info@veritaslibera.eu</a></p>
        </section>
      </div>
    </main>
  `;
}

// Utility functions
function getStatusLabel(status) {
  const labels = {
    active: 'Aktívne',
    challenged: 'Spochybnené',
    defending: 'Obhajuje sa',
    resolved: 'Vyriešené',
    unsubstantiated: 'Nepodložené',
  };
  return labels[status] || status;
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('sk-SK', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Router
function route() {
  const hash = getHash();

  if (hash === '#/' || hash === '#' || hash === '') {
    renderHome();
  } else if (hash === '#/claim/new') {
    renderClaimNew();
  } else if (hash.startsWith('#/claim/')) {
    const id = hash.replace('#/claim/', '');
    renderClaimDetail(id);
  } else if (hash === '#/claims') {
    renderClaims();
  } else if (hash === '#/how') {
    renderHow();
  } else if (hash === '#/privacy') {
    renderPrivacy();
  } else if (hash === '#/terms') {
    renderTerms();
  } else {
    renderHome();
  }
}

// Initialize
window.addEventListener('hashchange', route);
route();
