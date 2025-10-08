import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

export async function generateStaticParams() {
  const templates = await prisma.template.findMany({ select: { slug: true } });
  return templates.map((template) => ({ slug: template.slug }));
}

export default async function TemplatePage({ params }: { params: { slug: string } }) {
  const template = await prisma.template.findUnique({ where: { slug: params.slug } });
  if (!template) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-white/80 p-8 shadow-soft dark:bg-dark-card/80">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">{template.title}</h1>
          <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-300">
            <span>Обновлено: {formatDate(template.updatedAt)}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {template.tags.map((tag) => (
              <Badge key={tag}>#{tag}</Badge>
            ))}
          </div>
        </div>
      </header>

      <section className="rounded-3xl bg-white/90 p-8 shadow-soft dark:bg-dark-card/80">
        <MarkdownRenderer content={template.body} />
      </section>
    </div>
  );
}
