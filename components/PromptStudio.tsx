'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  AlertCircle,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Download,
  History,
  Loader2,
  RotateCcw,
  Trash2,
  Wand2,
} from 'lucide-react';
import { CopyButton } from '@/components/CopyButton';
import {
  compilePromptLocally,
  estimateTokenCount,
  GEMINI_MODELS,
  OUTPUT_FORMATS,
  PROMPT_FRAMEWORKS,
  TONE_PRESETS,
  type OutputFormatId,
  type PromptBuilderConfig,
  type ThinkingDepth,
} from '@/lib/prompt-engine';
import { PROMPTS_CATALOG, type PromptTemplateItem } from '@/lib/prompts-catalog';

interface RefinedOutput {
  systemInstruction: string;
  userPrompt: string;
  variables: string[];
  tips: string[];
  modelUsed: string;
}

interface SavedHistoryEntry {
  id: string;
  title: string;
  savedAt: string;
  config: PromptBuilderConfig;
  refined?: RefinedOutput | null;
}

interface PromptStudioProps {
  initialTemplate?: PromptTemplateItem | null;
}

const HISTORY_STORAGE_KEY = 'promptloom_history_v1';
const HISTORY_EVENT = 'promptloom-history-change';
const EMPTY_HISTORY: SavedHistoryEntry[] = [];
let cachedRawHistory: string | null = null;
let cachedParsedHistory: SavedHistoryEntry[] = EMPTY_HISTORY;

function subscribeHistory(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(HISTORY_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(HISTORY_EVENT, callback);
  };
}

function getHistorySnapshot(): SavedHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === cachedRawHistory) {
      return cachedParsedHistory;
    }
    cachedRawHistory = raw;
    if (!raw) {
      cachedParsedHistory = EMPTY_HISTORY;
      return cachedParsedHistory;
    }
    const parsed = JSON.parse(raw) as SavedHistoryEntry[];
    cachedParsedHistory = Array.isArray(parsed) ? parsed.slice(0, 15) : EMPTY_HISTORY;
    return cachedParsedHistory;
  } catch {
    return EMPTY_HISTORY;
  }
}

function getServerHistorySnapshot(): SavedHistoryEntry[] {
  return EMPTY_HISTORY;
}

const DEFAULT_CONFIG: PromptBuilderConfig = {
  goal: 'Design a production-ready Next.js API route that validates JSON payloads, calls Gemini cleanly, and returns structured error responses.',
  model: 'gemini-4-hydrogen',
  framework: 'costar',
  role: 'Staff TypeScript & Edge Runtime Architect',
  tone: 'Direct & Technical',
  audience: 'Full-stack engineers shipping to Cloudflare Workers',
  outputFormat: 'code',
  constraints:
    '- Avoid Node-only filesystem writes or gRPC dependencies.\n- Validate every input field before calling upstream APIs.\n- Include explicit HTTP status codes for validation and upstream errors.',
  context:
    'The application runs on Next.js 15 App Router deployed to Cloudflare Workers via OpenNext.',
  fewShotExample: '',
  thinkingDepth: 'MEDIUM',
};

function templateToConfig(tpl: PromptTemplateItem): PromptBuilderConfig {
  return {
    goal: tpl.goal,
    model: tpl.model,
    framework: tpl.framework,
    role: tpl.role,
    tone: tpl.tone,
    audience: tpl.audience,
    outputFormat: tpl.outputFormat,
    constraints: tpl.constraints,
    context: tpl.context,
    fewShotExample: tpl.fewShotExample,
    thinkingDepth: tpl.thinkingDepth,
  };
}

