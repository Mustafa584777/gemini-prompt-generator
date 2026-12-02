'use client';

import { useCallback, useState } from 'react';
import { PromptStudio } from '@/components/PromptStudio';
import { TemplatesDirectory } from '@/components/TemplatesDirectory';
import type { PromptTemplateItem } from '@/lib/prompts-catalog';

interface HomeWorkspaceProps {
  initialTemplates: PromptTemplateItem[];
  totalAvailable: number;
}

export function HomeWorkspace({
  initialTemplates,
  totalAvailable,
}: HomeWorkspaceProps) {
  const [selection, setSelection] = useState<{
    template: PromptTemplateItem | null;
    version: number;
  }>({ template: null, version: 0 });

  const handleSelectTemplate = useCallback((template: PromptTemplateItem) => {
    setSelection((prev) => ({ template, version: prev.version + 1 }));
    const el = document.getElementById('studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <PromptStudio
          key={selection.version}
          initialTemplate={selection.template}
        />
      </section>

      <TemplatesDirectory
        initialTemplates={initialTemplates}
        totalAvailable={totalAvailable}
        onSelectTemplate={handleSelectTemplate}
      />
    </>
  );
}
