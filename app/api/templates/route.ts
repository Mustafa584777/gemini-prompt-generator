import { NextRequest, NextResponse } from 'next/server';
import { PROMPTS_CATALOG } from '@/lib/prompts-catalog';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const category = searchParams.get('category')?.trim() || '';
  const query = searchParams.get('q')?.trim().toLowerCase() || '';

  const filtered = PROMPTS_CATALOG.filter((item) => {
    const matchesCategory = !category || category === 'All' || item.category === category;
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.summary.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.framework.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  return NextResponse.json(
    {
      templates: filtered,
      total: filtered.length,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    },
  );
}