export function PromptStudio({ initialTemplate = null }: PromptStudioProps) {
  const [config, setConfig] = useState<PromptBuilderConfig>(() =>
    initialTemplate ? templateToConfig(initialTemplate) : DEFAULT_CONFIG,
  );
  const [activePresetTitle, setActivePresetTitle] = useState<string>(() =>
    initialTemplate ? initialTemplate.title : 'Custom Prompt',
  );
  const [outputTab, setOutputTab] = useState<'compiled' | 'split' | 'sdk'>('compiled');
  const [sourceMode, setSourceMode] = useState<'instant' | 'refined'>('instant');
  const [showFewShot, setShowFewShot] = useState(() =>
    Boolean(initialTemplate?.fewShotExample),
  );
  const [showHistory, setShowHistory] = useState(false);

  const [refined, setRefined] = useState<RefinedOutput | null>(null);
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const history = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot,
  );

  // Support deep links like /?template=nextjs-cloudflare-edge-audit on first load
  useEffect(() => {
    if (initialTemplate) return;
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('template');
    if (!slug) return;
    const found = PROMPTS_CATALOG.find((item) => item.slug === slug);
    if (!found) return;
    const rafId = window.requestAnimationFrame(() => {
      setConfig(templateToConfig(found));
      setActivePresetTitle(found.title);
      setShowFewShot(Boolean(found.fewShotExample));
      setRefined(null);
      setSourceMode('instant');
      setRefineError(null);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [initialTemplate]);

  const compiled = useMemo(() => compilePromptLocally(config), [config]);
  const selectedModel = useMemo(
    () => GEMINI_MODELS.find((m) => m.id === config.model) ?? GEMINI_MODELS[0],
    [config.model],
  );
  const selectedFramework = useMemo(
    () => PROMPT_FRAMEWORKS.find((f) => f.id === config.framework) ?? PROMPT_FRAMEWORKS[0],
    [config.framework],
  );

  const activeSystemInstruction =
    sourceMode === 'refined' && refined
      ? refined.systemInstruction
      : compiled.systemInstruction;

  const activeUserPrompt =
    sourceMode === 'refined' && refined ? refined.userPrompt : compiled.userPrompt;

  const activeCombinedPrompt = `### System Instruction\n${activeSystemInstruction}\n\n### User Prompt\n${activeUserPrompt}`;

  const activeApiSnippet = useMemo(() => {
    if (sourceMode === 'instant' || !refined) return compiled.apiSnippet;
    const thinkingSnippet = selectedModel.supportsThinking
      ? `,\n    thinkingConfig: { thinkingLevel: ThinkingLevel.${config.thinkingDepth} }`
      : '';
    return `import { GoogleGenAI${selectedModel.supportsThinking ? ', ThinkingLevel' : ''} } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: "${config.model}",
  contents: ${JSON.stringify(refined.userPrompt)},
  config: {
    systemInstruction: ${JSON.stringify(refined.systemInstruction)}${thinkingSnippet}
  },
});

console.log(response.text);`;
  }, [compiled.apiSnippet, config.model, config.thinkingDepth, refined, selectedModel.supportsThinking, sourceMode]);

  const activeTokenCount = estimateTokenCount(activeCombinedPrompt);

  const displayOutputText =
    outputTab === 'sdk'
      ? activeApiSnippet
      : outputTab === 'split'
        ? JSON.stringify(
            {
              model: config.model,
              systemInstruction: activeSystemInstruction,
              userPrompt: activeUserPrompt,
              ...(selectedModel.supportsThinking
                ? { thinkingLevel: config.thinkingDepth }
                : {}),
            },
            null,
            2,
          )
        : activeCombinedPrompt;

  const updateField = <K extends keyof PromptBuilderConfig>(
    key: K,
    value: PromptBuilderConfig[K],
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleLoadQuickPreset = (slug: string) => {
    const found = PROMPTS_CATALOG.find((item) => item.slug === slug);
    if (!found) return;
    setConfig(templateToConfig(found));
    setActivePresetTitle(found.title);
    setShowFewShot(Boolean(found.fewShotExample));
    setRefined(null);
    setSourceMode('instant');
    setRefineError(null);
  };

  const handleRefineWithGemini = async () => {
    if (!config.goal.trim()) {
      setRefineError('Enter a task or objective first so Gemini can refine your prompt.');
      return;
    }
    setIsRefining(true);
    setRefineError(null);

    try {
      const response = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          draftPrompt: compiled.combinedPrompt,
        }),
      });
      const data = (await response.json()) as Partial<RefinedOutput> & { error?: string };

      if (!response.ok || data.error) {
        setRefineError(
          data.error || 'Unable to refine prompt right now. Please try again.',
        );
        return;
      }

      if (data.systemInstruction && data.userPrompt) {
        setRefined({
          systemInstruction: data.systemInstruction,
          userPrompt: data.userPrompt,
          variables: data.variables ?? [],
          tips: data.tips ?? [],
          modelUsed: data.modelUsed ?? 'gemini-4-hydrogen',
        });
        setSourceMode('refined');
      }
    } catch {
      setRefineError('Network error while connecting to /api/generate-prompt.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleSaveToHistory = () => {
    const title =
      activePresetTitle !== 'Custom Prompt'
        ? activePresetTitle
        : config.goal.trim().slice(0, 48) || 'Untitled Prompt';

    const entry: SavedHistoryEntry = {
      id: `${Date.now()}`,
      title,
      savedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      config,
      refined: sourceMode === 'refined' ? refined : null,
    };

    const next = [entry, ...history].slice(0, 15);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(HISTORY_EVENT));
      setSavedNotice('Saved');
      window.setTimeout(() => setSavedNotice(null), 1800);
    } catch {
      setSavedNotice('Storage full');
      window.setTimeout(() => setSavedNotice(null), 2000);
    }
  };

  const handleDeleteHistory = (id: string) => {
    const next = history.filter((item) => item.id !== id);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(HISTORY_EVENT));
    } catch {
      // Ignore
    }
  };

  const handleLoadHistory = (entry: SavedHistoryEntry) => {
    setConfig(entry.config);
    setActivePresetTitle(entry.title);
    setShowFewShot(Boolean(entry.config.fewShotExample));
    setRefined(entry.refined ?? null);
    setSourceMode(entry.refined ? 'refined' : 'instant');
    setShowHistory(false);
  };

  const handleDownloadMarkdown = () => {
    const markdown = `# ${activePresetTitle}\n\nTarget Model: ${config.model}\nFramework: ${selectedFramework.label}\n\n${activeCombinedPrompt}\n`;
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'gemini-prompt.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setConfig({
      ...DEFAULT_CONFIG,
      goal: '',
      context: '',
      constraints: '',
      fewShotExample: '',
    });
    setActivePresetTitle('Custom Prompt');
    setRefined(null);
    setSourceMode('instant');
    setRefineError(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="studio"
        className="scroll-mt-20 rounded-2xl border border-[#E9E2FF] bg-white shadow-[0_12px_40px_-20px_rgba(109,40,217,0.18)]"
      >
        {/* Top Studio Utility Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E9E2FF] bg-[#FAF8FF] px-5 py-3.5 rounded-t-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6D5B94]">
            <span className="font-semibold text-[#1B0E36]">{activePresetTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedModel.label}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedFramework.label}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDD2FE] bg-white px-3 py-1.5 text-xs font-semibold text-[#4C1D95] transition-colors duration-150 hover:bg-[#F5F2FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">History ({history.length})</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDD2FE] bg-white px-3 py-1.5 text-xs font-semibold text-[#47356E] transition-colors duration-150 hover:bg-[#F5F2FF] hover:text-[#1B0E36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Collapsible Saved History Drawer */}
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="border-b border-[#E9E2FF] bg-[#FAF8FF] px-5 py-4"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-sm font-semibold text-[#1B0E36]">
                Saved Prompts (Browser Storage)
              </h2>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="cursor-pointer text-xs font-medium text-[#6D28D9] hover:underline"
              >
                Close
              </button>
            </div>

            {history.length === 0 ? (
              <p className="mt-2 text-sm text-[#6D5B94]">
                No saved prompts yet. Click Save in the output panel to store reusable prompts locally.
              </p>
            ) : (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {history.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#E9E2FF] bg-white px-3.5 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadHistory(entry)}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <p className="truncate text-sm font-medium text-[#1B0E36] hover:text-[#6D28D9]">
                        {entry.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6D5B94]">
                        {entry.config.framework.toUpperCase()} · {entry.savedAt}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHistory(entry.id)}
                      aria-label={`Delete ${entry.title}`}
                      className="shrink-0 cursor-pointer rounded p-1.5 text-[#6D5B94] hover:bg-[#F5F2FF] hover:text-[#4C1D95]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}

        {/* Main 2-Column Interactive Studio */}
        <div className="grid grid-cols-1 divide-y divide-[#E9E2FF] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left Column: Prompt Inputs */}
          <div className="space-y-6 p-5 sm:p-7 lg:col-span-6">
            {/* 1. Target Gemini Model */}
            <div>
              <label className="block text-sm font-semibold text-[#1B0E36]">
                Target Gemini Model
              </label>
              <div
                role="group"
                aria-label="Select Target Gemini Model"
                className="mt-2 grid grid-cols-1 gap-1.5 rounded-xl border border-[#E9E2FF] bg-[#FAF8FF] p-1.5 sm:grid-cols-2"
              >
                {GEMINI_MODELS.map((m) => {
                  const active = config.model === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => updateField('model', m.id)}
                      className={`flex cursor-pointer flex-col items-start rounded-lg px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9] ${
                        active
                          ? 'bg-[#6D28D9] text-white shadow-xs'
                          : 'text-[#47356E] hover:bg-white hover:text-[#1B0E36]'
                      }`}
                    >
                      <span className="text-xs font-semibold whitespace-nowrap">
                        {m.label}
                      </span>
                      <span
                        className={`mt-0.5 line-clamp-1 text-[11px] ${
                          active ? 'text-[#EDE9FE]' : 'text-[#6D5B94]'
                        }`}
                      >
                        {m.summary}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Prompt Framework */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label className="block text-sm font-semibold text-[#1B0E36]">
                  Prompt Architecture
                </label>
                <span className="text-xs text-[#6D5B94]">{selectedFramework.bestFor}</span>
              </div>
              <div
                role="group"
                aria-label="Select Prompt Framework"
                className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border border-[#E9E2FF] bg-[#FAF8FF] p-1.5 sm:grid-cols-3"
              >
                {PROMPT_FRAMEWORKS.map((fw) => {
                  const active = config.framework === fw.id;
                  return (
                    <button
                      key={fw.id}
                      type="button"
                      onClick={() => updateField('framework', fw.id)}
                      className={`cursor-pointer truncate rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9] ${
                        active
                          ? 'bg-white text-[#6D28D9] ring-1 ring-[#C4B5FD]'
                          : 'text-[#47356E] hover:bg-white/70 hover:text-[#1B0E36]'
                      }`}
                    >
                      {fw.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Task / Goal */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="prompt-goal"
                  className="block text-sm font-semibold text-[#1B0E36]"
                >
                  Task or Objective
                </label>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="text-[#6D5B94]">Examples:</span>
                  <button
                    type="button"
                    onClick={() => handleLoadQuickPreset('nextjs-cloudflare-edge-audit')}
                    className="cursor-pointer font-medium text-[#6D28D9] hover:underline"
                  >
                    Edge Audit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadQuickPreset('seo-pillar-content-architect')}
                    className="cursor-pointer font-medium text-[#6D28D9] hover:underline"
                  >
                    SEO Brief
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleLoadQuickPreset('structured-json-invoice-extractor')
                    }
                    className="cursor-pointer font-medium text-[#6D28D9] hover:underline"
                  >
                    JSON Extractor
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleLoadQuickPreset('editorial-product-photography-prompt')
                    }
                    className="cursor-pointer font-medium text-[#6D28D9] hover:underline"
                  >
                    Product Shot
                  </button>
                </div>
              </div>
              <textarea
                id="prompt-goal"
                rows={3}
                value={config.goal}
                onChange={(e) => updateField('goal', e.target.value)}
                placeholder="Describe clearly what Gemini should produce, analyze, or transform..."
                className="mt-2 w-full rounded-xl border border-[#DDD2FE] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1B0E36] placeholder:text-[#8E7CB8] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#EDE9FE]"
              />
            </div>

            {/* 4. Persona & Audience */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="prompt-role"
                  className="block text-sm font-semibold text-[#1B0E36]"
                >
                  Role / Persona
                </label>
                <input
                  id="prompt-role"
                  type="text"
                  value={config.role}
                  onChange={(e) => updateField('role', e.target.value)}
                  placeholder="e.g. Senior TypeScript Architect"
                  className="mt-1.5 w-full rounded-xl border border-[#DDD2FE] bg-white px-3.5 py-2 text-sm text-[#1B0E36] placeholder:text-[#8E7CB8] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#EDE9FE]"
                />
              </div>
              <div>
                <label
                  htmlFor="prompt-audience"
                  className="block text-sm font-semibold text-[#1B0E36]"
                >
                  Target Audience
                </label>
                <input
                  id="prompt-audience"
                  type="text"
                  value={config.audience}
                  onChange={(e) => updateField('audience', e.target.value)}
                  placeholder="e.g. Product engineers"
                  className="mt-1.5 w-full rounded-xl border border-[#DDD2FE] bg-white px-3.5 py-2 text-sm text-[#1B0E36] placeholder:text-[#8E7CB8] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#EDE9FE]"
                />
              </div>
            </div>

            {/* 5. Tone, Format & Thinking Depth */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="prompt-tone"
                  className="block text-sm font-semibold text-[#1B0E36]"
                >
                  Tone & Style
                </label>
                <select
                  id="prompt-tone"
                  value={TONE_PRESETS.includes(config.tone) ? config.tone : 'custom'}
                  onChange={(e) => {
                    if (e.target.value !== 'custom') {
                      updateField('tone', e.target.value);
                    }
                  }}
                  className="mt-1.5 w-full rounded-xl border border-[#DDD2FE] bg-white px-3 py-2 text-sm text-[#1B0E36] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#EDE9FE]"
                >
                  {TONE_PRESETS.map((tone) => (
                    <option key={tone} value={tone}>
                      {tone}
                    </option>
                  ))}
                  {!TONE_PRESETS.includes(config.tone) && (
                    <option value="custom">{config.tone}</option>
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="prompt-format"
                  className="block text-sm font-semibold text-[#1B0E36]"
                >
                  Output Format
                </label>
                <select
                  id="prompt-format"
                  value={config.outputFormat}
                  onChange={(e) =>
                    updateField('outputFormat', e.target.value as OutputFormatId)
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#DDD2FE] bg-white px-3 py-2 text-sm text-[#1B0E36] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#EDE9FE]"
                >
                  {OUTPUT_FORMATS.map((fmt) => (
                    <option key={fmt.id} value={fmt.id}>
                      {fmt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1B0E36]">
                  Thinking Depth
                </label>
                <div className="mt-1.5 flex rounded-xl border border-[#E9E2FF] bg-[#FAF8FF] p-1">
                  {(['LOW', 'MEDIUM', 'HIGH'] as ThinkingDepth[]).map((depth) => {
                    const disabled = !selectedModel.supportsThinking;
                    const active = config.thinkingDepth === depth;
                    return (
                      <button
                        key={depth}
                        type="button"
                        disabled={disabled}
                        onClick={() => updateField('thinkingDepth', depth)}
                        className={`flex-1 cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${
                          active && !disabled
                            ? 'bg-[#6D28D9] text-white'
                            : 'text-[#47356E] hover:text-[#1B0E36]'
                        }`}
                      >
                        {depth === 'LOW' ? 'Low' : depth === 'MEDIUM' ? 'Med' : 'High'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 6. Context & Constraints */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="prompt-context"
                  className="block text-sm font-semibold text-[#1B0E36]"
                >
                  Background Context
                </label>
                <textarea
                  id="prompt-context"
                  rows={3}
                  value={config.context}
                  onChange={(e) => updateField('context', e.target.value)}
                  placeholder="Environment, tech stack, domain rules..."
                  className="mt-1.5 w-full rounded-xl border border-[#DDD2FE] bg-white px-3.5 py-2 text-sm leading-relaxed text-[#1B0E36] placeholder:text-[#8E7CB8] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#EDE9FE]"
                />
              </div>

              <div>
                <label
                  htmlFor="prompt-constraints"
                  className="block text-sm font-semibold text-[#1B0E36]"
                >
                  Guardrails & Constraints
                </label>
                <textarea
                  id="prompt-constraints"
                  rows={3}
                  value={config.constraints}
                  onChange={(e) => updateField('constraints', e.target.value)}
                  placeholder="- Avoid filler&#10;- Enforce strict schema..."
                  className="mt-1.5 w-full rounded-xl border border-[#DDD2FE] bg-white px-3.5 py-2 text-sm leading-relaxed text-[#1B0E36] placeholder:text-[#8E7CB8] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#EDE9FE]"
                />
              </div>
            </div>

            {/* 7. Optional Few-Shot Example */}
            <div className="border-t border-[#E9E2FF] pt-4">
              <button
                type="button"
                onClick={() => setShowFewShot((v) => !v)}
                className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#4C1D95] hover:text-[#6D28D9]"
              >
                {showFewShot ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Few-Shot Reference Example (Optional)</span>
              </button>

              {showFewShot && (
                <textarea
                  aria-label="Few-Shot Reference Example"
                  rows={3}
                  value={config.fewShotExample}
                  onChange={(e) => updateField('fewShotExample', e.target.value)}
                  placeholder="Paste an ideal input/output pair or reference structure..."
                  className="mt-2.5 w-full rounded-xl border border-[#DDD2FE] bg-[#FAF8FF] px-3.5 py-2.5 font-mono-code text-xs leading-relaxed text-[#1B0E36] placeholder:text-[#8E7CB8] focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EDE9FE]"
                />
              )}
            </div>
          </div>

          {/* Right Column: Live Compiled Output & Gemini Refinement */}
          <div className="flex flex-col justify-between bg-[#FAF8FF]/60 p-5 sm:p-7 lg:col-span-6">
            <div>
              {/* Output Header Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Prompt Output View"
                  className="flex items-center gap-1 rounded-xl border border-[#E9E2FF] bg-white p-1"
                >
                  {(
                    [
                      { id: 'compiled', label: 'Compiled Prompt' },
                      { id: 'split', label: 'JSON Payload' },
                      { id: 'sdk', label: 'SDK Code' },
                    ] as const
                  ).map((tab) => {
                    const active = outputTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setOutputTab(tab.id)}
                        className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                          active
                            ? 'bg-[#6D28D9] text-white'
                            : 'text-[#47356E] hover:bg-[#FAF8FF] hover:text-[#1B0E36]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 text-xs text-[#6D5B94]">
                  <span className="font-mono-code tabular-nums">
                    ~{activeTokenCount} tokens
                  </span>
                </div>
              </div>

              {/* Instant vs Gemini Refined Toggle (only shown once refined) */}
              {refined && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDD2FE] bg-white px-3.5 py-2">
                  <span className="text-xs font-medium text-[#4C1D95]">
                    AI-refined output ready via {refined.modelUsed}
                  </span>
                  <div className="flex items-center gap-1 rounded-lg bg-[#FAF8FF] p-0.5">
                    <button
                      type="button"
                      onClick={() => setSourceMode('instant')}
                      className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        sourceMode === 'instant'
                          ? 'bg-white text-[#6D28D9] shadow-xs'
                          : 'text-[#6D5B94] hover:text-[#1B0E36]'
                      }`}
                    >
                      Instant Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceMode('refined')}
                      className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        sourceMode === 'refined'
                          ? 'bg-[#6D28D9] text-white'
                          : 'text-[#6D5B94] hover:text-[#1B0E36]'
                      }`}
                    >
                      Gemini Refined
                    </button>
                  </div>
                </div>
              )}

              {/* Error Banner (explicit icon + message) */}
              {refineError && (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#C4B5FD] bg-white p-3.5 text-sm text-[#4C1D95]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9]" aria-hidden="true" />
                  <p className="leading-snug">{refineError}</p>
                </div>
              )}

              {/* Code / Prompt Output Surface */}
              <div className="mt-4 overflow-hidden rounded-xl border border-[#E9E2FF] bg-white">
                <div className="flex items-center justify-between border-b border-[#E9E2FF] bg-[#FAF8FF] px-4 py-2.5 text-xs text-[#6D5B94]">
                  <span>
                    {sourceMode === 'refined' && refined
                      ? 'Gemini Refined Blueprint'
                      : 'Instant Deterministic Draft'}
                  </span>
                  <span className="font-mono-code tabular-nums">
                    {displayOutputText.length} chars
                  </span>
                </div>

                <pre className="max-h-[430px] overflow-auto p-4 font-mono-code text-[13px] leading-relaxed whitespace-pre-wrap text-[#1B0E36]">
                  {displayOutputText}
                </pre>
              </div>

              {/* Refined Metadata: Variables & Engineering Notes */}
              {sourceMode === 'refined' && refined && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="mt-4 space-y-3 rounded-xl border border-[#E9E2FF] bg-white p-4"
                >
                  {refined.variables.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-[#1B0E36]">
                        Template Variables
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-3 text-xs font-mono-code text-[#6D28D9]">
                        {refined.variables.map((variable) => (
                          <span key={variable}>{`{{${variable.replace(/[{}]/g, '')}}}`}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {refined.tips.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-[#1B0E36]">
                        Refinement Notes
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#47356E]">
                        {refined.tips.map((tip, idx) => (
                          <li key={idx}>
                            {idx + 1}. {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* Primary & Secondary Action Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E9E2FF] pt-5">
              <button
                type="button"
                onClick={handleRefineWithGemini}
                disabled={isRefining}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#6D28D9] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#5B21B6] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
              >
                {isRefining ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Refining Prompt...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" aria-hidden="true" />
                    <span>Refine with Gemini</span>
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <CopyButton
                  text={displayOutputText}
                  label={outputTab === 'sdk' ? 'Copy Code' : 'Copy Prompt'}
                  copiedLabel="Copied"
                />

                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDD2FE] bg-white px-3.5 py-2 text-sm font-semibold text-[#4C1D95] transition-colors duration-150 hover:bg-[#F5F2FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Export .md</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveToHistory}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDD2FE] bg-white px-3.5 py-2 text-sm font-semibold text-[#4C1D95] transition-colors duration-150 hover:bg-[#F5F2FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                >
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  <span>{savedNotice ?? 'Save'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
