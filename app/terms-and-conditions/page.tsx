import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description:
    'Terms and conditions governing your access to and use of Gemini Prompt Generator.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function TermsAndConditionsPage() {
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
            Terms and Conditions
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4B4B55]">
            By accessing or using Gemini Prompt Generator (geminipromptgenerator.online),
            you agree to be bound by these Terms and Conditions. If you do not agree,
            please discontinue use of the site.
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#4B4B55] sm:text-base">
            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                1. Permitted Use
              </h2>
              <p className="mt-2">
                You may use Gemini Prompt Generator free of charge for personal,
                educational, and commercial prompt creation. You retain the right to copy,
                modify, and use the prompts you generate.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                2. Prohibited Activities
              </h2>
              <p className="mt-2">
                You agree not to misuse this website, including attempting to bypass rate
                limits, running automated scraping scripts against our API endpoints,
                generating harmful, abusive, illegal, or malicious content, or disrupting
                service availability for other users.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                3. Service Availability
              </h2>
              <p className="mt-2">
                This tool is provided on an &ldquo;as is&rdquo; and &ldquo;as
                available&rdquo; basis without warranties of any kind. We may modify,
                temporarily suspend, or discontinue features at any time without prior
                notice.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                4. Intellectual Property
              </h2>
              <p className="mt-2">
                All website design, layout, original documentation, branding, and custom
                code remain the property of Gemini Prompt Generator. Third-party names and
                trademarks belong to their respective owners.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                5. Limitation of Liability
              </h2>
              <p className="mt-2">
                To the fullest extent permitted by law, Gemini Prompt Generator shall not
                be liable for any indirect, incidental, consequential, or punitive damages
                resulting from your access to or inability to use the website or generated
                prompts.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                6. Changes to These Terms
              </h2>
              <p className="mt-2">
                We may revise these Terms and Conditions from time to time. Continued use
                of the website after changes are published constitutes acceptance of the
                updated terms.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                7. Contact
              </h2>
              <p className="mt-2">
                Questions about these Terms and Conditions can be submitted anytime via our{' '}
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
