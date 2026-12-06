import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CopyButton } from '@/components/CopyButton';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { compilePromptLocally } from '@/lib/prompt-engine';
import {
  getAllTemplateSlugs,
  getTemplateBySlug,
  PROMPTS_CATALOG,
} from '@/lib/prompts-catalog';
import { getBaseUrl, SITE_META } from '@/lib/site-config';

export const dynamicParams = true;
export const revalidate = 3600;

export function generateStaticParams() {
  return getAllTemplateSlugs()
    .slice(0, 24)
    .map((slug) => ({ slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) {
    return {
      title: 'Prompt Template Not Found',
    };
  }

  const baseUrl = getBaseUrl();
  const canonicalPath = `/prompts/${template.slug}`;

  return {
    title: `${template.title} – Free Gemini Prompt Template`,
    description: template.summary,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${template.title} | ${SITE_META.name}`,
      description: template.summary,
      url: `${baseUrl}${canonicalPath}`,
      type: 'article',
      siteName: SITE_META.name,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${template.title} | ${SITE_META.name}`,
      description: template.summary,
    },
  };
}

export default async function PromptBlueprintPage({ params }: PageProps) {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) {
    notFound();
  }

  const baseUrl = getBaseUrl();
  const compiled = compilePromptLocally({
    goal: template.goal,
    model: template.model,
    framework: template.framework,
    role: template.role,
    tone: template.tone,
    audience: template.audience,
    outputFormat: template.outputFormat,
    constraints: template.constraints,
    context: template.context,
    fewShotExample: template.fewShotExample,
    thinkingDepth: template.thinkingDepth,
  });

  const relatedTemplates = PROMPTS_CATALOG.filter(
    (item) => item.slug !== template.slug && item.category === template.category,
  ).slice(0, 3);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Templates',
        item: `${baseUrl}/#templates`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: template.title,
        item: `${baseUrl}/prompts/${template.slug}`,
      },
    ],
  };

  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: template.title,
    description: template.summary,
    step: [
      {
        '@type': 'HowToStep',
        name: 'Copy the structured prompt',
        text: compiled.combinedPrompt,
      },
      {
        '@type': 'HowToStep',
        name: 'Paste into Google Gemini and replace any placeholders',
        text: 'Open Gemini, paste the template, add your specific details, and run.',
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-[#0A0A0A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />

      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/#templates"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4B4B55] hover:text-[#0A0A0A] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Prompt Templates</span>
        </Link>

        {/* Header */}
        <header className="mt-6 pb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#71717A]">
            <span className="text-[#0A0A0A]">{template.category}</span>
            <span aria-hidden="true">·</span>
            <span>Free · No login needed</span>
            <span aria-hidden="true">·</span>
            <span>Updated {template.updatedAt}</span>
          </div>

          <h1 className="font-display mt-3 text-[clamp(2rem,3.6vw,2.85rem)] font-bold leading-tight tracking-tight text-balance text-[#0A0A0A]">
            {template.title}
          </h1>

          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#4B4B55] sm:text-lg">
            {template.summary}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={`/?template=${template.slug}#generator`}
              className="btn-black-pop inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold"
            >
              <span>Customize in Generator</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <CopyButton
              text={compiled.combinedPrompt}
              label="Copy Full Prompt"
              copiedLabel="Copied"
              variant="secondary"
              className="rounded-2xl px-5 py-3"
            />
          </div>
        </header>

        {/* Prompt Card */}
        <div className="space-y-6">
          <section className="card-shadow rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#0A0A0A]">
                Ready-to-Use Gemini Prompt
              </h2>
              <CopyButton
                text={compiled.combinedPrompt}
                label="Copy Prompt"
                variant="primary"
              />
            </div>
            <pre className="mt-5 overflow-x-auto whitespace-pre-wrap rounded-2xl bg-[#F7F7F8] p-5 font-mono-code text-sm leading-relaxed text-[#0A0A0A] shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)]">
              {compiled.combinedPrompt}
            </pre>
          </section>

          <section className="card-shadow rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#0A0A0A]">
                Original Prompt Idea
              </h2>
              <Link
                href={`/?template=${template.slug}#generator`}
                className="text-sm font-semibold text-[#0A0A0A] hover:underline"
              >
                Regenerate variation
              </Link>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#4B4B55] sm:text-base">
              {template.goal}
            </p>
          </section>
        </div>

        {/* Related Templates */}
        {relatedTemplates.length > 0 && (
          <section className="mt-14 pt-6">
            <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
              Related {template.category} Templates
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              {relatedTemplates.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/prompts/${rel.slug}`}
                  className="card-pop rounded-2xl p-5"
                >
                  <p className="text-xs font-semibold text-[#52525B]">{rel.category}</p>
                  <h3 className="font-display mt-2 text-base font-bold text-[#0A0A0A]">
                    {rel.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4B4B55]">
                    {rel.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
