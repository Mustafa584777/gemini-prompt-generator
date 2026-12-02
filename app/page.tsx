import Link from 'next/link';
import { FaqSection } from '@/components/FaqSection';
import { HomeWorkspace } from '@/components/HomeWorkspace';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { PROMPT_FRAMEWORKS } from '@/lib/prompt-engine';
import { getFeaturedTemplates, PROMPTS_CATALOG } from '@/lib/prompts-catalog';
import { PROMPT_FAQS } from '@/lib/site-config';

export const revalidate = 3600;

export default function HomePage() {
  const featuredTemplates = getFeaturedTemplates(12);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: PROMPT_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-white text-[#1B0E36]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <SiteHeader />

      <main>
        {/* Hero Header */}
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 lg:px-8 lg:pt-14 lg:pb-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-wide text-[#6D28D9]">
                Gemini Prompt Engineering Studio
              </p>
              <h1 className="font-display mt-2.5 text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-balance text-[#1B0E36]">
                Build structured Gemini prompts with zero guesswork
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#47356E] sm:text-lg">
                Compile deterministic CO-STAR, XML, and JSON Schema blueprints locally in
                milliseconds, or refine them directly with Gemini on the server.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-4 text-sm">
              <Link
                href="#templates"
                className="font-semibold text-[#6D28D9] hover:underline hover:underline-offset-4"
              >
                Browse {PROMPTS_CATALOG.length} Blueprints
              </Link>
              <span className="text-[#DDD2FE]" aria-hidden="true">
                /
              </span>
              <Link
                href="#frameworks"
                className="font-semibold text-[#47356E] hover:text-[#6D28D9] hover:underline hover:underline-offset-4"
              >
                Read Prompt Frameworks
              </Link>
            </div>
          </div>
        </section>

        {/* Interactive Prompt Studio + Curated Templates Directory */}
        <HomeWorkspace
          initialTemplates={featuredTemplates}
          totalAvailable={PROMPTS_CATALOG.length}
        />

        {/* Prompt Frameworks Reference Section */}
        <section
          id="frameworks"
          aria-labelledby="frameworks-heading"
          className="scroll-mt-20 border-t border-[#E9E2FF] bg-[#FAF8FF] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2
                id="frameworks-heading"
                className="font-display text-2xl font-bold tracking-tight text-[#1B0E36] sm:text-3xl"
              >
                Six Structured Prompt Architectures
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-[#47356E]">
                Gemini models perform best when instructions, background context, examples,
                and output rules live in clearly separated blocks.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {PROMPT_FRAMEWORKS.map((fw, index) => (
                <div
                  key={fw.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E9E2FF] bg-white p-6"
                >
                  <div>
                    <span className="font-mono-code text-xs font-medium text-[#6D28D9]">
                      0{index + 1}.
                    </span>
                    <h3 className="font-display mt-2 text-lg font-bold text-[#1B0E36]">
                      {fw.label}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#47356E]">
                      {fw.shortDesc}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-[#F3EEFF] pt-3 text-xs text-[#6D5B94]">
                    Best for: {fw.bestFor}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SEO FAQ & Guide */}
        <section
          id="guide"
          aria-labelledby="guide-heading"
          className="scroll-mt-20 border-t border-[#E9E2FF] bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2
              id="guide-heading"
              className="font-display text-2xl font-bold tracking-tight text-[#1B0E36] sm:text-3xl"
            >
              Gemini Prompt Engineering Guide & FAQ
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-[#47356E]">
              Practical guidelines for writing faster, more accurate prompts across Gemini 4
              Hydrogen, Neon, Carbon, and multimodal models.
            </p>

            <FaqSection faqs={PROMPT_FAQS} />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
