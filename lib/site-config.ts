export function getBaseUrl(): string {
  const raw =
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    'https://promptloom.workers.dev';
  return raw.replace(/\/+$/, '');
}

export const SITE_META = {
  name: 'PromptLoom',
  tagline: 'Gemini Prompt Generator & Engineering Studio',
  title: 'PromptLoom – Gemini Prompt Generator & Structured Studio',
  description:
    'Build structured, production-ready Gemini prompts in seconds. Compile CO-STAR, XML, and JSON Schema blueprints with instant preview and Gemini refinement.',
  keywords: [
    'Gemini prompt generator',
    'Gemini 4 prompt builder',
    'CO-STAR prompt framework',
    'structured prompt engineering',
    'XML prompt template',
    'Gemini system instruction generator',
    'AI prompt studio',
  ],
} as const;

export interface FaqItem {
  question: string;
  answer: string;
}

export const PROMPT_FAQS: FaqItem[] = [
  {
    question: 'How does PromptLoom structure prompts for Gemini models?',
    answer:
      'PromptLoom separates system instructions from the user task, wraps context and constraints in explicit XML or Markdown delimiters, and attaches strict output formatting rules so Gemini models follow instructions reliably on the first pass.',
  },
  {
    question: 'Which framework should I choose: CO-STAR, RTF, or Few-Shot XML?',
    answer:
      'Use CO-STAR for writing, SEO, and marketing tasks where audience and tone matter. Choose Few-Shot XML or JSON Schema for coding, extraction, and deterministic workflows, and RTF when you need a concise Role-Task-Format instruction.',
  },
  {
    question: 'Does the instant prompt compiler work without network latency?',
    answer:
      'Yes. Every change to your goal, persona, constraints, or output format compiles locally in your browser in under a millisecond. When you want deeper edge-case coverage, click Refine with Gemini to expand the blueprint via the server API.',
  },
  {
    question: 'Can I deploy this Gemini prompt generator directly to Cloudflare Workers?',
    answer:
      'Yes. PromptLoom is built with Next.js App Router and OpenNext for Cloudflare Workers, using lightweight edge-compatible modules, fast cold-start rendering, and pre-rendered SEO blueprint pages.',
  },
];
