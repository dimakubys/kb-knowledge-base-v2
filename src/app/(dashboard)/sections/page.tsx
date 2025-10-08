import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const metadata = {
  title: 'Разделы — Aurora Knowledge Base'
};

export default async function SectionsPage() {
  const sections = await prisma.section.findMany({
    include: {
      _count: { select: { articles: true } }
    },
    orderBy: { order: 'asc' }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Разделы</h1>
        <p className="text-slate-500 dark:text-slate-300">Собраны все направления базы знаний. Выберите раздел, чтобы перейти к статьям.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => (
          <Link key={section.id} href={`/s/${section.slug}`}>
            <Card className="h-full transition hover:shadow-glow">
              <CardHeader>
                <CardTitle>{section.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-300">Позиция: {section.order}</span>
                <Badge className="bg-light-accent/20 text-light-accent dark:bg-dark-accent/20 dark:text-dark-accent">
                  {section._count.articles} статей
                </Badge>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
