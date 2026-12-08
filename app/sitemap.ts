import type { MetadataRoute } from 'next';
import { CANONICAL_ORIGIN } from '@/lib/site-config';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${CANONICAL_ORIGIN}/`,
      lastModified: new Date('2026-12-07'),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];
}
