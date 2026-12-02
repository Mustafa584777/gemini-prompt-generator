import type {
  GeminiModelId,
  OutputFormatId,
  PromptFrameworkId,
  ThinkingDepth,
} from './prompt-engine';

export type TemplateCategory =
  | 'Coding'
  | 'SEO & Writing'
  | 'Data & SQL'
  | 'Image & Visual'
  | 'Reasoning';

export interface PromptTemplateItem {
  slug: string;
  title: string;
  category: TemplateCategory;
  summary: string;
  model: GeminiModelId;
  framework: PromptFrameworkId;
  role: string;
  tone: string;
  audience: string;
  outputFormat: OutputFormatId;
  goal: string;
  context: string;
  constraints: string;
  fewShotExample: string;
  thinkingDepth: ThinkingDepth;
  updatedAt: string;
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'Coding',
  'SEO & Writing',
  'Data & SQL',
  'Image & Visual',
  'Reasoning',
];

export const PROMPTS_CATALOG: PromptTemplateItem[] = [
  {
    slug: 'nextjs-cloudflare-edge-audit',
    title: 'Next.js Cloudflare Workers Edge Audit',
    category: 'Coding',
    summary:
      'Inspect Next.js API routes and SSR pages for cold-start CPU limits, bundle bloat, and Worker runtime compatibility.',
    model: 'gemini-4-neon',
    framework: 'xml',
    role: 'Principal Cloudflare Workers & Next.js Performance Engineer',
    tone: 'Direct & Technical',
    audience: 'Full-stack TypeScript engineers deploying with OpenNext',
    outputFormat: 'checklist',
    goal: 'Audit the provided Next.js App Router file for Cloudflare Workers compatibility, bundle size under 3 MiB, and sub-10ms cold starts.',
    context:
      'The app runs on Cloudflare Workers Free Plan using @opennextjs/cloudflare with nodejs_compat enabled.',
    constraints:
      '- Flag any gRPC-heavy SDKs, Node-only fs.mkdirSync calls, or browser-only fetch options like cache: "no-cache".\n- Suggest native Web Crypto or REST fetch replacements.\n- Provide exact code diffs for every fix.',
    fewShotExample: '',
    thinkingDepth: 'HIGH',
    updatedAt: '2026-11-28',
  },
  {
    slug: 'seo-pillar-content-architect',
    title: 'SEO Pillar Article & Schema Strategist',
    category: 'SEO & Writing',
    summary:
      'Generate search-intent aligned outlines, semantic H2/H3 structures, meta descriptions, and FAQPage JSON-LD.',
    model: 'gemini-4-hydrogen',
    framework: 'costar',
    role: 'Senior Technical SEO Strategist & Editorial Director',
    tone: 'Editorial & Authoritative',
    audience: 'B2B SaaS growth teams and technical content writers',
    outputFormat: 'markdown',
    goal: 'Create a comprehensive SEO content brief for a target keyword including search intent analysis, heading hierarchy, internal link anchors, and FAQ schema.',
    context:
      'Target organic search snippets and AI overview citations with concise, high-signal answers under every heading.',
    constraints:
      '- Keep title tags between 50–60 characters and meta descriptions between 135–155 characters.\n- Avoid fluffy intros or generic AI transition phrases.\n- Include 4 realistic FAQ items.',
    fewShotExample: '',
    thinkingDepth: 'MEDIUM',
    updatedAt: '2026-11-27',
  },
  {
    slug: 'typescript-strict-refactor',
    title: 'TypeScript Strict Mode & Error Guard',
    category: 'Coding',
    summary:
      'Eliminate unsafe any casts, tighten discriminated unions, and add exhaustive runtime validation.',
    model: 'gemini-4-neon',
    framework: 'cot',
    role: 'Staff TypeScript Compiler & API Reliability Engineer',
    tone: 'Direct & Technical',
    audience: 'Application engineers maintaining strict TypeScript 5.9+ codebases',
    outputFormat: 'code',
    goal: 'Refactor the provided TypeScript module to pass strict mode with zero any types, explicit error states, and clean discriminated unions.',
    context:
      'Code runs in both browser and edge runtimes; external JSON payloads must be treated as untrusted.',
    constraints:
      '- Preserve public function signatures unless unsafe.\n- Replace type assertions with narrow type guards.\n- Keep runtime overhead minimal.',
    fewShotExample: '',
    thinkingDepth: 'HIGH',
    updatedAt: '2026-11-26',
  },
  {
    slug: 'postgres-query-plan-optimizer',
    title: 'PostgreSQL Query & Index Optimizer',
    category: 'Data & SQL',
    summary:
      'Diagnose sequential scans from EXPLAIN ANALYZE output and design composite or partial indexes.',
    model: 'gemini-4-neon',
    framework: 'xml',
    role: 'Database Performance Architect specializing in PostgreSQL',
    tone: 'Direct & Technical',
    audience: 'Backend engineers scaling transactional SQL workloads',
    outputFormat: 'markdown',
    goal: 'Analyze the slow SQL query and table schema to recommend targeted indexes, CTE rewrites, and pagination improvements.',
    context:
      'Tables contain 5M+ rows with heavy concurrent read traffic and strict p99 latency budgets under 25ms.',
    constraints:
      '- Explain the exact index column ordering rationale.\n- Warn about write amplification before suggesting extra indexes.\n- Provide runnable CREATE INDEX CONCURRENTLY statements.',
    fewShotExample: '',
    thinkingDepth: 'HIGH',
    updatedAt: '2026-11-25',
  },
  {
    slug: 'editorial-product-photography-prompt',
    title: 'Minimalist Product Studio Shot Director',
    category: 'Image & Visual',
    summary:
      'Craft high-precision visual prompts for clean architectural lighting, materials, and camera framing.',
    model: 'gemini-3.1-flash-lite-image',
    framework: 'image-studio',
    role: 'Commercial Creative Director & Studio Lighting Photographer',
    tone: 'Crisp diffused daylight, architectural minimal shadows, pure white & alabaster surface',
    audience: 'Designers generating studio-grade product assets',
    outputFormat: 'markdown',
    goal: 'Matte ceramic pour-over coffee brewer resting on a pale limestone plinth with subtle violet glass refraction',
    context:
      'Minimalist gallery studio with soft north-facing window light and generous clean negative space on the left third.',
    constraints:
      '85mm prime lens, f/4 aperture, crisp micro-textures, no logos, no floating text, no lens flare.',
    fewShotExample: '',
    thinkingDepth: 'LOW',
    updatedAt: '2026-11-24',
  },
  {
    slug: 'structured-json-invoice-extractor',
    title: 'Deterministic JSON Document Extractor',
    category: 'Data & SQL',
    summary:
      'Extract line items, tax breakdowns, currency codes, and vendor metadata into strict JSON.',
    model: 'gemini-4-hydrogen',
    framework: 'json-schema',
    role: 'Automated Financial Data Extraction Engine',
    tone: 'Direct & Technical',
    audience: 'FinOps automation pipelines and accounting APIs',
    outputFormat: 'json',
    goal: 'Parse raw invoice text into a normalized JSON object with vendor, invoiceNumber, issueDate, currency, lineItems, and totalAmount.',
    context:
      'Documents arrive from international suppliers with varying date formats and multi-line item descriptions.',
    constraints:
      '- Normalize all dates to YYYY-MM-DD.\n- Represent monetary amounts as numeric decimals without currency symbols.\n- Never invent missing tax IDs; use null when absent.',
    fewShotExample:
      '{"vendor":"Northwind Logistics","invoiceNumber":"INV-2041","issueDate":"2026-11-12","currency":"USD","lineItems":[{"description":"Freight Handling","quantity":2,"unitPrice":150.0}],"totalAmount":300.0}',
    thinkingDepth: 'LOW',
    updatedAt: '2026-11-23',
  },
  {
    slug: 'system-architecture-threat-model',
    title: 'API Security & Threat Model Reviewer',
    category: 'Reasoning',
    summary:
      'Identify SSRF, broken object-level auth, secret leakage, and rate-limit gaps before release.',
    model: 'gemini-4-carbon',
    framework: 'cot',
    role: 'Principal Application Security Architect',
    tone: 'Direct & Technical',
    audience: 'Security-conscious engineering leads conducting pre-launch reviews',
    outputFormat: 'checklist',
    goal: 'Perform an OWASP API Top 10 threat model on the described endpoint architecture and prioritize mitigations by exploitability.',
    context:
      'Public-facing multi-tenant web application hosted at the edge with third-party webhook integrations.',
    constraints:
      '- Classify each finding by severity (Critical, High, Medium).\n- Provide concrete remediation patterns rather than generic advice.\n- Flag any unvalidated URL fetches or missing ownership checks.',
    fewShotExample: '',
    thinkingDepth: 'HIGH',
    updatedAt: '2026-11-22',
  },
  {
    slug: 'saas-landing-copy-rewriter',
    title: 'Zero-Fluff SaaS Landing Copywriter',
    category: 'SEO & Writing',
    summary:
      'Replace vague marketing buzzwords with concrete capability statements, proof points, and clear CTAs.',
    model: 'gemini-4-hydrogen',
    framework: 'costar',
    role: 'Conversion Copywriter for Developer & B2B Tools',
    tone: 'Concise Executive',
    audience: 'Technical founders and product marketing leads',
    outputFormat: 'markdown',
    goal: 'Rewrite a SaaS hero headline, subheadline, and 3 feature blocks so each clearly states the user outcome in plain language.',
    context:
      'Buyers evaluate the product in under 8 seconds; clarity and specificity beat clever slogans.',
    constraints:
      '- Ban words like supercharge, unlock, revolutionize, empower, and seamless.\n- Keep hero headline under 10 words.\n- Pair every feature claim with a concrete mechanism.',
    fewShotExample: '',
    thinkingDepth: 'MEDIUM',
    updatedAt: '2026-11-21',
  },
  {
    slug: 'react-performance-profiler',
    title: 'React 19 Re-Render & Hydration Debugger',
    category: 'Coding',
    summary:
      'Pinpoint unnecessary client-component boundaries, unstable effect dependencies, and layout shifts.',
    model: 'gemini-4-neon',
    framework: 'xml',
    role: 'Frontend Core Web Vitals & React Architecture Specialist',
    tone: 'Direct & Technical',
    audience: 'React and Next.js frontend engineers',
    outputFormat: 'code',
    goal: 'Inspect the provided React component tree to push client interactivity to leaf nodes and eliminate redundant re-renders.',
    context:
      'Next.js 15 App Router with React 19; INP and LCP targets must stay under 100ms and 1.2s respectively.',
    constraints:
      '- Identify state updates triggered inside useEffect that belong in derived state or event handlers.\n- Recommend Server Component boundaries where hooks are unused.',
    fewShotExample: '',
    thinkingDepth: 'MEDIUM',
    updatedAt: '2026-11-20',
  },
  {
    slug: 'tailwind-accessibility-contrast-check',
    title: 'WCAG AA Contrast & Keyboard Audit',
    category: 'Coding',
    summary:
      'Verify color token contrast ratios, focus-visible rings, ARIA landmarks, and reduced-motion rules.',
    model: 'gemini-4-hydrogen',
    framework: 'rtf',
    role: 'Design Systems Accessibility Engineer',
    tone: 'Clear Instructional',
    audience: 'UI developers building accessible web interfaces',
    outputFormat: 'checklist',
    goal: 'Audit the component markup and Tailwind utility classes for WCAG 2.2 AA compliance across contrast, keyboard navigation, and screen readers.',
    context:
      'Interface uses a white and violet palette with interactive tabs, modals, and form inputs.',
    constraints:
      '- Flag any interactive element without focus-visible styles or accessible names.\n- Ensure touch targets meet 44px minimum on mobile.',
    fewShotExample: '',
    thinkingDepth: 'MEDIUM',
    updatedAt: '2026-11-19',
  },
  {
    slug: 'product-launch-changelog-writer',
    title: 'Engineering Changelog & Release Notes',
    category: 'SEO & Writing',
    summary:
      'Transform raw git commit diffs into crisp customer-facing release notes and migration steps.',
    model: 'gemini-4-hydrogen',
    framework: 'rtf',
    role: 'Developer Relations & Technical Documentation Lead',
    tone: 'Clear Instructional',
    audience: 'API consumers and product users upgrading versions',
    outputFormat: 'markdown',
    goal: 'Convert the provided commit summary into structured release notes grouped into Highlights, Improvements, Fixes, and Breaking Changes.',
    context:
      'Customers scan release notes quickly to check upgrade risk and new capabilities.',
    constraints:
      '- Lead each bullet with the user-facing impact.\n- Include explicit migration code snippets for breaking changes.',
    fewShotExample: '',
    thinkingDepth: 'LOW',
    updatedAt: '2026-11-18',
  },
  {
    slug: 'incident-root-cause-postmortem',
    title: 'Blameless Incident Root-Cause Analyzer',
    category: 'Reasoning',
    summary:
      'Synthesize logs and timeline events into a structured 5-Whys analysis and preventive action plan.',
    model: 'gemini-4-carbon',
    framework: 'cot',
    role: 'Site Reliability Engineering Incident Commander',
    tone: 'Concise Executive',
    audience: 'Engineering leadership and on-call reliability teams',
    outputFormat: 'markdown',
    goal: 'Analyze the incident timeline and telemetry notes to isolate root causes, contributing factors, and verifiable remediation owners.',
    context:
      'Production outage impacted edge API routing for 18 minutes during peak traffic.',
    constraints:
      '- Keep analysis strictly blameless and systems-focused.\n- Separate immediate hotfixes from long-term architectural hardening.',
    fewShotExample: '',
    thinkingDepth: 'HIGH',
    updatedAt: '2026-11-17',
  },
  {
    slug: 'ecommerce-product-schema-generator',
    title: 'E-Commerce Product JSON-LD & Copy',
    category: 'SEO & Writing',
    summary:
      'Produce persuasive product descriptions paired with rich Schema.org Product and Offer markup.',
    model: 'gemini-4-hydrogen',
    framework: 'json-schema',
    role: 'E-Commerce Merchandising & Structured Data Specialist',
    tone: 'Editorial & Authoritative',
    audience: 'Online retail storefronts optimizing Google Shopping visibility',
    outputFormat: 'json',
    goal: 'Generate a JSON bundle containing SEO title, bullet highlights, material specs, and valid Schema.org Product JSON-LD.',
    context:
      'Storefront prioritizes clean structured snippets with accurate price, availability, and SKU fields.',
    constraints:
      '- Never fabricate customer review counts or star ratings.\n- Output strictly parseable JSON.',
    fewShotExample: '',
    thinkingDepth: 'LOW',
    updatedAt: '2026-11-16',
  },
  {
    slug: 'data-pipeline-anomaly-classifier',
    title: 'Few-Shot Log & Telemetry Classifier',
    category: 'Data & SQL',
    summary:
      'Classify raw application error logs into actionable categories with confidence rationale.',
    model: 'gemini-4-hydrogen',
    framework: 'xml',
    role: 'Observability & Log Triage Classifier',
    tone: 'Direct & Technical',
    audience: 'DevOps alerting pipelines',
    outputFormat: 'json',
    goal: 'Classify incoming stack traces into NETWORK_TIMEOUT, AUTH_FAILURE, SCHEMA_MISMATCH, or RESOURCE_LIMIT.',
    context:
      'Logs originate from distributed edge workers and upstream REST microservices.',
    constraints:
      '- Return a single category enum, root_signal string, and suggested_runbook string.\n- Do not include markdown fences.',
    fewShotExample:
      '<example input="Error: connect ETIMEDOUT 10.0.4.12:443">{"category":"NETWORK_TIMEOUT","root_signal":"Upstream TLS handshake timeout","suggested_runbook":"verify-upstream-egress"}</example>',
    thinkingDepth: 'LOW',
    updatedAt: '2026-11-15',
  },
  {
    slug: 'saas-isometric-diagram-prompt',
    title: 'Clean Technical Architecture Visual',
    category: 'Image & Visual',
    summary:
      'Generate crisp white-and-violet isometric infrastructure visuals without cluttered neon glow.',
    model: 'gemini-3.1-flash-lite-image',
    framework: 'image-studio',
    role: 'Technical Visual Designer',
    tone: 'Bright studio white backdrop, subtle frosted glass and deep violet anodized accents',
    audience: 'SaaS documentation and landing pages',
    outputFormat: 'markdown',
    goal: 'Minimalist isometric modular server nodes connected by clean optical fiber pathways on a pure white studio surface',
    context:
      'Editorial technology illustration style, crisp geometric precision, soft ambient occlusion shadows.',
    constraints:
      'Orthographic isometric view, zero text labels, no cyberpunk neon, high contrast clean edges.',
    fewShotExample: '',
    thinkingDepth: 'LOW',
    updatedAt: '2026-11-14',
  },
  {
    slug: 'unit-test-edge-case-suite',
    title: 'Vitest Edge-Case Test Suite Builder',
    category: 'Coding',
    summary:
      'Generate deterministic unit tests covering boundary inputs, null states, and async failures.',
    model: 'gemini-4-neon',
    framework: 'xml',
    role: 'Senior Test Automation Engineer',
    tone: 'Direct & Technical',
    audience: 'TypeScript backend and library authors',
    outputFormat: 'code',
    goal: 'Write a complete Vitest test suite for the provided module covering happy paths, boundary conditions, and error propagation.',
    context:
      'Tests must execute deterministically without hitting live external networks.',
    constraints:
      '- Mock only boundary I/O (fetch, clock), never internal pure functions.\n- Use descriptive test names stating input and expected outcome.',
    fewShotExample: '',
    thinkingDepth: 'MEDIUM',
    updatedAt: '2026-11-13',
  },
  {
    slug: 'sql-analytics-cohort-retention',
    title: 'SaaS Cohort Retention SQL Builder',
    category: 'Data & SQL',
    summary:
      'Build window-function SQL queries for weekly user retention, churn, and expansion metrics.',
    model: 'gemini-4-neon',
    framework: 'rtf',
    role: 'Analytics Engineer',
    tone: 'Direct & Technical',
    audience: 'Product analytics and BI teams using PostgreSQL or BigQuery',
    outputFormat: 'code',
    goal: 'Write a clean CTE-based SQL query computing 12-week signup cohort retention percentages from an events table.',
    context:
      'Events table has user_id, event_name, and occurred_at timestamp columns.',
    constraints:
      '- Handle users with multiple events in the same week via DISTINCT.\n- Return cohort_week, week_offset, active_users, and retention_pct.',
    fewShotExample: '',
    thinkingDepth: 'MEDIUM',
    updatedAt: '2026-11-12',
  },
  {
    slug: 'video-product-demo-storyboard',
    title: 'Gemini Omni Product Video Storyboard',
    category: 'Image & Visual',
    summary:
      'Structure multi-shot 16:9 product demo sequences with camera motion, pacing, and audio cues.',
    model: 'gemini-omni-1.2-flash',
    framework: 'image-studio',
    role: 'Motion Designer & Commercial Video Director',
    tone: 'Calm architectural pacing, crisp smooth dolly moves, natural studio acoustics',
    audience: 'Product teams producing launch clips',
    outputFormat: 'markdown',
    goal: '15-second 3-shot sequence showcasing an interactive desktop workspace transitioning cleanly across clean white cards',
    context:
      'Shot 1: wide establishing desk view; Shot 2: macro screen interaction; Shot 3: calm pull-back.',
    constraints:
      'Smooth 24fps motion, consistent white and violet color grading, no rapid strobe cuts.',
    fewShotExample: '',
    thinkingDepth: 'LOW',
    updatedAt: '2026-11-11',
  },
  {
    slug: 'strategic-build-vs-buy-memo',
    title: 'Engineering Build vs. Buy Decision Memo',
    category: 'Reasoning',
    summary:
      'Weigh TCO, maintenance burden, vendor lock-in, and delivery velocity in a clear 1-page memo.',
    model: 'gemini-4-carbon',
    framework: 'costar',
    role: 'VP of Engineering & Technical Advisor',
    tone: 'Concise Executive',
    audience: 'CTOs, product leads, and finance stakeholders',
    outputFormat: 'markdown',
    goal: 'Evaluate whether to build an in-house capability or adopt a managed platform, outputting a structured decision matrix and recommendation.',
    context:
      'Small senior team of 6 engineers with tight Q1 launch commitments.',
    constraints:
      '- Quantify ongoing maintenance hours per month.\n- State clear reversal triggers if assumptions change.',
    fewShotExample: '',
    thinkingDepth: 'HIGH',
    updatedAt: '2026-11-10',
  },
  {
    slug: 'multilingual-ui-localization-pass',
    title: 'Context-Aware UI Localization Engine',
    category: 'SEO & Writing',
    summary:
      'Translate UI strings while preserving ICU placeholders, button length limits, and brand tone.',
    model: 'gemini-4-hydrogen',
    framework: 'json-schema',
    role: 'Senior Product Localization Specialist',
    tone: 'Clear Instructional',
    audience: 'Global product teams shipping localized web apps',
    outputFormat: 'json',
    goal: 'Translate the provided English UI dictionary into natural target-language copy without breaking variables or overflowing button widths.',
    context:
      'Strings include single-line navigation labels and button actions with {count} ICU placeholders.',
    constraints:
      '- Never translate placeholder variable names inside curly braces.\n- Keep button labels under 24 characters where possible.',
    fewShotExample: '',
    thinkingDepth: 'LOW',
    updatedAt: '2026-11-09',
  },
  {
    slug: 'regex-pattern-explainer-builder',
    title: 'Safe ReDoS-Free Regex Generator',
    category: 'Coding',
    summary:
      'Construct linear-time regular expressions with test vectors and catastrophic backtracking checks.',
    model: 'gemini-4-neon',
    framework: 'cot',
    role: 'Compiler & Pattern Parsing Engineer',
    tone: 'Direct & Technical',
    audience: 'Backend and validation library developers',
    outputFormat: 'markdown',
    goal: 'Design an ECMAScript-compatible regular expression for the described input format and prove it avoids catastrophic backtracking.',
    context:
      'Regex will run on untrusted user input inside Cloudflare Workers edge isolates.',
    constraints:
      '- Avoid nested quantifiers.\n- Provide 5 passing and 5 failing test strings.',
    fewShotExample: '',
    thinkingDepth: 'MEDIUM',
    updatedAt: '2026-11-08',
  },
  {
    slug: 'api-openapi-spec-writer',
    title: 'OpenAPI 3.1 Endpoint Contract Designer',
    category: 'Coding',
    summary:
      'Turn endpoint requirements into clean OpenAPI 3.1 YAML with error schemas and pagination.',
    model: 'gemini-4-neon',
    framework: 'xml',
    role: 'API Platform Architect',
    tone: 'Direct & Technical',
    audience: 'Platform teams building public REST APIs',
    outputFormat: 'code',
    goal: 'Generate an OpenAPI 3.1 specification for the described resource endpoints including cursor pagination and RFC 9457 error responses.',
    context:
      'REST API adheres to strict camelCase JSON conventions and idempotency keys on POST.',
    constraints:
      '- Include explicit 400, 401, 404, and 429 response schemas.\n- Provide realistic example payloads for every operation.',
    fewShotExample: '',
    thinkingDepth: 'MEDIUM',
    updatedAt: '2026-11-07',
  },
  {
    slug: 'competitive-positioning-teardown',
    title: 'Product Positioning & Wedge Analyzer',
    category: 'Reasoning',
    summary:
      'Compare product capabilities against market alternatives to isolate defensible differentiators.',
    model: 'gemini-4-carbon',
    framework: 'costar',
    role: 'B2B Product Strategy & Market Analyst',
    tone: 'Concise Executive',
    audience: 'Founders and product managers refining positioning',
    outputFormat: 'markdown',
    goal: 'Produce an objective capability matrix comparing our product against two alternatives and identify the sharpest entry wedge.',
    context:
      'Focus strictly on verifiable product workflows rather than marketing slogans.',
    constraints:
      '- Highlight gaps honestly alongside strengths.\n- End with 3 concrete product roadmap experiments.',
    fewShotExample: '',
    thinkingDepth: 'HIGH',
    updatedAt: '2026-11-06',
  },
  {
    slug: 'csv-data-cleaning-spec',
    title: 'Dirty CSV Normalization & Validation Plan',
    category: 'Data & SQL',
    summary:
      'Define deterministic deduplication, encoding cleanup, and schema coercion rules for messy imports.',
    model: 'gemini-4-hydrogen',
    framework: 'rtf',
    role: 'Data Engineering & ETL Specialist',
    tone: 'Direct & Technical',
    audience: 'Engineers building customer CSV onboarding pipelines',
    outputFormat: 'checklist',
    goal: 'Create a step-by-step normalization ruleset for messy user-uploaded CSVs with inconsistent phone numbers, currencies, and UTF-8 artifacts.',
    context:
      'Pipeline processes up to 50,000 rows per upload in memory-constrained serverless functions.',
    constraints:
      '- Require streaming row validation.\n- Quarantine malformed rows with line numbers instead of failing the whole batch.',
    fewShotExample: '',
    thinkingDepth: 'LOW',
    updatedAt: '2026-11-05',
  },
];

export function getFeaturedTemplates(limit = 12): PromptTemplateItem[] {
  return PROMPTS_CATALOG.slice(0, limit);
}

export function getTemplateBySlug(slug: string): PromptTemplateItem | undefined {
  return PROMPTS_CATALOG.find((item) => item.slug === slug);
}

export function getAllTemplateSlugs(): string[] {
  return PROMPTS_CATALOG.map((item) => item.slug);
}
