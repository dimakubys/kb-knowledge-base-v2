import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

export async function generateStaticParams() {
  const scripts = await prisma.script.findMany({ select: { slug: true } });
  return scripts.map((script) => ({ slug: script.slug }));
}

export default async function ScriptPage({ params }: { params: { slug: string } }) {
  const script = await prisma.script.findUnique({
    where: { slug: params.slug },
    include: {
      versions: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { editor: true }
      }
    }
  });
  if (!script || script.status !== 'PUBLISHED') {
    notFound();
  }

  const steps = Array.isArray(script.steps) ? (script.steps as string[]) : [];

  return (
    <div className="space-y-8">
      <header className="rounded-3xl bg-white/80 p-8 shadow-soft dark:bg-dark-card/80">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">{script.title}</h1>
          <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-300">
            <span>Обновлено: {formatDate(script.updatedAt)}</span>
            {script.publishedAt ? (
              <>
                <span>•</span>
                <span>Публикация: {formatDate(script.publishedAt)}</span>
              </>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {script.tags.map((tag) => (
              <Badge key={tag}>#{tag}</Badge>
            ))}
          </div>
        </div>
      </header>

      <section className="rounded-3xl bg-white/90 p-8 shadow-soft dark:bg-dark-card/80">
        <ol className="space-y-4">
          {steps.map((step, index) => (
            <li key={index} className="rounded-2xl bg-light-card/70 p-4 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
              <span className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-light-accent/30 text-sm font-bold text-light-accent dark:bg-dark-accent/30 dark:text-dark-accent">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
