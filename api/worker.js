// Veritas Libera - API Worker
// Stores claims in Workers KV namespace
// Endpoints: /api/claim, /api/claim/:id, /api/claim/:id/challenge, /api/claim/:id/defend

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const method = request.method;

    // CORS headers
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json',
    };

    if (method === 'OPTIONS') {
      return new Response(null, { headers });
    }

    // API routes
    if (url.pathname === '/api/claims' && method === 'GET') {
      return handleGetClaims(env, url);
    }

    if (url.pathname === '/api/claim/new' && method === 'POST') {
      return handleCreateClaim(env, request);
    }

    const claimMatch = url.pathname.match(/^\/api\/claim\/([^/]+)$/);
    if (claimMatch && method === 'GET') {
      return handleGetClaim(env, claimMatch[1]);
    }

    const challengeMatch = url.pathname.match(/^\/api\/claim\/([^/]+)\/challenge$/);
    if (challengeMatch && method === 'POST') {
      return handleChallenge(env, challengeMatch[1], request);
    }

    const defendMatch = url.pathname.match(/^\/api\/claim\/([^/]+)\/defend$/);
    if (defendMatch && method === 'POST') {
      return handleDefend(env, defendMatch[1], request);
    }

    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers,
    });
  },
};

async function handleGetClaims(env, url) {
  const status = url.searchParams.get('status') || 'active';
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const offset = parseInt(url.searchParams.get('offset') || '0');

  const claims = await env.CLAIMS.list({ prefix: 'claim:', limit, offset });
  const claimsList = [];

  for (const key of claims.keys) {
    const data = await env.CLAIMS.get(key);
    if (data) {
      const claim = JSON.parse(data);
      if (status === 'active' || claim.status === status) {
        claimsList.push(claim);
      }
    }
  }

  // Sort by score descending
  claimsList.sort((a, b) => b.score - a.score);

  return new Response(JSON.stringify({ claims: claimsList, total: claimsList.length }), {
    headers: { 'Content-Type': 'application/json' },
  });
}

async function handleCreateClaim(env, request) {
  const body = await request.json();
  const { text, category, sourceLinks } = body;

  if (!text || text.length < 10) {
    return new Response(JSON.stringify({ error: 'Claim must be at least 10 characters' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const id = `claim-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const now = new Date().toISOString();

  const claim = {
    id,
    author: `anon-${Math.random().toString(36).substr(2, 8)}`,
    text: text.trim(),
    category: category || 'claim', // 'claim' or 'opinion'
    status: 'active',
    score: 100,
    createdAt: now,
    updatedAt: now,
    challenges: [],
    defenses: [],
    sourceLinks: sourceLinks || [],
  };

  await env.CLAIMS.put(`claim:${id}`, JSON.stringify(claim));

  return new Response(JSON.stringify({ claim, success: true }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function handleGetClaim(env, id) {
  const data = await env.CLAIMS.get(`claim:${id}`);
  if (!data) {
    return new Response(JSON.stringify({ error: 'Claim not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const claim = JSON.parse(data);
  return new Response(JSON.stringify({ claim }), {
    headers: { 'Content-Type': 'application/json' },
  });
}

async function handleChallenge(env, id, request) {
  const body = await request.json();
  const { reasoning, evidence, sourceLinks } = body;

  if (!reasoning || reasoning.length < 5) {
    return new Response(JSON.stringify({ error: 'Challenge reasoning must be at least 5 characters' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const data = await env.CLAIMS.get(`claim:${id}`);
  if (!data) {
    return new Response(JSON.stringify({ error: 'Claim not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const claim = JSON.parse(data);
  const now = new Date().toISOString();

  const challenge = {
    id: `challenge-${Date.now()}`,
    challenger: `anon-${Math.random().toString(36).substr(2, 8)}`,
    reasoning: reasoning.trim(),
    evidence: evidence || '',
    sourceLinks: sourceLinks || [],
    createdAt: now,
  };

  claim.challenges.push(challenge);
  claim.status = 'challenged';
  claim.score = Math.max(0, claim.score - 15);
  claim.updatedAt = now;

  await env.CLAIMS.put(`claim:${id}`, JSON.stringify(claim));

  return new Response(JSON.stringify({ challenge, claim, success: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function handleDefend(env, id, request) {
  const body = await request.json();
  const { defense, evidence, sourceLinks } = body;

  if (!defense || defense.length < 10) {
    return new Response(JSON.stringify({ error: 'Defense must be at least 10 characters' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const data = await env.CLAIMS.get(`claim:${id}`);
  if (!data) {
    return new Response(JSON.stringify({ error: 'Claim not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const claim = JSON.parse(data);
  const now = new Date().toISOString();

  const defenseRecord = {
    id: `defense-${Date.now()}`,
    author: claim.author,
    text: defense.trim(),
    evidence: evidence || '',
    sourceLinks: sourceLinks || [],
    createdAt: now,
  };

  claim.defenses.push(defenseRecord);
  claim.status = 'defending';
  claim.score = Math.min(100, claim.score + 10);
  claim.updatedAt = now;

  await env.CLAIMS.put(`claim:${id}`, JSON.stringify(claim));

  return new Response(JSON.stringify({ defense: defenseRecord, claim, success: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
