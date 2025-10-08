import { prisma } from '@/lib/db';
import { SearchHero } from '@/components/dashboard/search-hero';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export const revalidate = 60;

export default async function DashboardPage() {
  const [recentArticles, popularScripts, templates] = await Promise.all([
    prisma.article.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      include: { section: true }
    }),
    prisma.script.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { updatedAt: 'desc' },
      take: 3
    }),
    prisma.template.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 3
    })
  ]);

  const favoriteCards = [
    {
      title: 'Все скрипты',
      description: 'Библиотека разговорных сценариев для сложных ситуаций.',
      href: '/script',
      accent: 'bg-gradient-to-r from-light-accent to-light-accentMuted'
    },
    {
      title: 'FAQ',
      description: 'Частые вопросы клиентов с четкими ответами.',
      href: '/sections',
      accent: 'bg-gradient-to-r from-light-accent to-light-accentMuted'
    },
    {
      title: 'Возвраты',
      description: 'Все инструкции и шаблоны для обработки возвратов.',
      href: '/s/vozvraty',
      accent: 'bg-gradient-to-r from-emerald-400 to-emerald-600 dark:from-dark-accent dark:to-dark-accentMuted'
    },
    {
      title: 'Оплаты',
      description: 'Скрипты и памятки по оплатам и счётам.',
      href: '/s/oplata',
      accent: 'bg-gradient-to-r from-sky-400 to-sky-600'
    },
    {
      title: 'Доставка',
      description: 'Как отслеживать и решать проблемы с доставкой.',
      href: '/s/dostavka',
      accent: 'bg-gradient-to-r from-teal-400 to-cyan-500'
    }
  ];

  return (
    <div className="space-y-10">
      <SearchHero />

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {favoriteCards.map((card) => (
          <motion.div key={card.title} whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
            <Link href={card.href}>
              <Card className="h-full overflow-hidden bg-white/60 transition hover:shadow-glow dark:bg-dark-card/80">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-2xl font-bold">
                    {card.title}
                  </CardTitle>
                  <CardDescription>{card.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className={`h-2 rounded-full ${card.accent}`}></div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Недавние обновления</CardTitle>
            <CardDescription>Следите за последними изменениями контента.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-slate-200 dark:divide-slate-800">
            {recentArticles.map((article) => (
              <Link key={article.id} href={`/a/${article.slug}`} className="flex items-start justify-between gap-4 py-4">
                <div>
                  <h4 className="text-lg font-semibold text-slate-800 dark:text-white">{article.title}</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-300">Раздел: {article.section?.title ?? 'Без раздела'}</p>
                </div>
                <span className="text-xs font-medium uppercase text-slate-400">{formatDate(article.updatedAt)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Избранные скрипты и шаблоны</CardTitle>
            <CardDescription>Сценарии и письма, которые чаще всего используют операторы.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {popularScripts.map((script) => (
              <Link key={script.id} href={`/script/${script.slug}`} className="flex items-center justify-between rounded-2xl bg-light-card/80 p-4 shadow-sm transition hover:shadow-glow dark:bg-slate-800">
                <div>
                  <h4 className="text-base font-semibold text-slate-800 dark:text-white">{script.title}</h4>
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-300">Скрипт</p>
                </div>
                <Badge className="bg-light-accent/20 text-light-accent dark:bg-dark-accent/20 dark:text-dark-accent">
                  {script.tags[0] ?? 'оператор'}
                </Badge>
              </Link>
            ))}
            {templates.map((template) => (
              <Link key={template.id} href={`/template/${template.slug}`} className="flex items-center justify-between rounded-2xl bg-light-card/80 p-4 shadow-sm transition hover:shadow-glow dark:bg-slate-800">
                <div>
                  <h4 className="text-base font-semibold text-slate-800 dark:text-white">{template.title}</h4>
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-300">Шаблон</p>
                </div>
                <Badge className="bg-light-accent/20 text-light-accent dark:bg-dark-accent/20 dark:text-dark-accent">
                  {template.tags[0] ?? 'шаблон'}
                </Badge>
              </Link>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
