import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about Gemini Prompt Generator—a fast, free, no-login tool built to turn simple ideas into structured prompts for Google Gemini.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F8] text-[#0A0A0A]">
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4B4B55] hover:text-[#0A0A0A] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Generator</span>
        </Link>

        <article className="card-shadow mt-6 rounded-3xl p-7 sm:p-10 lg:p-12">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0A0A0A] sm:text-4xl">
            About Gemini Prompt Generator
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4B4B55]">
            Gemini Prompt Generator was created with a single goal: make writing clear,
            accurate, production-ready prompts effortless for everyone—without complex
            dashboards, paid subscriptions, or mandatory signups.
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#4B4B55] sm:text-base">
            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                Why We Built This Tool
              </h2>
              <p className="mt-2">
                Most people get generic AI answers simply because writing a well-structured
                prompt takes time. Adding the right role, background context, task steps,
                guardrails, and output formatting shouldn&apos;t require studying prompt
                engineering guides every time you need a quick answer.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                Built for Speed &amp; Privacy
              </h2>
              <p className="mt-2">
                Our interface stays intentionally focused—type your idea, click Generate
                Prompt, and copy the result in seconds. Your recent prompt history is saved
                strictly inside your own browser&apos;s local storage so you stay in full
                control of what you keep or clear.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                Get in Touch
              </h2>
              <p className="mt-2">
                We continually refine the generator based on real user feedback. If you
                have suggestions, partnership inquiries, or bug reports, please reach out
                through our{' '}
                <Link
                  href="/contact"
                  className="font-semibold text-[#0A0A0A] underline underline-offset-4"
                >
                  contact page
                </Link>
                .
              </p>
            </section>
          </div>

          <div className="mt-9">
            <Link
              href="/#generator"
              className="btn-black-pop inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold"
            >
              <span>Try the Prompt Generator</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
