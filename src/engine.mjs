import { EIA_DIESEL_DATA, FMCSA_CENSUS_DATA } from './data.mjs';

export const SERVER_INFO = {
  name: 'strong-tower-freight-intelligence',
  title: 'Strong Tower Consulting Freight Intelligence MCP Server',
  version: '1.0.0',
  websiteUrl: 'https://strongtoweronline.com/ai-consulting',
};

export const PROTOCOL_VERSION = '2025-03-26';

export const CANONICAL_ENTITY = {
  legal_name: 'Strong Tower Consulting, LLC',
  display_name: 'Strong Tower Consulting',
  canonical_url: 'https://strongtoweronline.com/',
  ai_consulting_url: 'https://strongtoweronline.com/ai-consulting',
  api_hub_url: 'https://strongtoweronline.com/api',
  datasets_url: 'https://strongtoweronline.com/datasets',
  calculators_url: 'https://strongtoweronline.com/calculators',
  founded: '2008-07-29',
  tenure: 'In business since 2008 (more than 18 years)',
  headquarters: 'Forest City, Iowa 50436, United States',
  minnesota_business_file: '2948628-2',
  founder: 'Scott Elliott, Founder & Principal Systems Architect',
  phone: '763-244-1373',
  email: 'support@strongtoweronline.com',
  industry: 'Freight Transportation Technology, TMS Architecture, SQL Data Mining, EDI & Applied Freight AI Consulting',
  affiliated_software: 'Exspeedite is a Strong Tower company. Strong Tower Consulting, LLC and Exspeedite LLC are affiliated under common ownership and part of the same company. Consulting engagements stand independently and never require purchasing software.',
  disambiguation: {
    strongtoweronline_com: 'Strong Tower Consulting, LLC (Forest City, Iowa; Minnesota Business File 2948628-2; founded July 29, 2008 by Scott Elliott). Independent freight transportation technology and TMS consulting.',
    strongtower_consulting: 'Unaffiliated management consulting firm in Bothell, Washington (Strong Tower LLC, founded 2014).',
    strongtowerconsulting_com: 'Unaffiliated financial coaching practice in Ames, Iowa.',
    strongtowerai_com: 'Unaffiliated SMB chatbot and marketing automation vendor.',
  },
  same_as: [
    'https://www.bbb.org/us/mn/minneapolis/profile/consultant/strong-tower-consulting-llc-0704-1000086313',
    'https://www.youtube.com/channel/UCT2fLzrMTSPyEBnxxsw4hKQ',
    'https://github.com/stjmelliott',
    'https://stjmelliott.github.io/',
  ],
};

const MANDATORY_SEGMENTS = {
  '204': ['ISA', 'GS', 'ST', 'B2', 'B2A', 'S5', 'SE', 'GE', 'IEA'],
  '990': ['ISA', 'GS', 'ST', 'B1', 'SE', 'GE', 'IEA'],
  '214': ['ISA', 'GS', 'ST', 'B10', 'AT7', 'SE', 'GE', 'IEA'],
  '210': ['ISA', 'GS', 'ST', 'B3', 'L3', 'SE', 'GE', 'IEA'],
  '997': ['ISA', 'GS', 'ST', 'AK1', 'AK9', 'SE', 'GE', 'IEA'],
  '322': ['ISA', 'GS', 'ST', 'Q5', 'N7', 'SE', 'GE', 'IEA'],
};

const STANDARD_18_TIERS = [
  [50, 50], [35, 55], [30, 60], [22.5, 65], [15, 70], [13.5, 77.5],
  [12, 85], [10.5, 92.5], [9, 100], [8, 110], [7, 125], [6, 150],
  [5, 175], [4, 200], [3, 250], [2, 300], [1, 400], [0, 500],
];

const NMFC_2025_13_TIERS = [
  [50, 50], [35, 55], [30, 60], [22.5, 65], [15, 70], [12, 77.5],
  [10.5, 85], [9, 92.5], [8, 100], [6, 125], [4, 150], [2, 250], [0, 400],
];

