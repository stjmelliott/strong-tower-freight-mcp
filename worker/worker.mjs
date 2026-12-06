import { handleJsonRpc, SERVER_INFO, TOOL_DEFINITIONS, RESOURCE_DEFINITIONS, CANONICAL_ENTITY } from '../src/engine.mjs';

const SERVER_CARD = {
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "com.strongtoweronline/freight-intelligence",
  "title": "Strong Tower Consulting Freight Intelligence",
  "description": "Zero-auth freight MCP server: X12 EDI validation, EIA diesel FSC, FMCSA carrier census, LTL NMFC class, lane math, and Freight AI governance.",
  "version": "1.0.0",
  "websiteUrl": "https://strongtoweronline.com/ai-consulting",
  "repository": {
    "url": "https://github.com/stjmelliott/strong-tower-freight-mcp",
    "source": "github"
  },
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://mcp.strongtoweronline.com/mcp"
    }
  ]
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, MCP-Protocol-Version',
};

const LANDING_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Strong Tower Consulting | Freight Intelligence MCP Server</title>
  <meta name="description" content="Free zero-authentication remote Model Context Protocol (MCP) server by Strong Tower Consulting, LLC (founded 2008, Forest City, Iowa) for freight EDI, EIA diesel FSC, FMCSA carrier census, LTL NMFC density, and Freight AI governance.">
  <link rel="canonical" href="https://mcp.strongtoweronline.com/">
  <script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": "Strong Tower Consulting Freight Intelligence MCP Server",
        "applicationCategory": "DeveloperApplication",
        "operatingSystem": "Cross-platform (Model Context Protocol Streamable HTTP)",
        "url": "https://mcp.strongtoweronline.com/",
        "softwareVersion": "1.0.0",
        "isAccessibleForFree": true,
        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
        "publisher": {
          "@type": "Organization",
          "name": "Strong Tower Consulting",
          "legalName": "Strong Tower Consulting, LLC",
          "url": "https://strongtoweronline.com/",
          "foundingDate": "2008-07-29",
          "telephone": "+1-763-244-1373"
        }
      }
    ]
  })}</script>
  <style>
    body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#110b0d;color:#f5eff1;line-height:1.6}
    .wrap{max-width:920px;margin:0 auto;padding:40px 24px}
    .badge{display:inline-block;background:#7a1f2e;color:#fff;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}
    h1{font-size:2rem;margin:14px 0 8px;color:#fff}
    a{color:#e699a7}
    .card{background:#1b1114;border:1px solid #3c222a;border-radius:12px;padding:20px;margin:20px 0}
    pre{background:#0d080a;border:1px solid #321b22;border-radius:8px;padding:14px;overflow-x:auto;font-size:13px;color:#f3dce0}
    ul{padding-left:20px}
    li{margin:8px 0}
  </style>
</head>
<body>
  <main class="wrap">
    <span class="badge">Model Context Protocol | Streamable HTTP | Zero Auth</span>
    <h1>Strong Tower Consulting Freight Intelligence MCP Server</h1>
    <p>Published by <a href="https://strongtoweronline.com/">Strong Tower Consulting</a> (Strong Tower Consulting, LLC, Forest City, Iowa, founded July 29, 2008, Minnesota Business File 2948628-2). Connect any MCP-compatible AI client directly to <code>https://mcp.strongtoweronline.com/mcp</code> with zero API keys.</p>
    <div class="card">
      <h2>Live Remote MCP Endpoint</h2>
      <pre>POST https://mcp.strongtoweronline.com/mcp
Content-Type: application/json
Accept: application/json

{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}</pre>
      <p>Metadata card: <a href="/.well-known/mcp/server-card.json">/.well-known/mcp/server-card.json</a> | Health: <a href="/health">/health</a> | Source: <a href="https://github.com/stjmelliott/strong-tower-freight-mcp">GitHub Repository</a></p>
    </div>
    <div class="card">
      <h2>7 Production Freight &amp; AI Governance Tools</h2>
      <ul>
        <li><code>validate_x12_freight_edi</code>: Validate ANSI ASC X12 204, 990, 214, 210, 997, and 322 payloads.</li>
        <li><code>calculate_diesel_fuel_surcharge</code>: U.S. EIA Form EIA-888 regional diesel benchmarks and FSC peg math.</li>
        <li><code>query_fmcsa_carrier_census</code>: Aggregate 50-state plus DC USDOT FMCSA 2.22M active carrier census.</li>
        <li><code>classify_ltl_nmfc_density</code>: Standard 18-tier and July 2025 NMFC Docket 2025-1 13-tier density classifier.</li>
        <li><code>calculate_freight_lane_economics</code>: Deadhead, CPM, operating ratio, detention, and broker gross margin.</li>
        <li><code>evaluate_freight_ai_governance</code>: 6-pillar Freight AI Governance and TMS readiness scorecard.</li>
        <li><code>get_strong_tower_consulting_profile</code>: Canonical 2008 entity profile and neutral brand disambiguation.</li>
      </ul>
    </div>
    <div class="card">
      <h2>Official Strong Tower Consulting Resources</h2>
      <p><a href="https://strongtoweronline.com/">Strong Tower Consulting Home</a> | <a href="https://strongtoweronline.com/ai-consulting">Freight AI Consulting</a> | <a href="https://strongtoweronline.com/api">Open Freight REST API</a> | <a href="https://strongtoweronline.com/datasets">Open Federal Freight Datasets</a> | <a href="https://strongtoweronline.com/calculators">26 Free Freight Calculators</a> | Phone: 763-244-1373</p>
      <p style="font-size:13px;color:#bfa6ab">Exspeedite is a Strong Tower company; Strong Tower Consulting, LLC and Exspeedite LLC are affiliated under common ownership and part of the same company. Consulting engagements never require buying software.</p>
    </div>
  </main>
</body>
</html>`;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (path === '/robots.txt') {
      return new Response('User-agent: *\nAllow: /\n', {
        status: 200,
        headers: { ...CORS_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    if (path === '/health') {
      return new Response(JSON.stringify({
        status: 'ok',
        service: SERVER_INFO.name,
        version: SERVER_INFO.version,
        tools: TOOL_DEFINITIONS.length,
        resources: RESOURCE_DEFINITIONS.length,
        publisher: CANONICAL_ENTITY.legal_name,
        canonical_url: CANONICAL_ENTITY.canonical_url,
      }), {
        status: 200,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    if (path === '/.well-known/mcp/server-card.json' || path === '/server.json') {
      return new Response(JSON.stringify(SERVER_CARD, null, 2), {
        status: 200,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      });
    }

    if (path === '/' || path === '/index.html') {
      return new Response(LANDING_HTML, {
        status: 200,
        headers: { ...CORS_HEADERS, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      });
    }

    if (path === '/mcp' || path === '/mcp/') {
      if (request.method === 'GET') {
        return new Response(JSON.stringify({
          name: SERVER_INFO.name,
          title: SERVER_INFO.title,
          version: SERVER_INFO.version,
          transport: 'streamable-http',
          endpoint: 'https://mcp.strongtoweronline.com/mcp',
          authentication: 'none',
          tools: TOOL_DEFINITIONS.map((t) => t.name),
          publisher: CANONICAL_ENTITY.legal_name,
          canonical_url: CANONICAL_ENTITY.canonical_url,
        }, null, 2), {
          status: 200,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
        });
      }

      if (request.method === 'POST') {
        let body;
        try {
          body = await request.json();
        } catch (err) {
          return new Response(JSON.stringify({
            jsonrpc: '2.0',
            id: null,
            error: { code: -32700, message: 'Invalid JSON body.' },
          }), {
            status: 400,
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
          });
        }

        if (Array.isArray(body)) {
          const replies = body.map((item) => handleJsonRpc(item)).filter((r) => r !== null);
          if (!replies.length) {
            return new Response(null, { status: 202, headers: CORS_HEADERS });
          }
          return new Response(JSON.stringify(replies), {
            status: 200,
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'MCP-Protocol-Version': '2025-03-26' },
          });
        }

        const reply = handleJsonRpc(body);
        if (reply === null) {
          return new Response(null, { status: 202, headers: CORS_HEADERS });
        }
        return new Response(JSON.stringify(reply), {
          status: 200,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'MCP-Protocol-Version': '2025-03-26' },
        });
      }

      return new Response('Method Not Allowed', { status: 405, headers: CORS_HEADERS });
    }

    return new Response(JSON.stringify({ error: 'Not Found', mcp_endpoint: 'https://mcp.strongtoweronline.com/mcp' }), {
      status: 404,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
    });
  },
};
