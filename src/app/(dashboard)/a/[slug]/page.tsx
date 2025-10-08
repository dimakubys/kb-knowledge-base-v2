import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';

export const revalidate = 120;

export async function generateStaticParams() {
  const articles = await prisma.article.findMany({ select: { slug: true } });
  return articles.map((article) => ({ slug: article.slug }));
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await prisma.article.findUnique({
    where: { slug: params.slug },
    include: {
      section: true,
      versions: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { editor: true }
      }
    }
  });

  if (!article || article.status !== 'PUBLISHED') {
    notFound();
  }

  return (
    <article className="space-y-8">
      <header className="rounded-3xl bg-white/80 p-8 shadow-soft dark:bg-dark-card/80">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-300">
            <Link href={`/s/${article.section?.slug ?? ''}`} className="font-semibold text-light-accent dark:text-dark-accent">
              {article.section?.title ?? 'Без раздела'}
            </Link>
            <span>•</span>
            <span>Обновлено: {formatDate(article.updatedAt)}</span>
            {article.publishedAt ? (
              <>
                <span>•</span>
                <span>Публикация: {formatDate(article.publishedAt)}</span>
              </>
            ) : null}
          </div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">{article.title}</h1>
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <Badge key={tag}>#{tag}</Badge>
            ))}
          </div>
        </div>
      </header>

      <div className="rounded-3xl bg-white/90 p-8 shadow-soft dark:bg-dark-card/80">
        <MarkdownRenderer content={article.content} />
      </div>

      <section className="rounded-3xl bg-white/60 p-6 shadow-sm dark:bg-dark-card/60">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">История изменений</h2>
        <ul className="mt-4 space-y-3 text-sm text-slate-500 dark:text-slate-300">
          {article.versions.map((version) => (
            <li key={version.id} className="flex flex-wrap items-center gap-2">
              <span>{formatDate(version.createdAt)}</span>
              <span>—</span>
              <span>{version.editor.name}</span>
              <span className="text-xs uppercase text-slate-400">Версия: {version.id.slice(0, 8)}</span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
