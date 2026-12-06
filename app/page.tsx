import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import { FaqSection } from '@/components/FaqSection';
import { HomeWorkspace } from '@/components/HomeWorkspace';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getFeaturedTemplates, PROMPTS_CATALOG } from '@/lib/prompts-catalog';
import { getBaseUrl, PROMPT_FAQS, SITE_META } from '@/lib/site-config';

export const revalidate = 3600;

export default function HomePage() {
  const featuredTemplates = getFeaturedTemplates(12);
  const baseUrl = getBaseUrl();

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

  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Generate a High-Performing Google Gemini Prompt',
    description: SITE_META.description,
    url: baseUrl,
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Enter your rough prompt idea',
        text: 'Write a brief sentence describing what you want Gemini to write, code, analyze, or visualize.',
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Click Generate Prompt',
        text: 'The generator automatically expands your idea with an expert role, grounded context, clear constraints, and output formatting.',
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Copy and paste into Gemini',
        text: 'Use the one-click Copy Prompt button and paste the structured prompt into Google Gemini or Google AI Studio.',
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-[#0A0A0A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />

      <SiteHeader />

      <main>
        {/* Clean Centered Hero */}
        <section className="mx-auto max-w-4xl px-4 pt-14 pb-9 text-center sm:px-6 sm:pt-20 sm:pb-11 lg:px-8">
          <h1 className="font-display text-[clamp(2.35rem,5vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-balance text-[#0A0A0A]">
            Turn Any Idea Into a Powerful Gemini Prompt
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#4B4B55] sm:text-lg">
            Type a simple sentence and get a clear, structured, copy-paste-ready prompt for
            Google Gemini in seconds. Zero complex settings.
          </p>
        </section>

        {/* Simple Generator + SEO Editorial Sections + Templates */}
        <HomeWorkspace
          initialTemplates={featuredTemplates}
          totalAvailable={PROMPTS_CATALOG.length}
        />

        {/* FAQ Section */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="scroll-mt-20 bg-white py-16 sm:py-24 shadow-[0_0_40px_rgba(0,0,0,0.03)]"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold tracking-wide text-[#52525B]">
              Frequently Asked Questions
            </p>
            <h2
              id="faq-heading"
              className="font-display mt-2 text-2xl font-bold tracking-tight text-balance text-[#0A0A0A] sm:text-4xl"
            >
              Everything You Need to Know About Gemini Prompting
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4B4B55]">
              Clear answers on pricing, privacy, speed, supported workflows, and prompt
              engineering best practices.
            </p>

            <FaqSection faqs={PROMPT_FAQS} />
          </div>
        </section>

        {/* Bottom Conversion Section */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="card-shadow rounded-3xl px-6 py-12 text-center sm:px-12">
              <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-[#0A0A0A] sm:text-3xl">
                Ready to Get Better Answers from Google Gemini?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#4B4B55] sm:text-base">
                Free forever with no login or signup needed. Enter your idea and generate a
                structured prompt in seconds.
              </p>
              <div className="mt-7 flex justify-center">
                <Link
                  href="#generator"
                  className="btn-black-pop inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold"
                >
                  <span>Start Generating Free</span>
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
