export type GeminiModelId =
  | 'gemini-4-hydrogen'
  | 'gemini-4-neon'
  | 'gemini-4-carbon'
  | 'gemini-3.1-flash-lite-image'
  | 'gemini-omni-1.2-flash';

export type PromptFrameworkId =
  | 'costar'
  | 'xml'
  | 'rtf'
  | 'cot'
  | 'json-schema'
  | 'image-studio';

export type OutputFormatId =
  | 'markdown'
  | 'json'
  | 'xml'
  | 'code'
  | 'checklist';

export type ThinkingDepth = 'LOW' | 'MEDIUM' | 'HIGH';

export interface GeminiModelOption {
  id: GeminiModelId;
  label: string;
  summary: string;
  supportsThinking: boolean;
}

export interface PromptFrameworkOption {
  id: PromptFrameworkId;
  label: string;
  shortDesc: string;
  bestFor: string;
}

export interface PromptBuilderConfig {
  goal: string;
  model: GeminiModelId;
  framework: PromptFrameworkId;
  role: string;
  tone: string;
  audience: string;
  outputFormat: OutputFormatId;
  constraints: string;
  context: string;
  fewShotExample: string;
  thinkingDepth: ThinkingDepth;
}

export interface CompiledPromptResult {
  systemInstruction: string;
  userPrompt: string;
  combinedPrompt: string;
  apiSnippet: string;
  estimatedTokens: number;
}

export const GEMINI_MODELS: GeminiModelOption[] = [
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    summary: 'Fast general reasoning, writing, and structured output',
    supportsThinking: true,
  },
  {
    id: 'gemini-4-neon',
    label: 'Gemini 4 Neon',
    summary: 'Complex coding, architecture, math, and STEM analysis',
    supportsThinking: true,
  },
  {
    id: 'gemini-4-carbon',
    label: 'Gemini 4 Carbon',
    summary: 'Deep multi-step reasoning and root-cause auditing',
    supportsThinking: true,
  },
  {
    id: 'gemini-3.1-flash-lite-image',
    label: 'Gemini Flash Image',
    summary: 'Photorealistic scenes, studio assets, and visual editing',
    supportsThinking: false,
  },
  {
    id: 'gemini-omni-1.2-flash',
    label: 'Gemini Omni Flash',
    summary: 'Video direction, motion scripts, and multimodal scenes',
    supportsThinking: false,
  },
];

export const PROMPT_FRAMEWORKS: PromptFrameworkOption[] = [
  {
    id: 'costar',
    label: 'CO-STAR',
    shortDesc: 'Context, Objective, Style, Tone, Audience, Response',
    bestFor: 'Content, SEO, product copy, and structured briefs',
  },
  {
    id: 'xml',
    label: 'Few-Shot XML',
    shortDesc: 'Explicit XML tag boundaries for instructions and examples',
    bestFor: 'High-accuracy extraction, classification, and agent workflows',
  },
  {
    id: 'rtf',
    label: 'RTF Blueprint',
    shortDesc: 'Role, Task, and Format in a crisp three-part structure',
    bestFor: 'Quick everyday prompts with minimal token overhead',
  },
  {
    id: 'cot',
    label: 'Stepwise Reasoning',
    shortDesc: 'Explicit verification steps before final answer synthesis',
    bestFor: 'Architecture reviews, debugging, and analytical decisions',
  },
  {
    id: 'json-schema',
    label: 'JSON Contract',
    shortDesc: 'Strict schema-enforced prompt for programmatic pipelines',
    bestFor: 'APIs, parsers, UI hydration, and structured data extraction',
  },
  {
    id: 'image-studio',
    label: 'Visual Director',
    shortDesc: 'Subject, lighting, lens, composition, and material specs',
    bestFor: 'High-fidelity image and video generation prompts',
  },
];

export const OUTPUT_FORMATS: { id: OutputFormatId; label: string; instruction: string }[] = [
  {
    id: 'markdown',
    label: 'Structured Markdown',
    instruction: 'Return clean Markdown with clear headings, concise bullets, and zero filler.',
  },
  {
    id: 'json',
    label: 'Valid JSON',
    instruction: 'Return strictly valid JSON matching the requested keys with no markdown code fences unless requested.',
  },
  {
    id: 'xml',
    label: 'XML Tagged Blocks',
    instruction: 'Wrap distinct sections in semantic XML tags (<summary>, <details>, <next_steps>).',
  },
  {
    id: 'code',
    label: 'Production Code',
    instruction: 'Return idiomatic, type-safe production code with brief inline comments only where non-obvious.',
  },
  {
    id: 'checklist',
    label: 'Action Checklist',
    instruction: 'Return a prioritized checklist ordered by impact and execution sequence.',
  },
];

export const TONE_PRESETS = [
  'Direct & Technical',
  'Editorial & Authoritative',
  'Concise Executive',
  'Clear Instructional',
  'Warm & Conversational',
];

export function estimateTokenCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return Math.max(1, Math.ceil(trimmed.length / 4));
}