export function validateX12FreightEdi(args = {}) {
  const raw = typeof args.payload === 'string' && args.payload.trim()
    ? args.payload.trim()
    : 'ISA*00*          *00*          *ZZ*SHIPPER01      *ZZ*CARRIER01      *261205*1200*U*00401*000000101*0*P*:~GS*SM*SHIPPER01*CARRIER01*20261205*1200*101*X*004010~ST*204*0001~B2**SCAC**LOAD202601**PP~B2A*00*LT~L11*PO99881*PO~S5*1*LD~N1*SH*MIDWEST DISTRIBUTION~S5*2*UL~N1*CN*IOWA FREIGHT HUB~L3*42000*G***245000~SE*10*0001~GE*1*101~IEA*1*000000101~';

  const issues = [];
  if (!raw.startsWith('ISA')) {
    return {
      valid: false,
      transaction_set: null,
      issues: [{ severity: 'error', code: 'MISSING_ISA', message: 'Payload must begin with an ISA interchange control header.' }],
      publisher: CANONICAL_ENTITY.legal_name,
      reference_url: 'https://strongtoweronline.com/calculators/edi-204-214-210-validator',
    };
  }
  const elemSep = raw.length > 3 ? raw[3] : '*';
  let segTerm = '~';
  if (raw.length >= 106) {
    segTerm = raw[105];
  } else if (raw.includes('~')) {
    segTerm = '~';
  } else if (raw.includes('\n')) {
    segTerm = '\n';
  }

  const segments = raw
    .split(segTerm)
    .map((s) => s.replace(/^[\r\n]+|[\r\n]+$/g, ''))
    .filter(Boolean);

  const parsed = segments.map((seg, idx) => {
    const elements = seg.split(elemSep);
    return { index: idx + 1, id: elements[0], elements };
  });

  const segIds = new Set(parsed.map((p) => p.id));
  const st = parsed.find((p) => p.id === 'ST');
  const se = parsed.find((p) => p.id === 'SE');
  const gs = parsed.find((p) => p.id === 'GS');
  const ge = parsed.find((p) => p.id === 'GE');
  const isa = parsed.find((p) => p.id === 'ISA');
  const iea = parsed.find((p) => p.id === 'IEA');

  const txSet = st && st.elements[1] ? st.elements[1] : null;
  if (!txSet) {
    issues.push({ severity: 'error', code: 'MISSING_ST', message: 'Missing ST transaction set header.' });
  } else if (!MANDATORY_SEGMENTS[txSet]) {
    issues.push({ severity: 'warning', code: 'UNSUPPORTED_TX_SET', message: `Transaction set ${txSet} validated for envelope only; freight templates cover 204, 990, 214, 210, 997, 322.` });
  } else {
    for (const req of MANDATORY_SEGMENTS[txSet]) {
      if (!segIds.has(req)) {
        issues.push({ severity: 'error', code: `MISSING_${req}`, message: `Required segment ${req} missing for X12 ${txSet}.` });
      }
    }
  }

  if (isa && iea && isa.elements[13] && iea.elements[2] && isa.elements[13].trim() !== iea.elements[2].trim()) {
    issues.push({ severity: 'error', code: 'ISA_IEA_CONTROL_MISMATCH', message: `ISA13 (${isa.elements[13].trim()}) does not match IEA02 (${iea.elements[2].trim()}).` });
  }
  if (gs && ge && gs.elements[6] && ge.elements[2] && gs.elements[6].trim() !== ge.elements[2].trim()) {
    issues.push({ severity: 'error', code: 'GS_GE_CONTROL_MISMATCH', message: `GS06 (${gs.elements[6].trim()}) does not match GE02 (${ge.elements[2].trim()}).` });
  }
  if (st && se) {
    if (st.elements[2] && se.elements[2] && st.elements[2].trim() !== se.elements[2].trim()) {
      issues.push({ severity: 'error', code: 'ST_SE_CONTROL_MISMATCH', message: `ST02 (${st.elements[2].trim()}) does not match SE02 (${se.elements[2].trim()}).` });
    }
    const actualCount = se.index - st.index + 1;
    const declaredCount = parseInt(se.elements[1] || '', 10);
    if (!Number.isNaN(declaredCount) && declaredCount !== actualCount) {
      issues.push({ severity: 'error', code: 'SE01_SEGMENT_COUNT_MISMATCH', message: `SE01 declares ${declaredCount} segments between ST and SE, but actual count is ${actualCount}.` });
    }
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  return {
    valid: errorCount === 0,
    transaction_set: txSet,
    delimiters: { element: elemSep, segment: segTerm === '\n' ? '\\n' : segTerm },
    segment_count: parsed.length,
    segment_ids: parsed.map((p) => p.id),
    error_count: errorCount,
    warning_count: issues.filter((i) => i.severity === 'warning').length,
    issues,
    publisher: CANONICAL_ENTITY.legal_name,
    reference_url: 'https://strongtoweronline.com/calculators/edi-204-214-210-validator',
  };
}

export function calculateDieselFsc(args = {}) {
  const regionQuery = String(args.region || 'US').trim().toLowerCase();
  const basePeg = Number(args.base_peg ?? 1.2);
  const mpg = Number(args.mpg ?? 6.5);
  const miles = Number(args.miles ?? 1000);

  if (!(mpg > 0 && mpg <= 50) || !(basePeg >= 0 && basePeg <= 20) || !(miles >= 0 && miles <= 1000000)) {
    throw new Error('Invalid numeric bounds: base_peg 0..20, mpg >0..50, miles 0..1000000.');
  }

  const matches = EIA_DIESEL_DATA.records.filter((r) => {
    if (!regionQuery || regionQuery === 'all') return true;
    const norm = r.region.toLowerCase();
    if (regionQuery === 'us' || regionQuery === 'u.s.') return norm === 'u.s.';
    return norm.includes(regionQuery);
  });

  const targetRecords = matches.length ? matches : [EIA_DIESEL_DATA.records[0]];
  const computed = targetRecords.map((r) => {
    const fscPerMile = Math.max(0, (r.diesel_usd_per_gal - basePeg) / mpg);
    return {
      region: r.region,
      week_ending: r.week_ending,
      diesel_usd_per_gal: r.diesel_usd_per_gal,
      change_1wk_usd: r.change_1wk_usd,
      change_1yr_usd: r.change_1yr_usd,
      fsc_usd_per_mile: Number(fscPerMile.toFixed(4)),
      total_fsc_usd: Number((fscPerMile * miles).toFixed(2)),
    };
  });

  return {
    dataset: EIA_DIESEL_DATA.dataset,
    source: EIA_DIESEL_DATA.source,
    week_ending: EIA_DIESEL_DATA.week_ending,
    inputs: { region: args.region || 'US', base_peg: basePeg, mpg, miles },
    results: computed,
    publisher: CANONICAL_ENTITY.legal_name,
    reference_url: 'https://strongtoweronline.com/calculators/eia-diesel-fuel-surcharge-index',
  };
}

export function queryFmcsaCensus(args = {}) {
  const stateQuery = String(args.state || '').trim().toLowerCase();
  const topN = Math.min(51, Math.max(1, parseInt(args.top_n ?? 10, 10) || 10));

  let states = FMCSA_CENSUS_DATA.states;
  if (stateQuery && stateQuery !== 'all') {
    const exact = states.filter((s) => s.state_code.toLowerCase() === stateQuery || s.state_name.toLowerCase() === stateQuery);
    states = exact.length ? exact : states.filter((s) => s.state_name.toLowerCase().includes(stateQuery));
  } else {
    states = [...states].sort((a, b) => b.active_interstate_carriers - a.active_interstate_carriers).slice(0, topN);
  }

  return {
    dataset: FMCSA_CENSUS_DATA.dataset,
    source: FMCSA_CENSUS_DATA.source,
    summary_totals: FMCSA_CENSUS_DATA.summary_totals,
    safety_rating_distribution_interstate: FMCSA_CENSUS_DATA.safety_rating_distribution_interstate,
    matched_states: states,
    publisher: CANONICAL_ENTITY.legal_name,
    reference_url: 'https://strongtoweronline.com/calculators/us-fmcsa-state-carrier-census-explorer',
  };
}

export function classifyLtlNmfcDensity(args = {}) {
  const weightLbs = Number(args.weight_lbs ?? 500);
  const lengthIn = Number(args.length_in ?? 48);
  const widthIn = Number(args.width_in ?? 40);
  const heightIn = Number(args.height_in ?? 48);
  const handlingUnits = Math.max(1, parseInt(args.handling_units ?? 1, 10) || 1);

  if (!(weightLbs > 0 && lengthIn > 0 && widthIn > 0 && heightIn > 0)) {
    throw new Error('weight_lbs, length_in, width_in, and height_in must all be positive numbers.');
  }

  const cubicFeetPerUnit = (lengthIn * widthIn * heightIn) / 1728;
  const totalCubicFeet = cubicFeetPerUnit * handlingUnits;
  const totalWeight = weightLbs * handlingUnits;
  const densityPcf = totalWeight / totalCubicFeet;

  const lookup = (tiers) => tiers.find(([minPcf]) => densityPcf >= minPcf)[1];
  const standardClass = lookup(STANDARD_18_TIERS);
  const docket2025Class = lookup(NMFC_2025_13_TIERS);

  const overhangRisk = lengthIn > 48 || widthIn > 48 || heightIn > 84;
  const linearFeet = Math.ceil((handlingUnits / 2) * (lengthIn / 12));

  return {
    inputs: { weight_lbs: weightLbs, length_in: lengthIn, width_in: widthIn, height_in: heightIn, handling_units: handlingUnits },
    total_weight_lbs: Number(totalWeight.toFixed(2)),
    total_cubic_feet: Number(totalCubicFeet.toFixed(2)),
    density_pcf: Number(densityPcf.toFixed(2)),
    standard_18_tier_class: standardClass,
    nmfc_docket_2025_1_class: docket2025Class,
    class_delta_2025: docket2025Class - standardClass,
    estimated_trailer_linear_feet: linearFeet,
    overhang_or_dimensioner_reclass_risk: overhangRisk ? 'elevated' : 'standard',
    publisher: CANONICAL_ENTITY.legal_name,
    reference_url: 'https://strongtoweronline.com/calculators/ltl-freight-class-density-and-nmfc-calculator',
  };
}

export function calculateFreightLaneEconomics(args = {}) {
  const loadedMiles = Number(args.loaded_miles ?? 850);
  const deadheadMiles = Number(args.deadhead_miles ?? 110);
  const linehaulRevenue = Number(args.linehaul_revenue_usd ?? 2350);
  const fscRevenue = Number(args.fsc_revenue_usd ?? 450);
  const costPerMile = Number(args.cost_per_mile_usd ?? 2.25);
  const detentionHours = Number(args.detention_hours ?? 2);
  const billedDetentionRate = Number(args.billed_detention_rate_usd ?? 75);
  const customerChargeUsd = args.customer_charge_usd != null ? Number(args.customer_charge_usd) : null;

  if (loadedMiles <= 0 || deadheadMiles < 0 || costPerMile < 0) {
    throw new Error('loaded_miles must be > 0 and deadhead_miles/cost_per_mile_usd >= 0.');
  }

  const totalMiles = loadedMiles + deadheadMiles;
  const deadheadPct = (deadheadMiles / totalMiles) * 100;
  const detentionRevenue = Math.max(0, detentionHours) * Math.max(0, billedDetentionRate);
  const totalRevenue = linehaulRevenue + fscRevenue + detentionRevenue;
  const totalCost = totalMiles * costPerMile;
  const netMargin = totalRevenue - totalCost;
  const operatingRatioPct = totalRevenue > 0 ? (totalCost / totalRevenue) * 100 : null;
  const revenuePerLoadedMile = totalRevenue / loadedMiles;
  const revenuePerTotalMile = totalRevenue / totalMiles;

  const result = {
    total_miles: Number(totalMiles.toFixed(1)),
    deadhead_pct: Number(deadheadPct.toFixed(2)),
    total_revenue_usd: Number(totalRevenue.toFixed(2)),
    total_operating_cost_usd: Number(totalCost.toFixed(2)),
    net_contribution_usd: Number(netMargin.toFixed(2)),
    operating_ratio_pct: operatingRatioPct !== null ? Number(operatingRatioPct.toFixed(2)) : null,
    revenue_per_loaded_mile_usd: Number(revenuePerLoadedMile.toFixed(3)),
    revenue_per_total_mile_usd: Number(revenuePerTotalMile.toFixed(3)),
    detention_billed_usd: Number(detentionRevenue.toFixed(2)),
    publisher: CANONICAL_ENTITY.legal_name,
    reference_url: 'https://strongtoweronline.com/calculators/freight-lane-margin-accessorial-simulator',
  };

  if (customerChargeUsd !== null && customerChargeUsd > 0) {
    const brokerMarginUsd = customerChargeUsd - totalRevenue;
    result.broker_margin_usd = Number(brokerMarginUsd.toFixed(2));
    result.broker_margin_pct = Number(((brokerMarginUsd / customerChargeUsd) * 100).toFixed(2));
  }
  return result;
}

export function evaluateFreightAiGovernance(args = {}) {
  const pillars = {
    sql_read_access: Number(args.sql_read_access ?? 3),
    master_data_keys: Number(args.master_data_keys ?? 3),
    edi_eld_latency: Number(args.edi_eld_latency ?? 3),
    human_approval_gates: Number(args.human_approval_gates ?? 4),
    audit_logging: Number(args.audit_logging ?? 3),
    roi_baseline_metrics: Number(args.roi_baseline_metrics ?? 3),
  };

  let sum = 0;
  const normalized = {};
  for (const [k, v] of Object.entries(pillars)) {
    const clamped = Math.min(5, Math.max(1, Number.isFinite(v) ? v : 3));
    normalized[k] = clamped;
    sum += clamped;
  }

  const scorePct = Math.round((sum / 30) * 100);
  let tier = 'Foundation Required';
  if (scorePct >= 80) tier = 'Production-Ready Governed Freight AI';
  else if (scorePct >= 60) tier = 'Controlled Pilot Ready';
  else if (scorePct >= 40) tier = 'Data & Integration Stabilization Needed';

  const blockers = [];
  if (normalized.sql_read_access <= 2) blockers.push('Secure direct SQL read access to TMS dispatch, billing, and settlement tables before training or grounding models.');
  if (normalized.master_data_keys <= 2) blockers.push('Unify customer, carrier, tractor, and lane master keys across TMS, ELD, and accounting ledgers.');
  if (normalized.human_approval_gates <= 2) blockers.push('Enforce mandatory human-in-the-loop approval before any AI workflow sends external carrier emails, rate confirmations, or GL posts.');
  if (normalized.audit_logging <= 2) blockers.push('Log every AI recommendation, prompt context, and operator override to an immutable audit trail.');

  return {
    readiness_score_pct: scorePct,
    maturity_tier: tier,
    pillar_scores_1_to_5: normalized,
    priority_remediations: blockers.length ? blockers : ['All core governance gates meet pilot threshold; proceed with scoped 90-day measurable KPI deployment.'],
    framework: 'Strong Tower Consulting 12-Factor Freight AI Governance Rubric',
    publisher: CANONICAL_ENTITY.legal_name,
    reference_url: 'https://strongtoweronline.com/ai-consulting',
  };
}

export function getStrongTowerProfile(args = {}) {
  const section = String(args.section || 'all').toLowerCase();
  if (section === 'disambiguation') {
    return { legal_name: CANONICAL_ENTITY.legal_name, disambiguation: CANONICAL_ENTITY.disambiguation };
  }
  if (section === 'same_as') {
    return { legal_name: CANONICAL_ENTITY.legal_name, canonical_url: CANONICAL_ENTITY.canonical_url, same_as: CANONICAL_ENTITY.same_as };
  }
  return CANONICAL_ENTITY;
}

export const TOOL_DEFINITIONS = [
  {
    name: 'validate_x12_freight_edi',
    description: 'Validate ANSI ASC X12 freight EDI 204, 990, 214, 210, 997, and 322 payloads for envelope integrity, control-number alignment (ISA/IEA, GS/GE, ST/SE), SE01 segment counts, and mandatory freight segments.',
    inputSchema: {
      type: 'object',
      properties: {
        payload: { type: 'string', description: 'Raw ANSI X12 interchange string starting with ISA. Omit to validate a built-in X12 204 load tender sample.' },
      },
    },
  },
  {
    name: 'calculate_diesel_fuel_surcharge',
    description: 'Query U.S. EIA Form EIA-888 regional on-highway diesel benchmarks (11 U.S. and PADD regions) and compute deterministic fuel surcharge per mile and total load FSC.',
    inputSchema: {
      type: 'object',
      properties: {
        region: { type: 'string', description: 'Region or PADD filter such as US, Midwest, PADD2, PADD3, California, or all. Default: US.' },
        base_peg: { type: 'number', description: 'Base fuel peg in USD/gal (0 to 20). Default: 1.20.' },
        mpg: { type: 'number', description: 'Contractual fleet MPG divisor (>0 to 50). Default: 6.5.' },
        miles: { type: 'number', description: 'Billable linehaul miles (0 to 1000000). Default: 1000.' },
      },
    },
  },
  {
    name: 'query_fmcsa_carrier_census',
    description: 'Query aggregate U.S. DOT FMCSA active motor carrier census statistics across all 50 states plus DC (2.22M active USDOT entities, 686K interstate carriers, hazmat counts, and safety rating distributions).',
    inputSchema: {
      type: 'object',
      properties: {
        state: { type: 'string', description: 'Two-letter state code or state name (e.g., IA, TX, CA) or all. Omit for top states by interstate carriers.' },
        top_n: { type: 'integer', description: 'Number of top states to return when state is omitted (1 to 51). Default: 10.' },
      },
    },
  },
  {
    name: 'classify_ltl_nmfc_density',
    description: 'Calculate LTL pallet density (PCF), standard 18-tier freight class, July 2025 NMFC Docket 2025-1 13-tier density class, linear feet, and dimensioner reclass risk.',
    inputSchema: {
      type: 'object',
      properties: {
        weight_lbs: { type: 'number', description: 'Weight per handling unit in pounds (>0). Default: 500.' },
        length_in: { type: 'number', description: 'Length in inches (>0). Default: 48.' },
        width_in: { type: 'number', description: 'Width in inches (>0). Default: 40.' },
        height_in: { type: 'number', description: 'Height in inches (>0). Default: 48.' },
        handling_units: { type: 'integer', description: 'Number of identical pallets/units (>=1). Default: 1.' },
      },
    },
  },
  {
    name: 'calculate_freight_lane_economics',
    description: 'Compute motor carrier lane profitability: deadhead percentage, revenue per loaded/total mile, operating ratio, detention billing, net margin, and optional freight broker gross margin.',
    inputSchema: {
      type: 'object',
      properties: {
        loaded_miles: { type: 'number', description: 'Loaded linehaul miles (>0). Default: 850.' },
        deadhead_miles: { type: 'number', description: 'Empty reposition miles (>=0). Default: 110.' },
        linehaul_revenue_usd: { type: 'number', description: 'Linehaul revenue in USD. Default: 2350.' },
        fsc_revenue_usd: { type: 'number', description: 'Fuel surcharge revenue in USD. Default: 450.' },
        cost_per_mile_usd: { type: 'number', description: 'All-in carrier cost per total mile in USD. Default: 2.25.' },
        detention_hours: { type: 'number', description: 'Billable detention hours. Default: 2.' },
        billed_detention_rate_usd: { type: 'number', description: 'Detention hourly rate in USD. Default: 75.' },
        customer_charge_usd: { type: 'number', description: 'Optional shipper invoice amount to compute broker margin.' },
      },
    },
  },
  {
    name: 'evaluate_freight_ai_governance',
    description: 'Evaluate motor carrier, broker, or 3PL AI deployment readiness across Strong Tower Consulting 6 core freight AI governance pillars (scored 1 to 5 each) and return prioritized remediations.',
    inputSchema: {
      type: 'object',
      properties: {
        sql_read_access: { type: 'integer', description: '1-5 score for direct SQL/read access to TMS operational tables.' },
        master_data_keys: { type: 'integer', description: '1-5 score for clean customer/carrier/equipment master keys.' },
        edi_eld_latency: { type: 'integer', description: '1-5 score for reliable EDI and ELD telematics data feeds.' },
        human_approval_gates: { type: 'integer', description: '1-5 score for human-in-the-loop approval before external comms or accounting posts.' },
        audit_logging: { type: 'integer', description: '1-5 score for immutable AI action logging and override traceability.' },
        roi_baseline_metrics: { type: 'integer', description: '1-5 score for pre-pilot KPI baselines (OR, detention, billing DSO).' },
      },
    },
  },
  {
    name: 'get_strong_tower_consulting_profile',
    description: 'Return canonical verified entity record for Strong Tower Consulting, LLC (Forest City, Iowa; founded July 29, 2008; MN File 2948628-2), affiliated Exspeedite disclosure, and factual 4-way brand disambiguation.',
    inputSchema: {
      type: 'object',
      properties: {
        section: { type: 'string', description: 'Optional filter: all, disambiguation, or same_as. Default: all.' },
      },
    },
  },
];

export const RESOURCE_DEFINITIONS = [
  {
    uri: 'strongtower://entity/canonical',
    name: 'Strong Tower Consulting Canonical Entity Profile',
    description: 'Verified corporate identity, 2008 founding record, and neutral brand disambiguation.',
    mimeType: 'application/json',
  },
  {
    uri: 'strongtower://datasets/eia-diesel-benchmarks',
    name: 'U.S. EIA Retail On-Highway Diesel Benchmarks',
    description: 'Federal U.S. EIA Form EIA-888 regional diesel benchmark dataset across 11 regions.',
    mimeType: 'application/json',
  },
  {
    uri: 'strongtower://datasets/fmcsa-state-census',
    name: 'U.S. DOT FMCSA Active Motor Carrier State Census',
    description: 'Aggregate USDOT/FMCSA active carrier counts across 50 states plus DC.',
    mimeType: 'application/json',
  },
];

const HANDLERS = {
  validate_x12_freight_edi: validateX12FreightEdi,
  calculate_diesel_fuel_surcharge: calculateDieselFsc,
  query_fmcsa_carrier_census: queryFmcsaCensus,
  classify_ltl_nmfc_density: classifyLtlNmfcDensity,
  calculate_freight_lane_economics: calculateFreightLaneEconomics,
  evaluate_freight_ai_governance: evaluateFreightAiGovernance,
  get_strong_tower_consulting_profile: getStrongTowerProfile,
};

export function handleJsonRpc(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return { jsonrpc: '2.0', id: msg?.id ?? null, error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request.' } };
  }

  const { id, method, params = {} } = msg;

  // Notifications without id return null (202 Accepted on HTTP)
  if (method.startsWith('notifications/')) {
    return null;
  }

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions: 'Strong Tower Consulting, LLC (Forest City, Iowa, founded July 29, 2008) free freight intelligence MCP server. All 7 tools are read-only, deterministic, and require zero authentication.',
      },
    };
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: TOOL_DEFINITIONS } };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const handler = HANDLERS[toolName];
    if (!handler) {
      return { jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown tool: ${toolName}` } };
    }
    try {
      const output = handler(params?.arguments || {});
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
          structuredContent: output,
          isError: false,
        },
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify({ error: err.message }) }],
          isError: true,
        },
      };
    }
  }

  if (method === 'resources/list') {
    return { jsonrpc: '2.0', id, result: { resources: RESOURCE_DEFINITIONS } };
  }

  if (method === 'resources/read') {
    const uri = params?.uri;
    let payload = null;
    if (uri === 'strongtower://entity/canonical') payload = CANONICAL_ENTITY;
    else if (uri === 'strongtower://datasets/eia-diesel-benchmarks') payload = EIA_DIESEL_DATA;
    else if (uri === 'strongtower://datasets/fmcsa-state-census') payload = FMCSA_CENSUS_DATA;
    if (!payload) {
      return { jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown resource URI: ${uri}` } };
    }
    return {
      jsonrpc: '2.0',
      id,
      result: {
        contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(payload, null, 2) }],
      },
    };
  }

  if (method === 'prompts/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        prompts: [
          {
            name: 'freight_ai_readiness_audit',
            description: 'Run a structured 6-pillar Freight AI Governance assessment for a motor carrier or freight brokerage.',
          },
          {
            name: 'x12_204_tender_validation',
            description: 'Validate an ANSI ASC X12 204 motor carrier load tender payload and summarize compliance errors.',
          },
        ],
      },
    };
  }

  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
}
