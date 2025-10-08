import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

export const metadata = {
  title: 'Скрипты — Aurora Knowledge Base'
};

export default async function ScriptsPage() {
  const scripts = await prisma.script.findMany({ where: { status: 'PUBLISHED' }, orderBy: { updatedAt: 'desc' } });
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Скрипты</h1>
        <p className="text-slate-500 dark:text-slate-300">Подготовленные сценарии общения с клиентом для разных ситуаций.</p>
      </div>
      <div className="grid gap-4">
        {scripts.map((script) => (
          <Link key={script.id} href={`/script/${script.slug}`} className="rounded-2xl bg-white/80 p-6 shadow-soft transition hover:shadow-glow dark:bg-dark-card/80">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{script.title}</h2>
                <div className="mt-2 flex gap-2">
                  {script.tags.map((tag) => (
                    <Badge key={tag}>#{tag}</Badge>
                  ))}
                </div>
              </div>
              <span className="text-xs uppercase text-slate-400">{formatDate(script.updatedAt)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
