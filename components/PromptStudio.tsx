'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  History,
  Loader2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { CopyButton } from '@/components/CopyButton';
import { PROMPTS_CATALOG } from '@/lib/prompts-catalog';

interface HistoryEntry {
  id: string;
  idea: string;
  prompt: string;
  createdAt: string;
}

interface PromptStudioProps {
  initialIdea?: string;
}

const HISTORY_STORAGE_KEY = 'gemini_prompt_gen_history_v2';
const HISTORY_EVENT = 'gemini-prompt-history-update';
const EMPTY_HISTORY: HistoryEntry[] = [];
let cachedRaw: string | null = null;
let cachedList: HistoryEntry[] = EMPTY_HISTORY;

function subscribeHistory(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(HISTORY_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(HISTORY_EVENT, callback);
  };
}

function getHistorySnapshot(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === cachedRaw) return cachedList;
    cachedRaw = raw;
    if (!raw) {
      cachedList = EMPTY_HISTORY;
      return cachedList;
    }
    const parsed = JSON.parse(raw) as HistoryEntry[];
    cachedList = Array.isArray(parsed) ? parsed.slice(0, 20) : EMPTY_HISTORY;
    return cachedList;
  } catch {
    return EMPTY_HISTORY;
  }
}

function getServerHistorySnapshot(): HistoryEntry[] {
  return EMPTY_HISTORY;
}

