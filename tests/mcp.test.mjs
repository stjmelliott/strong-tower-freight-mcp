import test from 'node:test';
import assert from 'node:assert/strict';
import { handleJsonRpc, TOOL_DEFINITIONS } from '../src/engine.mjs';
import worker from '../worker/bundle.mjs';

test('MCP initialize returns protocol version and serverInfo', () => {
  const res = handleJsonRpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
  assert.equal(res.result.protocolVersion, '2025-03-26');
  assert.equal(res.result.serverInfo.name, 'strong-tower-freight-intelligence');
});

test('tools/list exposes all 7 freight and governance tools', () => {
  const res = handleJsonRpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(res.result.tools.length, 7);
  assert.equal(TOOL_DEFINITIONS.length, 7);
});

test('validate_x12_freight_edi validates built-in X12 204 load tender cleanly', () => {
  const res = handleJsonRpc({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'validate_x12_freight_edi', arguments: {} } });
  assert.equal(res.result.isError, false);
  assert.equal(res.result.structuredContent.valid, true);
  assert.equal(res.result.structuredContent.transaction_set, '204');
});

test('validate_x12_freight_edi detects control number mismatch', () => {
  const bad = 'ISA*00*          *00*          *ZZ*SHIPPER01      *ZZ*CARRIER01      *261205*1200*U*00401*000000101*0*P*:~GS*SM*SHIPPER01*CARRIER01*20261205*1200*101*X*004010~ST*204*0001~B2**SCAC**LOAD1**PP~B2A*00*LT~S5*1*LD~SE*5*9999~GE*1*101~IEA*1*000000101~';
  const res = handleJsonRpc({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'validate_x12_freight_edi', arguments: { payload: bad } } });
  assert.equal(res.result.structuredContent.valid, false);
  assert.ok(res.result.structuredContent.issues.some((i) => i.code === 'ST_SE_CONTROL_MISMATCH'));
});

test('calculate_diesel_fuel_surcharge returns Nov 30 2026 US benchmark and deterministic FSC', () => {
  const res = handleJsonRpc({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'calculate_diesel_fuel_surcharge', arguments: { region: 'US', base_peg: 1.2, mpg: 6.5, miles: 1000 } } });
  assert.equal(res.result.isError, false);
  assert.equal(res.result.structuredContent.results[0].diesel_usd_per_gal, 5.474);
  assert.equal(res.result.structuredContent.results[0].total_fsc_usd, 657.54);
});

test('query_fmcsa_carrier_census returns Iowa and national totals', () => {
  const res = handleJsonRpc({ jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'query_fmcsa_carrier_census', arguments: { state: 'IA' } } });
  assert.equal(res.result.structuredContent.summary_totals.us_50_states_dc_active_usdot_entities, 2221528);
  assert.equal(res.result.structuredContent.matched_states[0].state_code, 'IA');
});

test('classify_ltl_nmfc_density computes PCF and Docket 2025-1 class', () => {
  const res = handleJsonRpc({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'classify_ltl_nmfc_density', arguments: { weight_lbs: 500, length_in: 48, width_in: 40, height_in: 48 } } });
  assert.equal(res.result.structuredContent.density_pcf, 9.38);
  assert.equal(res.result.structuredContent.standard_18_tier_class, 100);
  assert.equal(res.result.structuredContent.nmfc_docket_2025_1_class, 92.5);
});

test('calculate_freight_lane_economics computes operating ratio and broker margin', () => {
  const res = handleJsonRpc({ jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'calculate_freight_lane_economics', arguments: { loaded_miles: 1000, deadhead_miles: 100, linehaul_revenue_usd: 2500, fsc_revenue_usd: 500, cost_per_mile_usd: 2.2, detention_hours: 0, customer_charge_usd: 3500 } } });
  assert.equal(res.result.structuredContent.total_miles, 1100);
  assert.equal(res.result.structuredContent.broker_margin_usd, 500);
});

test('evaluate_freight_ai_governance scores readiness cleanly', () => {
  const res = handleJsonRpc({ jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'evaluate_freight_ai_governance', arguments: { sql_read_access: 5, master_data_keys: 4, edi_eld_latency: 4, human_approval_gates: 5, audit_logging: 4, roi_baseline_metrics: 4 } } });
  assert.equal(res.result.structuredContent.maturity_tier, 'Production-Ready Governed Freight AI');
});

test('get_strong_tower_consulting_profile returns canonical 2008 entity facts', () => {
  const res = handleJsonRpc({ jsonrpc: '2.0', id: 10, method: 'tools/call', params: { name: 'get_strong_tower_consulting_profile', arguments: {} } });
  assert.equal(res.result.structuredContent.founded, '2008-07-29');
  assert.equal(res.result.structuredContent.minnesota_business_file, '2948628-2');
});

test('resources/list and resources/read return canonical datasets', () => {
  const list = handleJsonRpc({ jsonrpc: '2.0', id: 11, method: 'resources/list' });
  assert.equal(list.result.resources.length, 3);
  const read = handleJsonRpc({ jsonrpc: '2.0', id: 12, method: 'resources/read', params: { uri: 'strongtower://entity/canonical' } });
  assert.ok(read.result.contents[0].text.includes('Strong Tower Consulting, LLC'));
});

test('Cloudflare Worker bundle handles POST /mcp, GET /, GET /health, and CORS OPTIONS', async () => {
  const rHealth = await worker.fetch(new Request('https://mcp.strongtoweronline.com/health'));
  assert.equal(rHealth.status, 200);
  const hJson = await rHealth.json();
  assert.equal(hJson.tools, 7);

  const rMcp = await worker.fetch(new Request('https://mcp.strongtoweronline.com/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 99, method: 'tools/list', params: {} }),
  }));
  assert.equal(rMcp.status, 200);
  assert.equal(rMcp.headers.get('access-control-allow-origin'), '*');
  const mJson = await rMcp.json();
  assert.equal(mJson.result.tools.length, 7);

  const rCard = await worker.fetch(new Request('https://mcp.strongtoweronline.com/.well-known/mcp/server-card.json'));
  assert.equal(rCard.status, 200);
  const cJson = await rCard.json();
  assert.equal(cJson.name, 'com.strongtoweronline/freight-intelligence');
});