export function compilePromptLocally(config: PromptBuilderConfig): CompiledPromptResult {
  const goal = config.goal.trim() || '[Describe your core task or objective here]';
  const role = config.role.trim() || 'Senior Domain Specialist';
  const tone = config.tone.trim() || 'Direct & Technical';
  const audience = config.audience.trim() || 'Technical practitioners and decision makers';
  const context = config.context.trim();
  const constraints = config.constraints.trim();
  const fewShot = config.fewShotExample.trim();
  const formatMeta =
    OUTPUT_FORMATS.find((f) => f.id === config.outputFormat) ?? OUTPUT_FORMATS[0];

  const systemParts: string[] = [
    `You are a ${role}.`,
    `Communicate in a ${tone} tone tailored for ${audience}.`,
    formatMeta.instruction,
    'Never fabricate missing facts, APIs, or metrics; state assumptions explicitly when inputs are incomplete.',
  ];

  const systemInstruction = systemParts.join(' ');
  let userPrompt = '';

  if (config.framework === 'costar') {
    const blocks = [
      `# Context\n${context || 'Operate within modern production best practices and prioritize clarity over verbosity.'}`,
      `# Objective\n${goal}`,
      `# Style & Tone\n${tone} — written specifically for ${audience}.`,
      `# Constraints\n${constraints || '- Avoid generic filler or buzzwords.\n- Verify edge cases before finalizing output.'}`,
      `# Response Format\n${formatMeta.instruction}`,
    ];
    if (fewShot) {
      blocks.push(`# Reference Example\n${fewShot}`);
    }
    userPrompt = blocks.join('\n\n');
  } else if (config.framework === 'xml') {
    const blocks = [
      `<role>${role}</role>`,
      context ? `<context>\n${context}\n</context>` : '',
      `<task>\n${goal}\n</task>`,
      constraints ? `<constraints>\n${constraints}\n</constraints>` : `<constraints>\n- Keep every claim concrete and verifiable.\n- Stay strictly within the requested scope.\n</constraints>`,
      fewShot ? `<examples>\n${fewShot}\n</examples>` : '',
      `<output_format>\nTone: ${tone}\nAudience: ${audience}\nFormat: ${formatMeta.instruction}\n</output_format>`,
    ].filter(Boolean);
    userPrompt = blocks.join('\n\n');
  } else if (config.framework === 'rtf') {
    const blocks = [
      `Role: ${role} (${tone})`,
      `Task: ${goal}${context ? `\nBackground: ${context}` : ''}`,
      `Constraints: ${constraints || 'Be accurate, concise, and immediately actionable.'}`,
      `Format: ${formatMeta.instruction}`,
    ];
    if (fewShot) {
      blocks.push(`Example:\n${fewShot}`);
    }
    userPrompt = blocks.join('\n\n');
  } else if (config.framework === 'cot') {
    const blocks = [
      `Goal: ${goal}`,
      context ? `Context:\n${context}` : '',
      `Reasoning Protocol:\n1. Decompose the problem into core requirements and constraints.\n2. Identify potential failure modes, edge cases, or trade-offs.\n3. Validate your proposed solution against every constraint.\n4. Present the final answer cleanly.`,
      constraints ? `Strict Guardrails:\n${constraints}` : '',
      fewShot ? `Worked Example:\n${fewShot}` : '',
      `Output Specification:\n${formatMeta.instruction}`,
    ].filter(Boolean);
    userPrompt = blocks.join('\n\n');
  } else if (config.framework === 'json-schema') {
    const blocks = [
      `<objective>\n${goal}\n</objective>`,
      context ? `<input_context>\n${context}\n</input_context>` : '',
      `<schema_requirements>\nReturn a single valid JSON object with deterministic keys, strict types, and no trailing commentary.\n${constraints || 'Use camelCase keys, explicit ISO-8601 dates where applicable, and empty arrays instead of null for list fields.'}\n</schema_requirements>`,
      fewShot ? `<example_output>\n${fewShot}\n</example_output>` : '',
    ].filter(Boolean);
    userPrompt = blocks.join('\n\n');
  } else {
    // image-studio
    const blocks = [
      `Primary Subject & Action: ${goal}`,
      `Environment & Context: ${context || 'Clean architectural studio setting with natural depth and balanced negative space'}`,
      `Lighting & Atmosphere: ${tone === 'Direct & Technical' ? 'Crisp diffused studio key light, subtle rim separation, natural shadows' : tone}`,
      `Composition & Technical Specs: ${constraints || '35mm editorial lens, sharp focal plane, realistic textures, zero text artifacts or watermarks'}`,
      fewShot ? `Visual Reference Notes: ${fewShot}` : '',
    ].filter(Boolean);
    userPrompt = blocks.join('\n');
  }

  const combinedPrompt = `### System Instruction\n${systemInstruction}\n\n### User Prompt\n${userPrompt}`;

  const modelObj = GEMINI_MODELS.find((m) => m.id === config.model);
  const thinkingSnippet = modelObj?.supportsThinking
    ? `,\n    thinkingConfig: { thinkingLevel: ThinkingLevel.${config.thinkingDepth} }`
    : '';

  const safeSys = JSON.stringify(systemInstruction);
  const safeUser = JSON.stringify(userPrompt);

  const apiSnippet = `import { GoogleGenAI${modelObj?.supportsThinking ? ', ThinkingLevel' : ''} } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: "${config.model}",
  contents: ${safeUser},
  config: {
    systemInstruction: ${safeSys}${thinkingSnippet}
  },
});

console.log(response.text);`;

  return {
    systemInstruction,
    userPrompt,
    combinedPrompt,
    apiSnippet,
    estimatedTokens: estimateTokenCount(combinedPrompt),
  };
}
