import type { MetadataRoute } from 'next';
import { PROMPTS_CATALOG } from '@/lib/prompts-catalog';
import { getBaseUrl } from '@/lib/site-config';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date('2026-12-01'),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];

  const promptRoutes: MetadataRoute.Sitemap = PROMPTS_CATALOG.map((item) => ({
    url: `${baseUrl}/prompts/${item.slug}`,
    lastModified: new Date(item.updatedAt),
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...promptRoutes];
}
