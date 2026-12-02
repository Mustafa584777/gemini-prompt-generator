import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CopyButton } from '@/components/CopyButton';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import {
  compilePromptLocally,
  GEMINI_MODELS,
  PROMPT_FRAMEWORKS,
} from '@/lib/prompt-engine';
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
      title: 'Prompt Blueprint Not Found',
    };
  }

  const baseUrl = getBaseUrl();
  const canonicalPath = `/prompts/${template.slug}`;

  return {
    title: `${template.title} – Gemini Prompt Blueprint`,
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

  const modelMeta = GEMINI_MODELS.find((m) => m.id === template.model);
  const frameworkMeta = PROMPT_FRAMEWORKS.find((f) => f.id === template.framework);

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
        name: 'Prompt Blueprints',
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
        name: 'Set System Instruction',
        text: compiled.systemInstruction,
      },
      {
        '@type': 'HowToStep',
        name: 'Send Structured User Prompt',
        text: compiled.userPrompt,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-[#1B0E36]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />

      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/#templates"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#6D28D9] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Prompt Blueprints</span>
        </Link>

        {/* Title & Unboxed Metadata */}
        <header className="mt-6 border-b border-[#E9E2FF] pb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6D5B94]">
            <span className="text-[#6D28D9]">{template.category}</span>
            <span aria-hidden="true">·</span>
            <span>{modelMeta?.label ?? template.model}</span>
            <span aria-hidden="true">·</span>
            <span>{frameworkMeta?.label ?? template.framework}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-code tabular-nums">
              ~{compiled.estimatedTokens} tokens
            </span>
          </div>

          <h1 className="font-display mt-3 text-[clamp(2rem,3.5vw,2.75rem)] font-bold leading-tight tracking-tight text-balance text-[#1B0E36]">
            {template.title}
          </h1>

          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#47356E] sm:text-lg">
            {template.summary}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/?template=${template.slug}#studio`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6D28D9] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
            >
              <span>Customize in Studio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <CopyButton
              text={compiled.combinedPrompt}
              label="Copy Full Prompt"
              copiedLabel="Copied"
            />
          </div>
        </header>

        {/* Prompt Blueprint Sections */}
        <div className="mt-10 space-y-8">
          <section className="rounded-2xl border border-[#E9E2FF] bg-[#FAF8FF] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#1B0E36]">
                System Instruction
              </h2>
              <CopyButton text={compiled.systemInstruction} label="Copy System" />
            </div>
            <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-[#E9E2FF] bg-white p-4 font-mono-code text-sm leading-relaxed text-[#1B0E36]">
              {compiled.systemInstruction}
            </pre>
          </section>

          <section className="rounded-2xl border border-[#E9E2FF] bg-[#FAF8FF] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#1B0E36]">
                Structured User Prompt
              </h2>
              <CopyButton text={compiled.userPrompt} label="Copy Prompt" />
            </div>
            <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-[#E9E2FF] bg-white p-4 font-mono-code text-sm leading-relaxed text-[#1B0E36]">
              {compiled.userPrompt}
            </pre>
          </section>

          <section className="rounded-2xl border border-[#E9E2FF] bg-[#FAF8FF] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#1B0E36]">
                @google/genai TypeScript Integration
              </h2>
              <CopyButton text={compiled.apiSnippet} label="Copy Code" />
            </div>
            <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-[#E9E2FF] bg-white p-4 font-mono-code text-xs leading-relaxed text-[#1B0E36]">
              {compiled.apiSnippet}
            </pre>
          </section>
        </div>

        {/* Related Blueprints */}
        {relatedTemplates.length > 0 && (
          <section className="mt-14 border-t border-[#E9E2FF] pt-10">
            <h2 className="font-display text-xl font-bold text-[#1B0E36]">
              Related {template.category} Blueprints
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              {relatedTemplates.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/prompts/${rel.slug}`}
                  className="rounded-2xl border border-[#E9E2FF] bg-white p-5 transition-colors hover:border-[#C4B5FD]"
                >
                  <p className="text-xs font-medium text-[#6D28D9]">{rel.category}</p>
                  <h3 className="font-display mt-2 text-base font-bold text-[#1B0E36]">
                    {rel.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#47356E]">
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
