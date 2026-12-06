'use client';

import { useCallback, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CopyButton } from '@/components/CopyButton';
import { PromptStudio } from '@/components/PromptStudio';
import { TemplatesDirectory } from '@/components/TemplatesDirectory';
import type { PromptTemplateItem } from '@/lib/prompts-catalog';
import {
  BEFORE_AFTER_EXAMPLES,
  PROMPT_PILLARS,
  USE_CASE_ITEMS,
} from '@/lib/site-config';

interface HomeWorkspaceProps {
  initialTemplates: PromptTemplateItem[];
  totalAvailable: number;
}

export function HomeWorkspace({
  initialTemplates,
  totalAvailable,
}: HomeWorkspaceProps) {
  const [selection, setSelection] = useState<{ idea: string; version: number }>({
    idea: '',
    version: 0,
  });

  const handleLoadIdea = useCallback((idea: string) => {
    setSelection((prev) => ({ idea, version: prev.version + 1 }));
    const el = document.getElementById('generator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <>
      {/* Main Simplified Generator Tool */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <PromptStudio
          key={selection.version}
          initialIdea={selection.idea}
        />
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="scroll-mt-20 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#52525B]">
              How It Works
            </p>
            <h2
              id="how-it-works-heading"
              className="font-display mt-2 text-2xl font-bold tracking-tight text-balance text-[#0A0A0A] sm:text-4xl"
            >
              From Rough Idea to Accurate Gemini Prompt in Three Steps
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Type your rough idea',
                desc: 'Write a single sentence describing what you want—an email, article outline, bug fix, SQL query, or image concept. No prompt syntax knowledge required.',
              },
              {
                step: '02',
                title: 'Click Generate Prompt',
                desc: 'Our backend automatically assigns the right expert role, clear task instructions, practical guardrails, and output structure in seconds.',
              },
              {
                step: '03',
                title: 'Copy and paste into Gemini',
                desc: 'Copy your finished prompt with one click and paste it into Google Gemini, AI Studio, or any AI workflow for sharper results on the first pass.',
              },
            ].map((item) => (
              <div key={item.step} className="card-pop rounded-2xl p-7">
                <span className="font-mono-code text-xs font-semibold text-[#71717A]">
                  {item.step}.
                </span>
                <h3 className="font-display mt-3 text-lg font-bold text-[#0A0A0A]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4B4B55]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Before & After Examples */}
      <section
        id="examples"
        aria-labelledby="examples-heading"
        className="scroll-mt-20 bg-white py-16 sm:py-24 shadow-[0_0_40px_rgba(0,0,0,0.03)]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#52525B]">
              Real Transformations
            </p>
            <h2
              id="examples-heading"
              className="font-display mt-2 text-2xl font-bold tracking-tight text-balance text-[#0A0A0A] sm:text-4xl"
            >
              Before & After: See Why Structured Prompts Outperform One-Liners
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4B4B55]">
              Vague prompts force Gemini to guess your tone, audience, and format. Compare
              a basic idea against the structured prompt this tool creates automatically.
            </p>
          </div>

          <div className="mt-12 space-y-8">
            {BEFORE_AFTER_EXAMPLES.map((example) => (
              <article
                key={example.title}
                className="rounded-3xl bg-[#F7F7F8] p-6 sm:p-8 shadow-[0_8px_30px_-14px_rgba(0,0,0,0.08)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#52525B]">
                      {example.category}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-bold text-[#0A0A0A]">
                      {example.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleLoadIdea(example.before)}
                      className="btn-white-pop inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                    >
                      <span>Try This Idea</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <CopyButton
                      text={example.after}
                      label="Copy Result"
                      copiedLabel="Copied"
                      variant="primary"
                      className="px-4 py-2.5 text-xs"
                    />
                  </div>
                </div>

                <div className="mt-6 grid gap-5 lg:grid-cols-12">
                  <div className="card-shadow flex flex-col justify-between rounded-2xl p-5 lg:col-span-4">
                    <div>
                      <p className="text-xs font-semibold text-[#71717A]">
                        Before · User Idea
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#0A0A0A]">
                        &ldquo;{example.before}&rdquo;
                      </p>
                    </div>
                    <p className="mt-5 text-xs leading-relaxed text-[#52525B]">
                      <strong className="font-semibold text-[#0A0A0A]">Why it improves: </strong>
                      {example.whyItWorks}
                    </p>
                  </div>

                  <div className="card-shadow rounded-2xl p-5 lg:col-span-8">
                    <p className="text-xs font-semibold text-[#0A0A0A]">
                      After · Generated Gemini Prompt
                    </p>
                    <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono-code text-xs leading-relaxed text-[#18181B]">
                      {example.after}
                    </pre>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Six Pillars of Prompt Quality */}
      <section
        id="guide"
        aria-labelledby="pillars-heading"
        className="scroll-mt-20 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#52525B]">
              Prompt Engineering Guide
            </p>
            <h2
              id="pillars-heading"
              className="font-display mt-2 text-2xl font-bold tracking-tight text-balance text-[#0A0A0A] sm:text-4xl"
            >
              Six Elements Built Into Every Generated Prompt
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4B4B55]">
              Instead of forcing you through dozens of sliders and dropdowns, the generator
              applies proven Gemini prompt engineering fundamentals automatically behind
              the scenes.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PROMPT_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="card-pop flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <span className="font-mono-code text-xs font-semibold text-[#71717A]">
                    {pillar.number}.
                  </span>
                  <h3 className="font-display mt-2.5 text-lg font-bold text-[#0A0A0A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B4B55]">
                    {pillar.description}
                  </p>
                </div>
                <p className="mt-5 text-xs font-medium text-[#52525B]">
                  Tip: {pillar.tip}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section
        id="use-cases"
        aria-labelledby="use-cases-heading"
        className="scroll-mt-20 bg-white py-16 sm:py-24 shadow-[0_0_40px_rgba(0,0,0,0.03)]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#52525B]">
              Popular Workflows
            </p>
            <h2
              id="use-cases-heading"
              className="font-display mt-2 text-2xl font-bold tracking-tight text-balance text-[#0A0A0A] sm:text-4xl"
            >
              Built for Writers, Developers, Marketers & Creators
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4B4B55]">
              Click any workflow below to pre-fill a realistic starting idea into the
              prompt generator above.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {USE_CASE_ITEMS.map((item) => (
              <div
                key={item.title}
                className="card-pop flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0A0A0A]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B4B55]">
                    {item.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleLoadIdea(item.sampleIdea)}
                  className="mt-6 inline-flex cursor-pointer items-center gap-1.5 text-left text-sm font-semibold text-[#0A0A0A] hover:underline hover:underline-offset-4"
                >
                  <span>Load example idea</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curated Prompt Templates Directory */}
      <TemplatesDirectory
        initialTemplates={initialTemplates}
        totalAvailable={totalAvailable}
        onSelectIdea={handleLoadIdea}
      />
    </>
  );
}
