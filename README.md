# KillRate.wiki MCP Server (`@killrate/mcp`)

Official **Model Context Protocol (MCP)** server manifest and local `stdio` bridge for **[KillRate.wiki](https://killrate.wiki)** — an anti-hype startup survival database and forensic competitive intelligence platform indexing **210,000+ startup launches** (`135,000+` commercial SaaS across Y Combinator, Product Hunt, Show HN, and others).

- **Docs & API Key Setup:** [https://killrate.wiki/mcp](https://killrate.wiki/mcp)
- **Remote Streamable HTTP Endpoint:** `https://api.killrate.wiki/mcp`
- **Public Niche Atlas:** [https://killrate.wiki/niches](https://killrate.wiki/niches) · **Stack Atlas:** [https://killrate.wiki/stack](https://killrate.wiki/stack) · **Open Reports:** [https://killrate.wiki/reports](https://killrate.wiki/reports)
- **GEO / LLM Index:** [https://killrate.wiki/llms.txt](https://killrate.wiki/llms.txt)

## Connection Modes

### 1. Remote Streamable HTTP (Recommended — Zero Install)

Point Claude Desktop, Cursor, Windsurf, or any MCP-compatible agent directly at `https://api.killrate.wiki/mcp`:

```json
{
  "mcpServers": {
    "killrate-wiki": {
      "url": "https://api.killrate.wiki/mcp",
      "headers": {
        "Authorization": "Bearer kr_live_YOUR_API_KEY"
      }
    }
  }
}
```

### 2. Local `stdio` Bridge (`src/index.ts`)

For MCP clients that require a local `stdio` subprocess:

```bash
npm install
npm run build
KILLRATE_API_KEY=kr_live_YOUR_API_KEY node dist/index.js
```

Example MCP client config:

```json
{
  "mcpServers": {
    "killrate-wiki": {
      "command": "node",
      "args": ["/path/to/killrate-mcp/dist/index.js"],
      "env": {
        "KILLRATE_API_KEY": "kr_live_YOUR_API_KEY"
      }
    }
  }
}
```

## Available MCP Tools (13 Tools, `<= 12 KB` Context-Safe Payloads)

| Tool | Description |
| :--- | :--- |
| `validate_startup_idea` | Semantic + lexical cohort search returning Kill Rate %, `12m/24m/36m` survival, market sizing, graveyard analogues, and entry wedges |
| `get_niche_survival_stats` | Key Facts Summary, status breakdown, median entry price, and Market Sizing & Founder Prize for a canonical niche slug |
| `list_graveyard_analogues` | Search dead, zombie, acquired, and rebranded analogues with forensic dossier links |
| `get_competitor_pricing_diff` | Historical Wayback + live `/pricing` snapshots and Pricing Creep % for a domain |
| `get_competitor_pain_matrix` | Verified user complaints grouped by churn driver |
| `get_world_pulse` | Weekly startup births vs. deaths, KRX Composite Index level & WoW %, and niche sector sub-indices |
| `predict_startup_survival_ml` | Individualized `12m/24m/36m` calibrated survival forecast, crowding geometry, and M&A odds |
| `assess_competitor_distress` | Operational distress score (`0–100`), churn-capture signals, and exit valuation multiples |
| `get_competitor_gtm_and_capital_xray` | Zero-request GTM/Ad/ABM/SEO stack, ATS hiring split, VC Fundability vs. Bootstrap Viability, and revenue context |
| `estimate_market_prize` | 3-level Market Sizing & Founder Prize (Census/BLS demand pool, SEC 10-K incumbents, Verified vs. Telemetry ARR bands) |
| `get_company_growth_intelligence` | Longitudinal growth strategy timeline, What Worked / Didn't Work, attribution levels, and source provenance links |
| `get_niche_growth_playbook` | Competitor Growth Strategy Matrix + 30-Day Growth Experiment Playbook & anti-patterns for an idea, URL, or niche slug |
| `screen_b2b_targets` *(B2B Terminal)* | Programmatic B2B deal & GTM-gap screener (`agency_leads`, `off_market_buyers`, `investor_diligence`) |

## Security & Quotas

- **Auth:** Bearer `kr_live_...` API keys (`SHA-256` hashed server-side, max 5 active keys per account) with Redis sliding-window rate limits (`60 req/min`, `1,000 calls/mo` on Pro Radar `$49/mo`, `3,000 calls/mo` on B2B Terminal `$199/mo`).
- **Transport Hardening:** The `stdio` bridge enforces `https://` for non-loopback `KILLRATE_API_URL` endpoints, restricts upstream hosts by default, disables HTTP redirects (`redirect: "error"`), applies a `30s` request timeout, and enforces a `4 MB` per-line `stdin` cap.

## License

MIT — see [LICENSE](LICENSE).
