// Veritas Libera — Cloudflare Workers KV API
// CRUD for curated verified facts. MVP password gate via body.password.

export default {
  async fetch(request, env) {
    try {
    const url = new URL(request.url);
    const method = request.method;

    const origin = request.headers.get('Origin') || '';
    const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : null;
    const corsHeaders = {
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Content-Type': 'application/json',
    };
    if (allowOrigin) {
      corsHeaders['Access-Control-Allow-Origin'] = allowOrigin;
      corsHeaders['Vary'] = 'Origin';
    }

    if (method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // ── GET /api/facts ──────────────────────────────────────
    if (url.pathname === '/api/facts' && method === 'GET') {
      const status = url.searchParams.get('status');
      const limit  = parseInt(url.searchParams.get('limit') || '100');
      const offset = parseInt(url.searchParams.get('offset') || '0');

      const list   = await env.FACTS.list({ prefix: 'fact:', limit, offset });
      const facts  = [];
      const batch  = env.FACTS.batch();

      for (const key of list.keys) {
        batch.get(key.name);
      }

      const results = await batch;

      for (let i = 0; i < results.length; i++) {
        const result = results[i];
        if (!result.ok) continue;
        const f = JSON.parse(result.value);
        if (!status || f.status === status) {
          facts.push(f);
        }
      }

      return jsonResponse({ facts }, corsHeaders);
    }

    // ── GET /api/fact/:id ───────────────────────────────────
    const idMatch = url.pathname.match(/^\/api\/fact\/([^/]+)$/);
    if (idMatch && method === 'GET') {
      const id = decodeURIComponent(idMatch[1]);
      const raw = await env.FACTS.get(`fact:${id}`);
      if (!raw) return jsonError('Fact not found', 404, corsHeaders);
      return jsonResponse({ fact: JSON.parse(raw) }, corsHeaders);
    }

    // ── POST /api/fact (create) ─────────────────────────────
    if (url.pathname === '/api/fact' && method === 'POST') {
      const { password, ...body } = await request.json();
      if (password !== env.ADMIN_PASSWORD) {
        return jsonError('Unauthorized', 401, corsHeaders);
      }

      const id = uid(body.id);
      const now = new Date().toISOString();
      const sources = Array.isArray(body.sourceLinks)
        ? body.sourceLinks
        : body.sources?.split('\n').filter(Boolean) || [];

      const fact = {
        id,
        text: (body.text || '').trim(),
        category: body.category || 'society',
        status: body.draft ? 'draft' : 'published',
        sourceLinks: sources,
        author: body.author || 'Kurátorský tím VL',
        createdAt: now,
        updatedAt: now,
        featured: Boolean(body.featured),
        views: 0,
      };

      await env.FACTS.put(`fact:${id}`, JSON.stringify(fact));
      return jsonResponse({ success: true, fact }, corsHeaders, 201);
    }

    // ── DELETE /api/fact/:id ────────────────────────────────
    if (idMatch && method === 'DELETE') {
      const { password } = await request.json();
      if (password !== env.ADMIN_PASSWORD) {
        return jsonError('Unauthorized', 401, corsHeaders);
      }
      const id = decodeURIComponent(idMatch[1]);
      try { await env.FACTS.delete(`fact:${id}`); } catch (_) {}
      return jsonResponse({ deleted: id }, corsHeaders);
    }

    // ── POST /api/submit (public case suggestion → KV inbox) ─
    if (url.pathname === '/api/submit' && method === 'POST') {
      if (!env.INBOX) return jsonError('Inbox not configured', 503, corsHeaders);

      let body;
      try { body = await request.json(); } catch (_) { body = null; }
      if (!body || typeof body !== 'object') {
        return jsonResponse({ ok: false, error: 'invalid' }, corsHeaders);
      }

      // Honeypot: real users never fill the hidden "website" field.
      // Answer 200 {ok:false} so the bot learns nothing.
      if (typeof body.website === 'string' && body.website.trim() !== '') {
        return jsonResponse({ ok: false, error: 'spam' }, corsHeaders);
      }

      const ip = request.headers.get('cf-connecting-ip') || 'local';
      const rateKey = `rate:${ip}`;
      const used = parseInt((await env.INBOX.get(rateKey)) || '0', 10) || 0;
      if (used >= 3) {
        return jsonResponse({ ok: false, error: 'limit' }, corsHeaders);
      }

      const title   = typeof body.title === 'string' ? body.title.trim() : '';
      const desc    = typeof body.desc === 'string' ? body.desc.trim() : '';
      const country = typeof body.country === 'string' ? body.country.trim() : '';
      const sources = Array.isArray(body.sources)
        ? body.sources.map(s => (typeof s === 'string' ? s.trim() : ''))
        : [];
      const contact = typeof body.contact === 'string' ? body.contact.trim() : '';

      const fields = [];
      if (title.length < 3 || title.length > 120) fields.push('title');
      if (desc.length < 20 || desc.length > 1500) fields.push('desc');
      if (country.length < 2 || country.length > 8) fields.push('country');
      if (sources.length < 3 || sources.length > 10 || !sources.every(isHttpUrl)) fields.push('sources');
      if (contact.length > 80) fields.push('contact');
      if (fields.length) {
        return jsonResponse({ ok: false, error: 'invalid', fields }, corsHeaders);
      }

      const record = {
        ts: Date.now(),
        ip,
        status: 'novy',
        title,
        country,
        desc,
        sources,
        contact,
      };
      const key = `inbox:${record.ts}-${hex4()}`;
      await env.INBOX.put(rateKey, String(used + 1), { expirationTtl: 3600 });
      await env.INBOX.put(key, JSON.stringify(record), { expirationTtl: 180 * 24 * 3600 });
      return jsonResponse({ ok: true }, corsHeaders);
    }

    // ── POST /api/inbox/status (admin updates a suggestion's status) ──
    if (url.pathname === '/api/inbox/status' && method === 'POST') {
      if (!env.ADMIN_TOKEN) return jsonError('Admin token not configured', 503, corsHeaders);
      const auth = request.headers.get('Authorization') || '';
      if (auth !== `Bearer ${env.ADMIN_TOKEN}`) return jsonError('Unauthorized', 401, corsHeaders);
      if (!env.INBOX) return jsonError('Inbox not configured', 503, corsHeaders);
      let body; try { body = await request.json(); } catch (_) { body = null; }
      const id = body && typeof body.id === 'string' ? body.id : '';
      const status = body && typeof body.status === 'string' ? body.status : '';
      if (!id.startsWith('inbox:') || !['novy', 'overuje_sa', 'zamietnuta', 'publikovana'].includes(status)) {
        return jsonResponse({ ok: false, error: 'invalid' }, corsHeaders);
      }
      const raw = await env.INBOX.get(id);
      if (!raw) return jsonResponse({ ok: false, error: 'not_found' }, corsHeaders);
      let rec; try { rec = JSON.parse(raw); } catch (_) { rec = {}; }
      rec.status = status; rec.updated = Date.now();
      const ttlLeft = 180 * 24 * 3600;
      await env.INBOX.put(id, JSON.stringify(rec), { expirationTtl: ttlLeft });
      return jsonResponse({ ok: true }, corsHeaders);
    }

    // ── GET /api/inbox (admin list of suggestions) ──────────
    if (url.pathname === '/api/inbox' && method === 'GET') {
      if (!env.ADMIN_TOKEN) return jsonError('Admin token not configured', 503, corsHeaders);
      const auth = request.headers.get('Authorization') || '';
      if (auth !== `Bearer ${env.ADMIN_TOKEN}`) {
        return jsonError('Unauthorized', 401, corsHeaders);
      }
      if (!env.INBOX) return jsonError('Inbox not configured', 503, corsHeaders);

      const entries = [];
      let cursor;
      do {
        const list = await env.INBOX.list({ prefix: 'inbox:', cursor });
        for (const key of list.keys) {
          const raw = await env.INBOX.get(key.name);
          if (!raw) continue;
          try { entries.push({ id: key.name, ...JSON.parse(raw) }); } catch (_) {}
        }
        cursor = list.list_complete ? undefined : list.cursor;
      } while (cursor);

      entries.sort((a, b) => (b.ts || 0) - (a.ts || 0) || (b.id > a.id ? 1 : -1));
      return jsonResponse({ ok: true, count: entries.length, inbox: entries }, corsHeaders);
    }

    // ── Not found ───────────────────────────────────────────
    return jsonResponse({ error: 'Not found' }, corsHeaders, 404);
    } catch (err) {
      return new Response(JSON.stringify({ ok: false, crash: String(err && err.message || err) }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
  },
};

// Public origins allowed to call the API cross-origin.
const ALLOWED_ORIGINS = [
  'https://veritaslibera.eu',
  'http://127.0.0.1:8792',
  'https://nizonizox.github.io',
];

// ── Helpers ───────────────────────────────────────────────────

function jsonBody(obj, headers, status = 200) {
  return new Response(JSON.stringify(obj), {
    headers: { ...headers, 'Content-Type': 'application/json' },
    status,
  });
}

function jsonError(msg, status, headers) {
  return jsonBody({ error: msg }, headers, status);
}

function jsonResponse(data, headers, status = 200) {
  return jsonBody(data, headers, status);
}

function uid(preferred) {
  if (preferred) return preferred;
  try { return crypto.randomUUID(); } catch (_) {}
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function isHttpUrl(s) {
  if (typeof s !== 'string' || !/^https?:\/\//i.test(s)) return false;
  try { new URL(s); return true; } catch (_) { return false; }
}

function hex4() {
  try {
    const b = new Uint8Array(2);
    crypto.getRandomValues(b);
    return [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  } catch (_) {
    return Math.random().toString(16).slice(2, 6).padEnd(4, '0');
  }
}