function persistHistory(entries: HistoryEntry[]) {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries.slice(0, 20)));
    window.dispatchEvent(new Event(HISTORY_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function PromptStudio({ initialIdea = '' }: PromptStudioProps) {
  const [idea, setIdea] = useState(initialIdea);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const history = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot,
  );

  // Support deep links like /?template=slug#generator
  useEffect(() => {
    if (initialIdea) return;
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('template');
    if (!slug) return;
    const found = PROMPTS_CATALOG.find((item) => item.slug === slug);
    if (!found) return;
    const rafId = window.requestAnimationFrame(() => {
      setIdea(found.goal);
      setGeneratedPrompt('');
      setError(null);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [initialIdea]);

  const handleGenerate = async () => {
    const trimmed = idea.trim();
    if (!trimmed) {
      setError('Enter a short prompt idea before clicking Generate.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 11000);

    try {
      const response = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: trimmed }),
        signal: controller.signal,
      });

      const data = (await response.json()) as { prompt?: string; error?: string };
      if (!response.ok || !data.prompt) {
        setError(data.error || 'Could not generate prompt. Please try again.');
        return;
      }

      setGeneratedPrompt(data.prompt);

      const newEntry: HistoryEntry = {
        id: `${Date.now()}`,
        idea: trimmed,
        prompt: data.prompt,
        createdAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
      };
      persistHistory([newEntry, ...history.filter((h) => h.idea !== trimmed)]);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('Generation took longer than expected. Please try again.');
      } else {
        setError('Network error while generating your prompt. Please try again.');
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    setIdea('');
    setGeneratedPrompt('');
    setError(null);
  };

  const handleLoadHistory = (entry: HistoryEntry) => {
    setIdea(entry.idea);
    setGeneratedPrompt(entry.prompt);
    setError(null);
    setShowHistory(false);
  };

  const handleDeleteHistory = (id: string) => {
    persistHistory(history.filter((entry) => entry.id !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isGenerating) {
      e.preventDefault();
      void handleGenerate();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="generator"
        className="card-shadow scroll-mt-24 mx-auto max-w-4xl rounded-3xl p-5 sm:p-8 lg:p-10"
      >
        {/* Tool Top Row: Tagline + Only History & Clear */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
          <p className="text-xs font-medium text-[#52525B] sm:text-sm">
            Free <span aria-hidden="true">·</span> No login or signup needed
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              aria-expanded={showHistory}
              className="btn-white-pop inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold text-[#0A0A0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A]"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">History ({history.length})</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={!idea && !generatedPrompt && !error}
              className="btn-white-pop inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Collapsible History Panel */}
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="mb-6 rounded-2xl bg-[#F4F4F6] p-4 sm:p-5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.05)]"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-sm font-semibold text-[#0A0A0A]">
                Recent Prompts
              </h2>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="cursor-pointer text-xs font-semibold text-[#52525B] hover:text-[#0A0A0A] hover:underline"
              >
                Close
              </button>
            </div>

            {history.length === 0 ? (
              <p className="mt-2.5 text-sm text-[#52525B]">
                Your generated prompts appear here automatically and stay private in your browser.
              </p>
            ) : (
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {history.map((entry) => (
                  <li
                    key={entry.id}
                    className="card-pop flex items-center justify-between gap-3 rounded-xl px-3.5 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadHistory(entry)}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <p className="truncate text-sm font-medium text-[#0A0A0A]">
                        {entry.idea}
                      </p>
                      <p className="mt-0.5 text-xs text-[#71717A]">{entry.createdAt}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHistory(entry.id)}
                      aria-label="Remove saved prompt"
                      className="shrink-0 cursor-pointer rounded-lg p-1.5 text-[#71717A] transition-colors hover:bg-[#F4F4F6] hover:text-[#0A0A0A]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}

        {/* Single Prompt Idea Input */}
        <div>
          <label
            htmlFor="prompt-idea-input"
            className="sr-only"
          >
            Enter your prompt idea
          </label>
          <textarea
            id="prompt-idea-input"
            rows={4}
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your prompt idea... e.g., Write an SEO blog post outline about electric bikes for city commuters"
            className="input-shadow w-full resize-none rounded-2xl px-4 py-4 text-base leading-relaxed text-[#0A0A0A] placeholder:text-[#71717A] sm:px-5 sm:py-4"
          />

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#71717A]">
              <span>Try:</span>
              <button
                type="button"
                onClick={() =>
                  setIdea(
                    'Write an SEO blog outline comparing electric bikes for daily city commuting',
                  )
                }
                className="cursor-pointer font-medium text-[#3F3F46] hover:text-[#0A0A0A] hover:underline"
              >
                SEO blog post
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() =>
                  setIdea(
                    'Review my Next.js TypeScript API route for security bugs and performance issues',
                  )
                }
                className="cursor-pointer font-medium text-[#3F3F46] hover:text-[#0A0A0A] hover:underline"
              >
                Code review
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() =>
                  setIdea(
                    'Studio product photo of a matte black ceramic coffee mug on pale oak desk',
                  )
                }
                className="cursor-pointer font-medium text-[#3F3F46] hover:text-[#0A0A0A] hover:underline"
              >
                Product photo
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleGenerate()}
              disabled={isGenerating}
              className="btn-black-pop inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-7 py-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <span>Generate Prompt</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex items-start gap-2.5 rounded-2xl bg-[#F4F4F6] p-4 text-sm text-[#0A0A0A] shadow-[0_4px_16px_-6px_rgba(0,0,0,0.08)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#0A0A0A]" aria-hidden="true" />
            <p className="leading-snug">{error}</p>
          </motion.div>
        )}

        {/* Loading Skeleton */}
        {isGenerating && !generatedPrompt && (
          <div className="mt-8 space-y-3 rounded-2xl bg-[#F7F7F8] p-6 shadow-[inset_0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="h-4 w-1/3 animate-pulse rounded-md bg-[#E4E4E7]" />
            <div className="h-3.5 w-full animate-pulse rounded-md bg-[#E4E4E7]" />
            <div className="h-3.5 w-11/12 animate-pulse rounded-md bg-[#E4E4E7]" />
            <div className="h-3.5 w-4/5 animate-pulse rounded-md bg-[#E4E4E7]" />
            <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-[#E4E4E7]" />
          </div>
        )}

        {/* Generated Prompt Output */}
        {generatedPrompt && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-8 rounded-2xl bg-[#FAFAFA] p-5 sm:p-6 shadow-[0_6px_26px_-8px_rgba(0,0,0,0.09)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <h2 className="text-sm font-semibold text-[#0A0A0A]">
                Your Ready-to-Use Gemini Prompt
              </h2>
              <CopyButton
                text={generatedPrompt}
                label="Copy Prompt"
                copiedLabel="Copied"
                variant="primary"
              />
            </div>

            <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-xl bg-white p-4 sm:p-5 font-mono-code text-[13px] leading-relaxed text-[#0A0A0A] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              {generatedPrompt}
            </pre>
          </motion.div>
        )}
      </div>
    </MotionConfig>
  );
}
