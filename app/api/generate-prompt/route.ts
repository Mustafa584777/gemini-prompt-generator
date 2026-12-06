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

// Ordered fastest high-quality Gemini models; total worst-case budget stays under 10s.
const MODEL_FALLBACK_CHAIN: FallbackCandidate[] = [
  {
    model: 'gemini-4-hydrogen',
    thinkingLevel: ThinkingLevel.LOW,
    timeoutMs: 4800,
  },
  {
    model: 'gemini-3.1-flash-lite',
    thinkingLevel: ThinkingLevel.MINIMAL,
    timeoutMs: 4200,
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
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'Server Gemini API key is not configured. Please add GEMINI_API_KEY in environment secrets.',
      },
      { status: 503 },
    );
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

  let lastErrorMessage = 'Unable to generate prompt right now. Please try again.';
  let lastStatus = 502;

  for (const candidate of MODEL_FALLBACK_CHAIN) {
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
        candidate.timeoutMs,
      );

      const text = response.text?.trim();
      if (text) {
        return NextResponse.json({ prompt: text });
      }
      lastErrorMessage = 'Gemini returned an empty response. Please try again.';
      lastStatus = 502;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream request failed.';
      lastErrorMessage = message;

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
        lastStatus = 403;
        break;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        lastStatus = 429;
        continue;
      }

      if (message.startsWith('TIMEOUT_')) {
        lastStatus = 504;
        lastErrorMessage = 'Request timed out. Please try again.';
        continue;
      }

      lastStatus = 500;
    }
  }

  return NextResponse.json({ error: lastErrorMessage }, { status: lastStatus });
}
