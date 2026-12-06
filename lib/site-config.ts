export function getBaseUrl(): string {
  const raw =
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    'https://gemini-prompt-generator.workers.dev';
  return raw.replace(/\/+$/, '');
}

export const SITE_META = {
  name: 'Gemini Prompt Generator',
  tagline: 'Free · No login or signup needed',
  title: 'Gemini Prompt Generator – Free AI Prompt Builder (No Login)',
  description:
    'Turn any rough idea into a clear, high-performing Google Gemini prompt in seconds. Free Gemini prompt generator with no login or signup needed.',
  keywords: [
    'Gemini prompt generator',
    'free Gemini prompt generator',
    'Google Gemini prompt builder',
    'AI prompt generator no login',
    'Gemini prompt optimizer',
    'prompt engineering tool',
    'Gemini image prompt generator',
    'Gemini coding prompt generator',
    'structured AI prompt maker',
    'CO-STAR prompt generator',
  ],
} as const;

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BeforeAfterExample {
  category: string;
  title: string;
  before: string;
  after: string;
  whyItWorks: string;
}

export interface PromptPillar {
  number: string;
  title: string;
  description: string;
  tip: string;
}

export interface UseCaseItem {
  title: string;
  description: string;
  sampleIdea: string;
}

export const BEFORE_AFTER_EXAMPLES: BeforeAfterExample[] = [
  {
    category: 'SEO & Content',
    title: 'Blog Post Outline',
    before: 'Write a blog post about electric bikes for city commuters.',
    after: `Role: You are an experienced urban mobility editor and technical SEO strategist.

Task: Create a comprehensive, search-intent-aligned blog post outline targeting the keyword "best electric bikes for city commuting".

Audience: Daily urban commuters traveling 5–15 miles who care about weight, battery range, theft protection, and maintenance costs.

Structure:
- Compelling H1 title (under 60 characters) and meta description (under 155 characters)
- H2/H3 outline covering buyer criteria, class types, range realities, and lock recommendations
- A 4-question FAQ section with concise 2-sentence answers

Constraints: Avoid generic filler, hype adjectives, or unverified pricing claims.`,
    whyItWorks:
      'Adds a clear persona, target audience distance, exact heading structure, character limits, and negative constraints.',
  },
  {
    category: 'Software Engineering',
    title: 'API Code Review',
    before: 'Check my Next.js API route for bugs.',
    after: `Role: You are a Principal TypeScript and Edge Runtime security engineer.

Task: Review the provided Next.js App Router API route for correctness, security vulnerabilities, cold-start latency, and error handling.

Checklist:
1. Validate input parsing, type safety, and edge-case payloads.
2. Flag missing authentication checks, secret exposure, or unsafe fetch calls.
3. Identify slow synchronous operations or unnecessary bundle imports.

Output Format: Group findings by severity (Critical, High, Medium) and provide exact TypeScript diff snippets for each fix.`,
    whyItWorks:
      'Directs Gemini to check concrete engineering failure modes and return prioritized, actionable code diffs.',
  },
  {
    category: 'Visual & Image Prompts',
    title: 'Product Studio Photo',
    before: 'Photo of a black coffee mug on a desk.',
    after: `Subject: A matte black stoneware coffee mug filled with freshly poured espresso, subtle crema visible on top.

Environment: Minimalist pale oak studio desk with clean negative space on the left third for editorial typography.

Lighting & Camera: Soft diffused north-facing window light from the side, crisp subtle rim highlight along the handle, gentle natural shadow. Shot on an 85mm prime lens at f/4, slight 30-degree overhead angle, realistic ceramic micro-texture.

Constraints: Pure photographic realism, no logos, no floating text, no artificial lens flare.`,
    whyItWorks:
      'Specifies material texture, lighting direction, focal length, framing angle, and explicit quality guardrails.',
  },
];

export const PROMPT_PILLARS: PromptPillar[] = [
  {
    number: '01',
    title: 'Clear Role & Perspective',
    description:
      'Assigning a specific specialist role narrows Gemini’s vocabulary, depth, and decision criteria immediately instead of producing generic advice.',
    tip: 'Prefer "Senior PostgreSQL performance engineer" over "expert".',
  },
  {
    number: '02',
    title: 'Unambiguous Objective',
    description:
      'Start the task with one concrete action verb—audit, extract, draft, refactor, compare, or summarize—so the model knows what finished looks like.',
    tip: 'Split multi-goal requests into numbered sequential steps.',
  },
  {
    number: '03',
    title: 'Grounded Context & Audience',
    description:
      'Tell Gemini who will read the output, what environment it runs in, and what inputs are already known to avoid irrelevant explanations.',
    tip: 'State reader skill level, tech stack, or platform limits in 1–2 lines.',
  },
  {
    number: '04',
    title: 'Clean Structural Delimiters',
    description:
      'Separating Role, Context, Task, Constraints, and Output Format into distinct labeled blocks helps Gemini follow complex instructions reliably.',
    tip: 'Use Markdown headings or XML tags when pasting source text.',
  },
  {
    number: '05',
    title: 'Explicit Guardrails & Constraints',
    description:
      'Telling the model what to avoid—word-count caps, banned buzzwords, no fabricated metrics, strict edge cases—cuts editing time in half.',
    tip: 'Ask Gemini to state assumptions whenever information is missing.',
  },
  {
    number: '06',
    title: 'Deterministic Output Format',
    description:
      'Specify whether you want a checklist, comparison table, valid JSON, clean code diff, or concise bullet summary before generation begins.',
    tip: 'Include a brief 2-line format template for repeatable workflows.',
  },
];

