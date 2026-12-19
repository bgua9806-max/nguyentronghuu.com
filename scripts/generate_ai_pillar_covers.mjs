import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/images');

const COVERS = [
  {
    file: 'ai-pillar-enterprise-rag.webp',
    badge: 'ENTERPRISE ARCHITECTURE · 01',
    titleLine1: 'Hybrid Enterprise RAG',
    titleLine2: 'FTS5 + Vector + 5-Tier RBAC',
    subtitle: 'BM25 / SQLite FTS5 Unicode61  ·  Dense Embeddings  ·  RRF & Cross-Encoder',
    nodes: [
      { label: 'DOCX / PDF / SOP', sub: 'Hierarchical Chunking' },
      { label: 'RBAC PRE-FILTER', sub: '5-Tier Access Guard' },
      { label: 'HYBRID FTS5 + VEC', sub: 'Reciprocal Rank Fusion' },
      { label: 'VERIFIED CITATION', sub: 'Zero Cross-Dept Leak' },
    ],
    metricLabel: 'RETRIEVAL PRECISION',
    metricValue: '96.4%',
  },
  {
    file: 'ai-pillar-mcp-integration.webp',
    badge: 'PROTOCOL ENGINEERING · 02',
    titleLine1: 'Model Context Protocol',
    titleLine2: 'Enterprise CRM, ERP & Zalo Bus',
    subtitle: 'Streamable HTTP & Stdio MCP  ·  Typed JSON Schema  ·  HMAC-SHA256 Audit',
    nodes: [
      { label: 'AI ORCHESTRATOR', sub: 'Claude / Antigravity' },
      { label: 'MCP GATEWAY', sub: '31-48 Typed Tools' },
      { label: 'POLICY & DRY-RUN', sub: 'Idempotency + RBAC' },
      { label: 'ERP / CRM / ZALO', sub: 'Live State Ledger' },
    ],
    metricLabel: 'INTEGRATION TOPOLOGY',
    metricValue: 'N + M',
  },
  {
    file: 'ai-pillar-finops-caching.webp',
    badge: 'AI FINOPS & ECONOMICS · 03',
    titleLine1: 'Enterprise AI FinOps',
    titleLine2: 'Prompt Caching & Model Routing',
    subtitle: 'Prefix-Stable Context  ·  Tiered LLM Routing  ·  Dual-Engine Failover',
    nodes: [
      { label: 'STATIC PREFIX', sub: 'System + Tool Schemas' },
      { label: 'CACHE HIT LAYER', sub: '85% - 91% Cache Reads' },
      { label: 'TIERED ROUTER', sub: 'Flash / Sonnet / Pro' },
      { label: 'SQLITE LEDGER', sub: 'Externalized Memory' },
    ],
    metricLabel: 'TOKEN COST REDUCTION',
    metricValue: '-84%',
  },
  {
    file: 'ai-pillar-hitl-governance.webp',
    badge: 'AI GOVERNANCE & RISK · 04',
    titleLine1: 'Human-in-the-Loop',
    titleLine2: '4-Tier Agent Autonomy Matrix',
    subtitle: 'Staging & Preview Gates  ·  Rollback Snapshots  ·  Injection Firewall',
    nodes: [
      { label: 'TIER 0-1: DRAFT', sub: 'Read & Staged Plan' },
      { label: 'POLICY ENGINE', sub: 'Budget & Risk Threshold' },
      { label: 'TIER 2-3: HITL', sub: '2-Step Crypto Signoff' },
      { label: 'MUTATION RECEIPT', sub: 'Immutable Audit Log' },
    ],
    metricLabel: 'UNAUTHORIZED MUTATIONS',
    metricValue: '0.0%',
  },
  {
    file: 'ai-pillar-llm-evals.webp',
    badge: 'QUALITY ASSURANCE · 05',
    titleLine1: 'Enterprise LLM Evals',
    titleLine2: 'CI/CD Anti-Hallucination Gate',
    subtitle: 'Golden Vietnamese Dataset  ·  Tool-Call Assertions  ·  Shadow Deployment',
    nodes: [
      { label: 'GOLDEN DATASET', sub: '300+ Real Edge Cases' },
      { label: 'RETRIEVAL EVAL', sub: 'Recall & Context Precision' },
      { label: 'TOOL ASSERTION', sub: 'Deterministic Schema' },
      { label: 'FAITHFULNESS GATE', sub: 'CI/CD Release Lock' },
    ],
    metricLabel: 'FAITHFULNESS SCORE',
    metricValue: '99.1%',
  },
  {
    file: 'ai-pillar-multi-agent.webp',
    badge: 'SYSTEM TOPOLOGY · 06',
    titleLine1: 'Multi-Agent Systems',
    titleLine2: 'Cross-Department Orchestration',
    subtitle: 'Supervisor & DAG Pipelines  ·  Typed Handoffs  ·  Shared State Ledger',
    nodes: [
      { label: 'SUPERVISOR ROUTER', sub: 'Intent & Budget Guard' },
      { label: 'SPECIALIST AGENTS', sub: 'Sales / Ops / Finance' },
      { label: 'TYPED HANDOFF', sub: 'Isolated Context Slice' },
      { label: 'UNIFIED LEDGER', sub: 'Loop Breaker & Trace' },
    ],
    metricLabel: 'MULTI-HOP RELIABILITY',
    metricValue: '98.2%',
  },
  {
    file: 'ai-pillar-document-idp.webp',
    badge: 'DOCUMENT INTELLIGENCE · 07',
    titleLine1: 'Vision-LLM & IDP',
    titleLine2: 'Invoice, Contract & ERP Pipeline',
    subtitle: 'Layout-Agnostic Vision Extraction  ·  3-Way PO Match  ·  Checksum Rules',
    nodes: [
      { label: 'PDF / SCAN / IMG', sub: 'VAT Invoice & Contract' },
      { label: 'VISION-LLM PARSER', sub: 'Strict JSON Schema' },
      { label: 'MATH & TAX CHECK', sub: '3-Way PO Reconciliation' },
      { label: 'ERP / ACCOUNTING', sub: 'Exception Queue HITL' },
    ],
    metricLabel: 'MANUAL ENTRY SAVED',
    metricValue: '88%',
  },
  {
    file: 'ai-pillar-zalo-erp.webp',
    badge: 'CONVERSATIONAL OPS · 08',
    titleLine1: 'Conversational ERP',
    titleLine2: 'Bidirectional Zalo Operations',
    subtitle: 'Natural-Language Commands  ·  Stranger Firewall  ·  Auto DOCX/XLSX/PPTX',
    nodes: [
      { label: 'ZALO 2-WAY BUS', sub: 'Identity & Trial Sandbox' },
      { label: 'INTENT PARSER', sub: 'Task / Calendar / CRM' },
      { label: 'LIVE DATA LEDGER', sub: 'SQLite WAL / Postgres' },
      { label: 'EXEC BRIEFING', sub: 'Auto Word/Excel/Slide' },
    ],
    metricLabel: 'FRONTLINE ADOPTION',
    metricValue: '95%+',
  },
  {
    file: 'ai-pillar-technical-geo.webp',
    badge: 'AI SEARCH DISCOVERY · 09',
    titleLine1: 'Enterprise B2B GEO',
    titleLine2: 'Entity Graph & LLMs Corpus',
    subtitle: 'Static HTML Prerender  ·  Self-Contained JSON-LD  ·  llms-full.txt',
    nodes: [
      { label: 'PRERENDERED HTML', sub: 'Zero-JS AI Crawlability' },
      { label: 'ENTITY JSON-LD', sub: 'Person / Service / FAQ' },
      { label: 'LLMS-FULL CORPUS', sub: 'Structured Markdown' },
      { label: 'AI CITATION SHARE', sub: 'ChatGPT & Perplexity' },
    ],
    metricLabel: 'CRAWLER VISIBILITY',
    metricValue: '100%',
  },
  {
    file: 'ai-pillar-roi-tco-matrix.webp',
    badge: 'EXECUTIVE STRATEGY · 10',
    titleLine1: 'Enterprise AI ROI & TCO',
    titleLine2: '90-Day Capital Allocation Matrix',
    subtitle: 'Full TCO Modeling  ·  Build vs. Buy Sovereignty  ·  4-Quadrant Portfolio',
    nodes: [
      { label: 'DATA READINESS', sub: 'SOP & Schema Audit' },
      { label: 'TCO & FINOPS CAP', sub: 'Infra + Guardrail Cost' },
      { label: 'PILOT 30-60-90D', sub: 'Cycle-Time Compression' },
      { label: 'MEASURED PAYBACK', sub: 'Audited Net Margin Lift' },
    ],
    metricLabel: 'TARGET PAYBACK WINDOW',
    metricValue: '3-6 MO',
  },
];

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function buildSvg(item) {
  const nodeBoxes = item.nodes
    .map((n, idx) => {
      const x = 72 + idx * 272;
      const y = 456;
      const w = 244;
      const h = 118;
      const arrow =
        idx < 3
          ? `<line x1="${x + w + 4}" y1="${y + h / 2}" x2="${x + w + 24}" y2="${y + h / 2}" stroke="#f59e0b" stroke-width="2" />
             <polygon points="${x + w + 24},${y + h / 2} ${x + w + 17},${y + h / 2 - 5} ${x + w + 17},${y + h / 2 + 5}" fill="#f59e0b" />`
          : '';
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#141417" stroke="${idx === 1 || idx === 2 ? '#f59e0b' : '#27272a'}" stroke-opacity="${idx === 1 || idx === 2 ? '0.65' : '1'}" stroke-width="1.5" />
        <text x="${x + 18}" y="${y + 32}" fill="#f59e0b" font-family="Consolas, 'Courier New', monospace" font-size="12" font-weight="700" letter-spacing="1.5">STAGE 0${idx + 1}</text>
        <text x="${x + 18}" y="${y + 64}" fill="#fafafa" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700">${esc(n.label)}</text>
        <text x="${x + 18}" y="${y + 92}" fill="#a1a1aa" font-family="'Segoe UI', Arial, sans-serif" font-size="13">${esc(n.sub)}</text>
        ${arrow}
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#09090b" />
        <stop offset="55%" stop-color="#111114" />
        <stop offset="100%" stop-color="#18181b" />
      </linearGradient>
      <radialGradient id="glow" cx="82%" cy="18%" r="48%">
        <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
      </radialGradient>
      <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#27272a" stroke-width="0.7" stroke-opacity="0.45" />
      </pattern>
    </defs>

    <rect width="1200" height="675" fill="url(#bg)" />
    <rect width="1200" height="675" fill="url(#grid)" />
    <rect width="1200" height="675" fill="url(#glow)" />

    <!-- Outer editorial frame -->
    <rect x="36" y="36" width="1128" height="603" rx="22" fill="none" stroke="#27272a" stroke-width="1.5" />

    <!-- Top badge pill -->
    <rect x="72" y="78" width="290" height="34" rx="17" fill="#18181b" stroke="#f59e0b" stroke-opacity="0.55" stroke-width="1.2" />
    <circle cx="92" cy="95" r="4" fill="#f59e0b" />
    <text x="106" y="100" fill="#fbbf24" font-family="Consolas, 'Courier New', monospace" font-size="12.5" font-weight="700" letter-spacing="1.6">${esc(item.badge)}</text>

    <!-- Brand watermark top-right -->
    <text x="1128" y="100" text-anchor="end" fill="#a1a1aa" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="600" letter-spacing="1.5">NGUYENTRONGHUU.COM · ENTERPRISE AI</text>

    <!-- KPI Metric Card right -->
    <rect x="884" y="156" width="244" height="156" rx="18" fill="#141417" stroke="#f59e0b" stroke-opacity="0.45" stroke-width="1.5" />
    <text x="908" y="194" fill="#a1a1aa" font-family="Consolas, 'Courier New', monospace" font-size="12" font-weight="700" letter-spacing="1.4">${esc(item.metricLabel)}</text>
    <text x="908" y="264" fill="#fbbf24" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700">${esc(item.metricValue)}</text>
    <line x1="908" y1="286" x2="1098" y2="286" stroke="#27272a" stroke-width="1" />
    <text x="908" y="302" fill="#71717a" font-family="Consolas, 'Courier New', monospace" font-size="11">PRODUCTION BENCHMARK</text>

    <!-- Main Editorial Headline -->
    <text x="72" y="206" fill="#fafafa" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700">${esc(item.titleLine1)}</text>
    <text x="72" y="274" fill="#e4e4e7" font-family="Georgia, 'Times New Roman', serif" font-size="44" font-style="italic">${esc(item.titleLine2)}</text>

    <!-- Gold rule + subtitle -->
    <line x1="72" y1="316" x2="148" y2="316" stroke="#f59e0b" stroke-width="3" />
    <text x="72" y="356" fill="#d4d4d8" font-family="'Segoe UI', Arial, sans-serif" font-size="17" font-weight="500">${esc(item.subtitle)}</text>

    <!-- Architecture section header -->
    <text x="72" y="432" fill="#71717a" font-family="Consolas, 'Courier New', monospace" font-size="12" font-weight="700" letter-spacing="2">SYSTEM EXECUTION PIPELINE</text>
    <line x1="305" y1="428" x2="1128" y2="428" stroke="#27272a" stroke-width="1" />

    <!-- 4 Pipeline Nodes -->
    ${nodeBoxes}
  </svg>`;
}

await fs.mkdir(OUT_DIR, { recursive: true });
for (const item of COVERS) {
  const svgBuffer = Buffer.from(buildSvg(item), 'utf8');
  const outPath = path.join(OUT_DIR, item.file);
  await sharp(svgBuffer)
    .webp({ quality: 86, effort: 6 })
    .toFile(outPath);
  const stat = await fs.stat(outPath);
  console.log(`Generated ${item.file} (${(stat.size / 1024).toFixed(1)} KB)`);
}
