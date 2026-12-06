'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import {
  TEMPLATE_CATEGORIES,
  type PromptTemplateItem,
  type TemplateCategory,
} from '@/lib/prompts-catalog';

interface TemplatesDirectoryProps {
  initialTemplates: PromptTemplateItem[];
  totalAvailable: number;
  onSelectIdea: (idea: string) => void;
}

export function TemplatesDirectory({
  initialTemplates,
  totalAvailable,
  onSelectIdea,
}: TemplatesDirectoryProps) {
  const [templates, setTemplates] = useState<PromptTemplateItem[]>(initialTemplates);
  const [activeCategory, setActiveCategory] = useState<'All' | TemplateCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingAll, setIsLoadingAll] = useState(false);
  const [hasLoadedFull, setHasLoadedFull] = useState(false);

  const fetchFilteredCatalog = async (
    category: 'All' | TemplateCategory,
    q: string,
  ) => {
    setIsLoadingAll(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (q.trim()) params.set('q', q.trim());

      const res = await fetch(`/api/templates?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { templates: PromptTemplateItem[] };
        setTemplates(data.templates);
        setHasLoadedFull(true);
      }
    } finally {
      setIsLoadingAll(false);
    }
  };

  const handleCategoryChange = (category: 'All' | TemplateCategory) => {
    setActiveCategory(category);
    void fetchFilteredCatalog(category, searchQuery);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    void fetchFilteredCatalog(activeCategory, value);
  };

  return (
    <section
      id="templates"
      aria-labelledby="templates-heading"
      className="scroll-mt-20 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#52525B]">
              Prompt Library
            </p>
            <h2
              id="templates-heading"
              className="font-display mt-2 text-2xl font-bold tracking-tight text-balance text-[#0A0A0A] sm:text-4xl"
            >
              Ready-to-Use Gemini Prompt Templates
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4B4B55]">
              Explore curated prompt templates for coding, SEO writing, SQL analytics,
              visual direction, and strategic reasoning. Load any idea straight into the
              generator or open its full page.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#71717A]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search templates..."
              aria-label="Search prompt templates"
              className="input-shadow w-full rounded-2xl py-3 pr-4 pl-11 text-sm text-[#0A0A0A] placeholder:text-[#71717A]"
            />
          </div>
        </div>

        {/* Category Filter Buttons (Borderless Popup) */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter templates by category"
            className="flex flex-wrap items-center gap-2"
          >
            {(['All', ...TEMPLATE_CATEGORIES] as const).map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`cursor-pointer whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A] ${
                    active ? 'btn-black-pop' : 'btn-white-pop text-[#3F3F46]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <p className="font-mono-code text-xs tabular-nums text-[#71717A]">
            Showing {templates.length} of {totalAvailable} templates
          </p>
        </div>

        {/* Cards Grid */}
        {isLoadingAll && templates.length === 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="card-shadow h-48 animate-pulse rounded-2xl"
              />
            ))}
          </div>
        ) : templates.length === 0 ? (
          <div className="card-shadow mt-8 rounded-3xl p-12 text-center">
            <p className="text-base font-semibold text-[#0A0A0A]">
              No prompt templates match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
                void fetchFilteredCatalog('All', '');
              }}
              className="btn-black-pop mt-5 cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((item) => (
              <article
                key={item.slug}
                className="card-pop flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#71717A]">
                    <span className="text-[#0A0A0A]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>Updated {item.updatedAt}</span>
                  </div>

                  <h3 className="font-display mt-3 text-lg font-bold leading-snug text-[#0A0A0A]">
                    <Link
                      href={`/prompts/${item.slug}`}
                      className="hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A]"
                    >
                      {item.title}
                    </Link>
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B4B55]">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectIdea(item.goal)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#0A0A0A] hover:underline hover:underline-offset-4"
                  >
                    <span>Try Idea</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <Link
                    href={`/prompts/${item.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#52525B] hover:text-[#0A0A0A]"
                  >
                    <span>View Prompt</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {!hasLoadedFull && templates.length < totalAvailable && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              disabled={isLoadingAll}
              onClick={() => void fetchFilteredCatalog('All', '')}
              className="btn-white-pop cursor-pointer rounded-2xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
            >
              {isLoadingAll
                ? 'Loading templates...'
                : `Browse All ${totalAvailable} Templates`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
