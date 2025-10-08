import { SearchHero } from '@/components/dashboard/search-hero';
import { performSearch, searchQuerySchema, formatSearchSnippet } from '@/lib/search';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const metadata = {
  title: 'Поиск — Aurora Knowledge Base'
};

type Props = {
  searchParams: Record<string, string | string[] | undefined>;
};

export default async function SearchPage({ searchParams }: Props) {
  const query = typeof searchParams.q === 'string' ? searchParams.q : '';
  const type = typeof searchParams.type === 'string' ? searchParams.type : 'all';
  const section = typeof searchParams.section === 'string' ? searchParams.section : undefined;

  if (!query) {
    return (
      <div className="space-y-10">
        <SearchHero />
      </div>
    );
  }

  const parsed = searchQuerySchema.safeParse({ q: query, type, section });
  if (!parsed.success) {
    notFound();
  }

  const results = await performSearch(parsed.data);

  return (
    <div className="space-y-8">
      <SearchHero defaultQuery={query} />
      <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-300">
        <span>Найдено результатов: {results.length}</span>
      </div>
      <div className="grid gap-4">
        {results.map((result) => (
          <Link
            key={`${result.type}-${result.id}`}
            href={`/${result.type === 'article' ? 'a' : result.type === 'script' ? 'script' : 'template'}/${result.slug}`}
            className="rounded-2xl border border-transparent bg-white/80 p-6 shadow-soft transition hover:border-light-accent hover:shadow-glow dark:bg-dark-card/80"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <Badge className="uppercase text-xs">{result.type}</Badge>
                {result.sectionTitle ? (
                  <span className="text-xs text-slate-500 dark:text-slate-300">{result.sectionTitle}</span>
                ) : null}
                <span className="text-xs text-slate-400">{result.updatedAt.toLocaleDateString('ru-RU')}</span>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{result.title}</h3>
              <p
                className="line-clamp-3 text-sm text-slate-600 dark:text-slate-300"
                dangerouslySetInnerHTML={{ __html: formatSearchSnippet(result.snippet) }}
              />
              <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                {result.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-light-card/80 px-3 py-1">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
        {results.length === 0 ? (
          <div className="rounded-2xl bg-white/60 p-10 text-center text-slate-500 dark:bg-dark-card/70 dark:text-slate-300">
            Ничего не найдено. Попробуйте уточнить запрос или выбрать другую категорию.
          </div>
        ) : null}
      </div>
    </div>
  );
}
