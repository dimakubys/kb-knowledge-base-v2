import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

export async function generateStaticParams() {
  const sections = await prisma.section.findMany({ select: { slug: true } });
  return sections.map((section) => ({ slug: section.slug }));
}

export default async function SectionPage({ params }: { params: { slug: string } }) {
  const section = await prisma.section.findUnique({
    where: { slug: params.slug },
    include: {
      articles: {
        where: { status: 'PUBLISHED' },
        orderBy: { updatedAt: 'desc' }
      }
    }
  });
  if (!section) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{section.title}</h1>
        <p className="text-slate-500 dark:text-slate-300">
          Опубликовано статей: {section.articles.length}. Используйте быстрые ссылки ниже, чтобы перейти к нужной теме.
        </p>
      </div>
      <div className="grid gap-4">
        {section.articles.map((article) => (
          <Link
            key={article.id}
            href={`/a/${article.slug}`}
            className="rounded-2xl bg-white/80 p-6 shadow-soft transition hover:shadow-glow dark:bg-dark-card/80"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{article.title}</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {article.tags.map((tag) => (
                    <Badge key={tag}>#{tag}</Badge>
                  ))}
                </div>
              </div>
              <span className="text-xs uppercase text-slate-400">{formatDate(article.updatedAt)}</span>
            </div>
          </Link>
        ))}
        {section.articles.length === 0 ? (
          <div className="rounded-2xl bg-white/70 p-10 text-center text-slate-500 dark:bg-dark-card/70 dark:text-slate-300">
            В этом разделе пока нет опубликованных статей.
          </div>
        ) : null}
      </div>
    </div>
  );
}
