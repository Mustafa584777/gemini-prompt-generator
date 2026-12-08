import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description:
    'Important disclaimer regarding independent ownership, AI-generated prompt outputs, and liability for Gemini Prompt Generator.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DisclaimerPage() {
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
          <p className="text-xs font-medium text-[#71717A]">
            Last updated: December 7, 2026
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0A0A0A] sm:text-4xl">
            Disclaimer
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4B4B55]">
            Please read this disclaimer carefully before using Gemini Prompt Generator
            (geminipromptgenerator.online).
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#4B4B55] sm:text-base">
            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                1. Independent Tool (No Affiliation with Google)
              </h2>
              <p className="mt-2">
                Gemini Prompt Generator is an independent web utility. It is not affiliated
                with, endorsed by, sponsored by, or officially connected to Google LLC or
                the Google Gemini product team. &ldquo;Google&rdquo; and
                &ldquo;Gemini&rdquo; are trademarks of Google LLC, used strictly for
                descriptive purposes.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                2. AI-Generated Outputs
              </h2>
              <p className="mt-2">
                All prompts produced by this tool are generated automatically using AI
                models. While we aim for clear, helpful, and structured results, we make no
                guarantees regarding the accuracy, completeness, originality, or specific
                outcomes produced when you use those prompts in external AI platforms.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                3. No Professional Advice
              </h2>
              <p className="mt-2">
                Content and prompts generated on this website are provided strictly for
                general informational and productivity purposes. They do not constitute
                legal, financial, medical, tax, security, or professional advice. Always
                review generated outputs carefully before relying on them.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                4. Limitation of Responsibility
              </h2>
              <p className="mt-2">
                You are solely responsible for how you use, edit, publish, or execute any
                prompt created with this tool. We are not liable for any direct or indirect
                loss, data issue, or damage arising from your use of this website.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                5. Questions
              </h2>
              <p className="mt-2">
                If you have questions regarding this disclaimer, please reach out through
                our{' '}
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
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
