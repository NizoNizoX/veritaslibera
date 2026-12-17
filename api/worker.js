// Veritas Libera — Cloudflare Workers KV API
// CRUD for curated verified facts. MVP password gate via body.password.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const method = request.method;

    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json',
    };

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

    // ── Not found ───────────────────────────────────────────
    return jsonResponse({ error: 'Not found' }, corsHeaders, 404);
  },
};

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
