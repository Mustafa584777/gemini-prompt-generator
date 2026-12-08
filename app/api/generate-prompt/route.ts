import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

interface GeneratePayload {
  idea?: string;
}

interface ModelCandidate {
  model: string;
  thinkingLevel: ThinkingLevel;
  delayMs: number;
}

const HIGH_DEMAND_MESSAGE =
  'This tool is currently in high demand. Please try again later.';

// Active Gemini text models ordered fastest-first.
// Free & paid tier models run first with staggered hedging + transient 503 retry.
const PRIMARY_MODELS: ModelCandidate[] = [
  { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 0 },
  { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayMs: 600 },
];

// Paid-tier Gemini 4 models used automatically as fallback when available on the API key.
const SECONDARY_MODELS: ModelCandidate[] = [
  { model: 'gemini-4-neon', thinkingLevel: ThinkingLevel.LOW, delayMs: 0 },
  { model: 'gemini-4-carbon', thinkingLevel: ThinkingLevel.LOW, delayMs: 400 },
];

const SYSTEM_INSTRUCTION = `You are an expert prompt engineer for Google Gemini.
Convert the user's brief idea into a single, copy-paste-ready, high-performing prompt optimized for Google Gemini.

Rules:
- Return ONLY the finished prompt text. Do not include greetings, explanations, preambles, or surrounding markdown code fences.
- For writing, coding, marketing, research, or data tasks: organize cleanly into concise labeled sections (Role, Context, Task, Constraints, Output Format).
- For image, photography, or video ideas: write a vivid, structured visual prompt covering Subject, Environment, Lighting, Camera/Composition, Style, and Constraints.
- Make every instruction concrete and immediately usable. Keep it crisp (100–180 words).`;

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0 || signal?.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function runWave(
  ai: GoogleGenAI,
  candidates: ModelCandidate[],
  idea: string,
  timeoutMs: number,
): Promise<string> {
  const waveController = new AbortController();
  const hardTimer = setTimeout(() => waveController.abort(), timeoutMs);
  let releaseStagger: (() => void) | null = null;
  const staggerRelease = new Promise<void>((resolve) => {
    releaseStagger = resolve;
  });

  const tasks = candidates.map(async (candidate) => {
    if (candidate.delayMs > 0) {
      await Promise.race([sleep(candidate.delayMs, waveController.signal), staggerRelease]);
    }
    if (waveController.signal.aborted) {
      throw new Error('WAVE_ABORTED');
    }

    try {
      const response = await ai.models.generateContent({
        model: candidate.model,
        contents: `Turn this idea into a production-ready Gemini prompt:\n\n${idea}`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          abortSignal: waveController.signal,
          thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
        },
      });

      const text = response.text?.trim();
      if (!text) {
        throw new Error(`EMPTY_RESPONSE:${candidate.model}`);
      }
      waveController.abort();
      return text;
    } catch (err) {
      // Wake staggered fallback immediately when the lead model fails fast (e.g., 503/429).
      if (releaseStagger) {
        releaseStagger();
      }
      throw err;
    }
  });

  try {
    return await Promise.any(tasks);
  } finally {
    clearTimeout(hardTimer);
    waveController.abort();
  }
}

function isTransientHighDemand(err: unknown): boolean {
  const errors = err instanceof AggregateError ? err.errors : [err];
  return errors.some((e) => {
    const msg = e instanceof Error ? e.message : String(e);
    return (
      msg.includes('503') ||
      msg.includes('UNAVAILABLE') ||
      msg.includes('high demand') ||
      msg.includes('500')
    );
  });
}

function isInvalidKeyError(err: unknown): boolean {
  const errors = err instanceof AggregateError ? err.errors : [err];
  return errors.some((e) => {
    const msg = e instanceof Error ? e.message : String(e);
    return msg.includes('API_KEY_INVALID');
  });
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
  const TOTAL_BUDGET_MS = 12000;

  // Attempt 1: Primary active models (gemini-4-hydrogen -> gemini-3.1-flash-lite)
  try {
    const prompt = await runWave(ai, PRIMARY_MODELS, idea, 6500);
    return NextResponse.json({ prompt });
  } catch (err) {
    if (isInvalidKeyError(err)) {
      return NextResponse.json({ error: HIGH_DEMAND_MESSAGE }, { status: 503 });
    }

    // Attempt 2: Try secondary Gemini 4 models (succeeds immediately on billing-enabled keys)
    const afterFirstMs = TOTAL_BUDGET_MS - (Date.now() - startedAt);
    if (afterFirstMs >= 1800) {
      try {
        const prompt = await runWave(
          ai,
          SECONDARY_MODELS,
          idea,
          Math.min(3500, afterFirstMs),
        );
        return NextResponse.json({ prompt });
      } catch {
        // Continue to transient retry if budget allows
      }
    }

    // Attempt 3: One brief backoff retry on primary models when upstream returned 503 spike
    const remainingMs = TOTAL_BUDGET_MS - (Date.now() - startedAt);
    if (isTransientHighDemand(err) && remainingMs >= 2500) {
      await sleep(450);
      try {
        const prompt = await runWave(
          ai,
          PRIMARY_MODELS,
          idea,
          Math.max(2000, TOTAL_BUDGET_MS - (Date.now() - startedAt)),
        );
        return NextResponse.json({ prompt });
      } catch {
        // Fall through to clean high-demand error
      }
    }
  }

  return NextResponse.json({ error: HIGH_DEMAND_MESSAGE }, { status: 503 });
}
