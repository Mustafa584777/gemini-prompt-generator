import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

interface GeneratePayload {
  idea?: string;
}

interface FallbackCandidate {
  model: string;
  thinkingLevel: ThinkingLevel;
  timeoutMs: number;
}

const HIGH_DEMAND_MESSAGE =
  'This tool is currently in high demand. Please try again later.';

// Strict overall time budget so the API always finishes under 10 seconds.
const TOTAL_BUDGET_MS = 9200;
const MIN_ATTEMPT_WINDOW_MS = 1000;

// Continuous fallback chain across all active Gemini text models,
// ordered fastest-first so responses return rapidly under load.
const MODEL_FALLBACK_CHAIN: FallbackCandidate[] = [
  {
    model: 'gemini-4-hydrogen',
    thinkingLevel: ThinkingLevel.LOW,
    timeoutMs: 3200,
  },
  {
    model: 'gemini-3.1-flash-lite',
    thinkingLevel: ThinkingLevel.MINIMAL,
    timeoutMs: 2600,
  },
  {
    model: 'gemini-4-neon',
    thinkingLevel: ThinkingLevel.LOW,
    timeoutMs: 2800,
  },
  {
    model: 'gemini-4-carbon',
    thinkingLevel: ThinkingLevel.LOW,
    timeoutMs: 2600,
  },
  {
    model: 'gemini-4-argon',
    thinkingLevel: ThinkingLevel.LOW,
    timeoutMs: 2600,
  },
];

const SYSTEM_INSTRUCTION = `You are an expert prompt engineer for Google Gemini.
Convert the user's brief idea into a single, copy-paste-ready, high-performing prompt optimized for Google Gemini.

Rules:
- Return ONLY the finished prompt text. Do not include greetings, explanations, preambles, or surrounding markdown code fences.
- Match the structure automatically to the user's intent:
  - For writing, coding, marketing, research, or data tasks: organize cleanly into concise labeled sections (Role, Context, Task, Constraints, Output Format).
  - For image, photography, or video ideas: write a vivid, structured visual prompt covering Subject, Environment, Lighting, Camera/Composition, Style, and Constraints.
- Make every instruction concrete, unambiguous, and immediately usable. Use clear {{placeholder}} brackets only when the user must paste their own input (such as code or text).
- Keep the prompt crisp, practical, and free of generic filler or buzzwords (roughly 120–240 words).`;

async function runWithTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`TIMEOUT_${timeoutMs}MS`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({ error: HIGH_DEMAND_MESSAGE }, { status: 503 });
  }

  let body: GeneratePayload;
  try {
    body = (await req.json()) as GeneratePayload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const idea = typeof body.idea === 'string' ? body.idea.trim().slice(0, 2500) : '';
  if (!idea) {
    return NextResponse.json(
      { error: 'Please enter a prompt idea first.' },
      { status: 400 },
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const startedAt = Date.now();
  let lastStatus = 503;

  for (const candidate of MODEL_FALLBACK_CHAIN) {
    const remainingMs = TOTAL_BUDGET_MS - (Date.now() - startedAt);
    if (remainingMs < MIN_ATTEMPT_WINDOW_MS) {
      break;
    }

    const attemptTimeout = Math.min(candidate.timeoutMs, remainingMs);

    try {
      const response = await runWithTimeout(
        ai.models.generateContent({
          model: candidate.model,
          contents: `Turn this idea into a production-ready Gemini prompt:\n\n${idea}`,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
          },
        }),
        attemptTimeout,
      );

      const text = response.text?.trim();
      if (text) {
        return NextResponse.json({ prompt: text });
      }
      lastStatus = 503;
    } catch (err) {
      const message = err instanceof Error ? err.message : '';

      if (message.includes('API_KEY_INVALID')) {
        lastStatus = 503;
        break;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        lastStatus = 429;
        continue;
      }

      // Immediately continue to the next fallback model on timeout, 403 tier mismatch,
      // 404 availability, 500/503 overload, or transient network errors.
      lastStatus = 503;
      continue;
    }
  }

  return NextResponse.json({ error: HIGH_DEMAND_MESSAGE }, { status: lastStatus });
}