export const USE_CASE_ITEMS: UseCaseItem[] = [
  {
    title: 'SEO Articles & Content Briefs',
    description:
      'Generate keyword-focused outlines, meta descriptions, product copy, and publication-ready drafts free of AI fluff.',
    sampleIdea: 'Create an SEO pillar article outline about remote team productivity tools for startups',
  },
  {
    title: 'Coding, Debugging & Refactoring',
    description:
      'Turn short dev tasks into strict prompts covering edge cases, TypeScript safety, unit tests, and clean diffs.',
    sampleIdea: 'Refactor a messy React fetch hook into a clean TypeScript custom hook with abort cancellation',
  },
  {
    title: 'Marketing, Ads & Email Copy',
    description:
      'Craft crisp launch emails, landing page headlines, and social threads tailored to a specific buyer persona.',
    sampleIdea: 'Write a 3-email onboarding sequence for a minimalist time-tracking app aimed at freelancers',
  },
  {
    title: 'Data Extraction & SQL Queries',
    description:
      'Build accurate prompts for PostgreSQL window functions, CSV cleanup rules, and strict JSON extraction.',
    sampleIdea: 'Write a PostgreSQL query to calculate monthly SaaS customer churn and net revenue retention',
  },
  {
    title: 'Image & Video Direction',
    description:
      'Expand simple visual concepts into detailed prompts with lighting, camera lens, texture, and composition specs.',
    sampleIdea: 'Minimalist studio product shot of wireless matte-white headphones on travertine stone',
  },
  {
    title: 'Research, Strategy & Learning',
    description:
      'Break down dense topics into step-by-step explanations, decision matrices, and executive one-pagers.',
    sampleIdea: 'Build a decision matrix comparing building an in-house billing system versus using Stripe',
  },
];

export const PROMPT_FAQS: FaqItem[] = [
  {
    question: 'Is this Gemini Prompt Generator completely free to use?',
    answer:
      'Yes. You can generate, copy, and revisit unlimited Gemini prompts directly in your browser with no account, no login, no signup wall, and no credit card required.',
  },
  {
    question: 'How does the generator turn a short idea into a detailed prompt?',
    answer:
      'When you enter a brief idea and click Generate Prompt, our backend automatically analyzes your intent and structures it with a fitting expert role, task breakdown, relevant context, clear guardrails, and an explicit output format tailored for Google Gemini.',
  },
  {
    question: 'How fast are prompts generated?',
    answer:
      'Prompts are generated in just a few seconds. The server uses automatic multi-model Gemini fallback behind the scenes so even during high traffic, your request stays fast and reliable without you having to pick or manage model settings.',
  },
  {
    question: 'What kind of prompts can I create with this tool?',
    answer:
      'You can generate prompts for virtually any workflow: coding and debugging, SEO blog writing, marketing copy, business emails, SQL and data extraction, academic study guides, product photography, image generation, and video storyboards.',
  },
  {
    question: 'Does this work with Gemini, Gemini Live, Google AI Studio, and the API?',
    answer:
      'Yes. Every generated prompt is clean, plain-text structured output that you can paste straight into the Gemini web app, mobile app, Google AI Studio, or your application code.',
  },
  {
    question: 'Can I also use the generated prompts in ChatGPT or Claude?',
    answer:
      'Yes. While prompts are tuned for Google Gemini’s instruction-following strengths, universal prompt engineering principles like clear role definition, explicit constraints, and structured formatting also dramatically improve outputs in ChatGPT, Claude, and other LLMs.',
  },
  {
    question: 'Where is my prompt history saved? Is my data private?',
    answer:
      'Your generated prompt history is stored exclusively inside your own browser using localStorage—never inside a public database or user account. You can reopen past prompts or delete them anytime from the History panel.',
  },
  {
    question: 'Why do structured prompts get much better results than short one-liners?',
    answer:
      'Short one-line prompts force the AI to guess your audience, tone, length, and format, which produces generic answers. Structured prompts eliminate ambiguity upfront, giving you sharper, more accurate responses on the very first try.',
  },
];
