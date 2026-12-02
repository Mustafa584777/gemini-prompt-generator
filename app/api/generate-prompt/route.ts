import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import {
  GEMINI_MODELS,
  OUTPUT_FORMATS,
  PROMPT_FRAMEWORKS,
  type PromptBuilderConfig,
} from '@/lib/prompt-engine';

interface RefinePayload {
  config?: Partial<PromptBuilderConfig>;
  draftPrompt?: string;
}

const VALID_MODELS = new Set(GEMINI_MODELS.map((m) => m.id));
const VALID_FRAMEWORKS = new Set(PROMPT_FRAMEWORKS.map((f) => f.id));
const VALID_FORMATS = new Set(OUTPUT_FORMATS.map((f) => f.id));

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'Server Gemini API key is not configured. Add GEMINI_API_KEY in environment secrets to enable AI prompt refinement.',
      },
      { status: 503 },
    );
  }

  let body: RefinePayload;
  try {
    body = (await req.json()) as RefinePayload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const raw = body.config ?? {};
  const goal = typeof raw.goal === 'string' ? raw.goal.trim().slice(0, 2000) : '';
  if (!goal) {
    return NextResponse.json(
      { error: 'Please enter a task or goal before refining with Gemini.' },
      { status: 400 },
    );
  }

  const targetModel =
    raw.model && VALID_MODELS.has(raw.model) ? raw.model : 'gemini-4-hydrogen';
  const framework =
    raw.framework && VALID_FRAMEWORKS.has(raw.framework) ? raw.framework : 'costar';
  const outputFormat =
    raw.outputFormat && VALID_FORMATS.has(raw.outputFormat) ? raw.outputFormat : 'markdown';
  const role =
    typeof raw.role === 'string' && raw.role.trim()
      ? raw.role.trim().slice(0, 240)
      : 'Senior Domain Specialist';
  const tone =
    typeof raw.tone === 'string' && raw.tone.trim()
      ? raw.tone.trim().slice(0, 200)
      : 'Direct & Technical';
  const audience =
    typeof raw.audience === 'string' && raw.audience.trim()
      ? raw.audience.trim().slice(0, 240)
      : 'Technical practitioners';
  const context =
    typeof raw.context === 'string' ? raw.context.trim().slice(0, 1500) : '';
  const constraints =
    typeof raw.constraints === 'string' ? raw.constraints.trim().slice(0, 1500) : '';
  const fewShotExample =
    typeof raw.fewShotExample === 'string' ? raw.fewShotExample.trim().slice(0, 1500) : '';

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const systemInstruction = `You are a Principal Prompt Architect specializing in Google Gemini models.
Your job is to transform a user's prompt draft and parameters into a sharp, production-ready prompt tailored for ${targetModel} using the ${framework.toUpperCase()} structure.
Rules:
- Separate stable persona/rules into systemInstruction and the actionable task into userPrompt.
- Use clean XML tags (<context>, <task>, <constraints>, <examples>, <output_format>) or clear Markdown headings when appropriate for the selected framework.
- Eliminate fluff, vague buzzwords, and redundant filler.
- Add concrete edge-case guardrails and explicit formatting constraints matching "${outputFormat}".
- Identify reusable {{placeholder_variables}} if the prompt benefits from dynamic inputs.`;

  const metaInput = JSON.stringify(
    {
      targetModel,
      framework,
      outputFormat,
      role,
      tone,
      audience,
      goal,
      context,
      constraints,
      fewShotExample,
      draftPrompt:
        typeof body.draftPrompt === 'string' ? body.draftPrompt.slice(0, 2500) : '',
    },
    null,
    2,
  );

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Refine and elevate this Gemini prompt specification:\n\n${metaInput}`,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            systemInstruction: {
              type: Type.STRING,
              description: 'Concise system instruction defining persona, rules, and boundaries.',
            },
            userPrompt: {
              type: Type.STRING,
              description: 'The complete structured user prompt ready to send to Gemini.',
            },
            variables: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of placeholder variable names used in the prompt, if any.',
            },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 to 3 concise engineering notes explaining what was improved.',
            },
          },
          required: ['systemInstruction', 'userPrompt', 'variables', 'tips'],
        },
      },
    });

    const text = response.text?.trim();
    if (!text) {
      return NextResponse.json(
        { error: 'Gemini returned an empty response. Please try again.' },
        { status: 502 },
      );
    }

    const parsed = JSON.parse(text) as {
      systemInstruction: string;
      userPrompt: string;
      variables: string[];
      tips: string[];
    };

    return NextResponse.json({
      systemInstruction: parsed.systemInstruction,
      userPrompt: parsed.userPrompt,
      variables: Array.isArray(parsed.variables) ? parsed.variables : [],
      tips: Array.isArray(parsed.tips) ? parsed.tips : [],
      modelUsed: 'gemini-4-hydrogen',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to refine prompt with Gemini.';
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
      ? 429
      : message.includes('403') || message.includes('PERMISSION_DENIED')
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
