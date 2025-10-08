import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

export const metadata = {
  title: 'Шаблоны — Aurora Knowledge Base'
};

export default async function TemplatesPage() {
  const templates = await prisma.template.findMany({ orderBy: { updatedAt: 'desc' } });
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Шаблоны писем</h1>
        <p className="text-slate-500 dark:text-slate-300">Готовые текстовые заготовки для общения с клиентами.</p>
      </div>
      <div className="grid gap-4">
        {templates.map((template) => (
          <Link key={template.id} href={`/template/${template.slug}`} className="rounded-2xl bg-white/80 p-6 shadow-soft transition hover:shadow-glow dark:bg-dark-card/80">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{template.title}</h2>
                <div className="mt-2 flex gap-2">
                  {template.tags.map((tag) => (
                    <Badge key={tag}>#{tag}</Badge>
                  ))}
                </div>
              </div>
              <span className="text-xs uppercase text-slate-400">{formatDate(template.updatedAt)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
