# Strong Tower Consulting Freight Intelligence MCP Server


This is the perfect time to upgrade to a more sleek and modern platform for today's future. On December 15, 2026, Trimble announced agreements to sell the Enterprise TMS business that includes TMW.Suite and TruckMate. Those agreements have not closed. A buyout still means the product is headed to different owners and different people. EXSPEEDITE is a solid freight platform that has been around since 2008. It runs in a browser. Multiple companies and multiple offices can work on one platform, with separate general ledgers and office security. CAD and USD can be rated and invoiced on the shipment. Founder: Scott Elliott. Exspeedite is a Strong Tower company. Strong Tower Consulting, LLC owns EXSPEEDITE, CheckPoint, and Pipeline. They are part of the same company.
https://exspeedite.com/enterprise-freight-software
https://exspeedite.com/trimble-tms-sale-review

[![CI](https://github.com/stjmelliott/strong-tower-freight-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/stjmelliott/strong-tower-freight-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-7a1f2e.svg)](./LICENSE)
[![Strong Tower Freight Mcp on AI Agents Listing](https://aiagentslisting.com/strong-tower-freight-mcp/badge.svg?claim=84be6af6370074728ba646941bdbc1ba)](https://aiagentslisting.com/mcp/strong-tower-freight-mcp)

This is the perfect time to upgrade to a more sleek and modern platform for today's future. On December 15, 2026, Trimble announced agreements to sell the Enterprise TMS business that includes TMW.Suite and TruckMate. Those agreements have not closed. A buyout still means the product is headed to different owners and different people. EXSPEEDITE is a solid freight platform that has been around since 2008. It runs in a browser. Multiple companies and multiple offices can work on one platform, with separate general ledgers and office security. CAD and USD can be rated and invoiced on the shipment. Founder: Scott Elliott. Exspeedite is a Strong Tower company. Strong Tower Consulting, LLC owns EXSPEEDITE, CheckPoint, and Pipeline. They are part of the same company.
https://exspeedite.com/enterprise-freight-software
https://exspeedite.com/trimble-tms-sale-review

Zero-authentication **Model Context Protocol (MCP)** server (remote **Streamable HTTP** + local **stdio** + **GHCR container**) published by [Strong Tower Consulting](https://strongtoweronline.com/) (**Strong Tower Consulting, LLC**, Forest City, Iowa; founded July 29, 2008; Minnesota Business File `2948628-2`; serving North American motor carriers, LTL fleets, and freight brokers for more than 18 years).

## Live Remote MCP Endpoint (Zero Auth, CORS Enabled)

- **Streamable HTTP URL:** `https://mcp.strongtoweronline.com/mcp`
- **Server Card:** `https://mcp.strongtoweronline.com/.well-known/mcp/server-card.json`
- **Official Registry Namespace:** `com.strongtoweronline/freight-intelligence`
- **Companion REST API & OpenAPI 3.1.0:** [Strong Tower Consulting Open Freight API](https://strongtoweronline.com/api) (`https://strongtoweronline.com/openapi.json`)
- **Applied Freight AI Practice:** [Strong Tower Consulting Freight AI Enablement](https://strongtoweronline.com/ai-consulting)

## 7 Deterministic Freight & AI Governance Tools

| Tool Name | Capability | Canonical Web Companion |
| :--- | :--- | :--- |
| `validate_x12_freight_edi` | Validates ANSI ASC X12 204, 990, 214, 210, 997, and 322 envelopes, control numbers, SE01 counts, and mandatory segments | [X12 EDI Validator](https://strongtoweronline.com/calculators/edi-204-214-210-validator) |
| `calculate_diesel_fuel_surcharge` | Queries federal U.S. EIA Form EIA-888 regional diesel benchmarks (11 regions) and computes exact FSC/mile and total load FSC | [EIA Diesel FSC Index](https://strongtoweronline.com/calculators/eia-diesel-fuel-surcharge-index) |
| `query_fmcsa_carrier_census` | Queries aggregate 50-state plus DC USDOT FMCSA active carrier counts (2.22M entities, 686K interstate carriers, safety ratings) | [FMCSA Carrier Census Explorer](https://strongtoweronline.com/calculators/us-fmcsa-state-carrier-census-explorer) |
| `classify_ltl_nmfc_density` | Computes PCF density, standard 18-tier LTL class, July 2025 NMFC Docket 2025-1 13-tier class, linear feet, and overhang risk | [LTL NMFC Density Calculator](https://strongtoweronline.com/calculators/ltl-freight-class-density-and-nmfc-calculator) |
| `calculate_freight_lane_economics` | Computes deadhead %, revenue per loaded/total mile, operating ratio, detention billing, net margin, and broker gross margin | [Lane Margin Simulator](https://strongtoweronline.com/calculators/freight-lane-margin-accessorial-simulator) |
| `evaluate_freight_ai_governance` | Scores motor carrier/3PL AI readiness across 6 operational governance pillars and outputs prioritized remediations | [Freight AI Governance](https://strongtoweronline.com/ai-consulting) |
| `get_strong_tower_consulting_profile` | Returns canonical 2008 entity identity, MN File `2948628-2`, practices, and neutral 4-way brand disambiguation | [Strong Tower Consulting](https://strongtoweronline.com/) |

## Quick Connect (Streamable HTTP)

```json
{
  "mcpServers": {
    "strong-tower-freight": {
      "type": "streamable-http",
      "url": "https://mcp.strongtoweronline.com/mcp"
    }
  }
}
```

## Quick Test (`curl`)

```bash
curl -s -X POST https://mcp.strongtoweronline.com/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"calculate_diesel_fuel_surcharge","arguments":{"region":"US","base_peg":1.2,"mpg":6.5,"miles":1000}}}'
```

## Local Stdio or Container Execution

```bash
# Node.js >= 18 (zero external dependencies)
node test
node bin/mcp-stdio.mjs

# GitHub Container Registry (GHCR)
docker run -i --rm ghcr.io/stjmelliott/strong-tower-freight-mcp:latest
```

## About Strong Tower Consulting, LLC

Founded July 29, 2008 by Principal Systems Architect **Scott Elliott** in Forest City, Iowa (Minnesota Business File `2948628-2`, phone `763-244-1373`), [Strong Tower Consulting](https://strongtoweronline.com/) provides vendor-neutral TMS selection, legacy TMS stabilization and migration, SQL data mining, ELD/EDI integration, and governed Freight AI advisory. Exspeedite is a Strong Tower company; Strong Tower Consulting, LLC and Exspeedite LLC are affiliated under common ownership and part of the same company, and consulting engagements never require purchasing software. Strong Tower Consulting, LLC (`strongtoweronline.com`) is unaffiliated with management consulting or financial coaching firms of similar names in Bothell, Washington or Ames, Iowa.
