'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { GEMINI_MODELS, PROMPT_FRAMEWORKS } from '@/lib/prompt-engine';
import {
  TEMPLATE_CATEGORIES,
  type PromptTemplateItem,
  type TemplateCategory,
} from '@/lib/prompts-catalog';

interface TemplatesDirectoryProps {
  initialTemplates: PromptTemplateItem[];
  totalAvailable: number;
  onSelectTemplate: (template: PromptTemplateItem) => void;
}

export function TemplatesDirectory({
  initialTemplates,
  totalAvailable,
  onSelectTemplate,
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

  const getModelLabel = (id: string) =>
    GEMINI_MODELS.find((m) => m.id === id)?.label ?? id;

  const getFrameworkLabel = (id: string) =>
    PROMPT_FRAMEWORKS.find((f) => f.id === id)?.label ?? id;

  return (
    <section
      id="templates"
      aria-labelledby="templates-heading"
      className="scroll-mt-20 border-t border-[#E9E2FF] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              id="templates-heading"
              className="font-display text-2xl font-bold tracking-tight text-[#1B0E36] sm:text-3xl"
            >
              Curated Gemini Prompt Blueprints
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-[#47356E]">
              Start from battle-tested prompt architectures built for coding, SEO, SQL
              optimization, visual direction, and deep reasoning.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6D5B94]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search blueprints..."
              aria-label="Search prompt blueprints"
              className="w-full rounded-xl border border-[#DDD2FE] bg-white py-2.5 pr-4 pl-10 text-sm text-[#1B0E36] placeholder:text-[#8E7CB8] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#EDE9FE]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter blueprints by category"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E9E2FF] bg-[#FAF8FF] p-1.5"
          >
            {(['All', ...TEMPLATE_CATEGORIES] as const).map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9] ${
                    active
                      ? 'bg-[#6D28D9] text-white'
                      : 'text-[#47356E] hover:bg-white hover:text-[#1B0E36]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <p className="font-mono-code text-xs tabular-nums text-[#6D5B94]">
            Showing {templates.length} of {totalAvailable} blueprints
          </p>
        </div>

        {/* Blueprints Grid (Zero-Pill Card Discipline) */}
        {isLoadingAll && templates.length === 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-48 animate-pulse rounded-2xl border border-[#E9E2FF] bg-[#FAF8FF]"
              />
            ))}
          </div>
        ) : templates.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E9E2FF] bg-[#FAF8FF] p-10 text-center">
            <p className="text-base font-semibold text-[#1B0E36]">
              No prompt blueprints match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
                void fetchFilteredCatalog('All', '');
              }}
              className="mt-4 cursor-pointer rounded-lg bg-[#6D28D9] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B21B6]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((item) => (
              <article
                key={item.slug}
                className="flex flex-col justify-between rounded-2xl border border-[#E9E2FF] bg-white p-6 transition-colors duration-150 hover:border-[#C4B5FD]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6D5B94]">
                    <span className="text-[#6D28D9]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{getModelLabel(item.model)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{getFrameworkLabel(item.framework)}</span>
                  </div>

                  <h3 className="font-display mt-3 text-lg font-bold leading-snug text-[#1B0E36]">
                    <Link
                      href={`/prompts/${item.slug}`}
                      className="hover:text-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                    >
                      {item.title}
                    </Link>
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#47356E]">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#F3EEFF] pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(item)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#6D28D9] transition-colors hover:text-[#4C1D95]"
                  >
                    <span>Load in Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <Link
                    href={`/prompts/${item.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#47356E] hover:text-[#6D28D9]"
                  >
                    <span>Full Blueprint</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Load All Button if showing initial SSR slice */}
        {!hasLoadedFull && templates.length < totalAvailable && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              disabled={isLoadingAll}
              onClick={() => void fetchFilteredCatalog('All', '')}
              className="cursor-pointer rounded-xl border border-[#DDD2FE] bg-[#FAF8FF] px-6 py-3 text-sm font-semibold text-[#4C1D95] transition-colors duration-150 hover:bg-[#F3EEFF] disabled:opacity-60"
            >
              {isLoadingAll
                ? 'Loading all blueprints...'
                : `Browse All ${totalAvailable} Blueprints`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
