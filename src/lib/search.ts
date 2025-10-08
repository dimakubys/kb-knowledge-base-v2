import { prisma } from '@/lib/db';
import { z } from 'zod';

export const searchQuerySchema = z.object({
  q: z.string().min(1, 'Введите поисковый запрос').max(200),
  type: z.enum(['article', 'script', 'template', 'all']).default('all'),
  section: z.string().optional()
});

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;

export interface SearchResultItem {
  id: string;
  type: 'article' | 'script' | 'template';
  title: string;
  slug: string;
  snippet: string;
  tags: string[];
  updatedAt: Date;
  sectionSlug?: string | null;
  sectionTitle?: string | null;
}

export async function performSearch(input: SearchQueryInput): Promise<SearchResultItem[]> {
  const { q, type, section } = searchQuerySchema.parse(input);
  const filterQuery = type === 'all' ? '' : type;

  const results = await prisma.$queryRaw<SearchResultItem[]>`
    WITH query AS (
      SELECT plainto_tsquery('simple', ${q}) AS q
    )
    SELECT
      COALESCE(a.id, s.id, t.id) as id,
      sv."type" as type,
      COALESCE(a.title, s.title, t.title) as title,
      COALESCE(a.slug, s.slug, t.slug) as slug,
      CASE sv."type"
        WHEN 'article' THEN ts_headline('simple', a.content, query.q, 'StartSel=<mark>, StopSel=</mark>, MaxFragments=3, MinWords=5, MaxWords=15')
        WHEN 'script' THEN ts_headline('simple', array_to_string((SELECT array_agg(value::text) FROM jsonb_array_elements_text(s.steps::jsonb)), ' '), query.q, 'StartSel=<mark>, StopSel=</mark>, MaxFragments=3, MinWords=5, MaxWords=15')
        ELSE ts_headline('simple', t.body, query.q, 'StartSel=<mark>, StopSel=</mark>, MaxFragments=3, MinWords=5, MaxWords=15')
      END as snippet,
      COALESCE(a.tags, s.tags, t.tags) as tags,
      COALESCE(a."updatedAt", s."updatedAt", t."updatedAt") as "updatedAt",
      sec.slug as "sectionSlug",
      sec.title as "sectionTitle"
    FROM "SearchVector" sv
    CROSS JOIN query
    LEFT JOIN "Article" a ON a.id = sv."articleId"
    LEFT JOIN "Script" s ON s.id = sv."scriptId"
    LEFT JOIN "Template" t ON t.id = sv."templateId"
    LEFT JOIN "Section" sec ON a."sectionId" = sec.id
    WHERE sv.tsv @@ query.q
    AND (${filterQuery} = '' OR sv."type" = ${filterQuery})
    AND (${section ?? null} IS NULL OR sec.slug = ${section ?? null})
    ORDER BY ts_rank_cd(sv.tsv, query.q) DESC, "updatedAt" DESC
    LIMIT 40;
  `;


  await prisma.searchSuggestion.upsert({
    where: { phrase: q.toLowerCase() },
    update: { hits: { increment: 1 } },
    create: { phrase: q.toLowerCase(), hits: 1 }
  });

  return results;
}

export async function getSuggestions(term: string) {
  const parsed = term.trim().toLowerCase();
  const suggestions = await prisma.searchSuggestion.findMany({
    where: parsed ? { phrase: { contains: parsed } } : undefined,
    orderBy: { hits: 'desc' },
    take: 8
  });
  return suggestions.map((s) => ({ phrase: s.phrase, hits: s.hits }));
}

export function formatSearchSnippet(snippet: string) {
  return snippet
    .replace(
      /<mark>/g,
      '<mark class="rounded-md bg-light-accent/30 px-1 text-slate-900 dark:bg-dark-accent/40 dark:text-white">'
    )
    .replace(/<\/mark>/g, '</mark>');
}
