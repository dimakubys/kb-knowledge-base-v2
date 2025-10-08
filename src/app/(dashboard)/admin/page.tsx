import { getAuthSession } from '@/lib/auth';
import { ensureRole } from '@/lib/rbac';
import { Role } from '@prisma/client';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { UsersTable } from '@/components/admin/users-table';
import { ContentOverview } from '@/components/admin/content-overview';
import { AuditTimeline } from '@/components/admin/audit-timeline';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export const metadata = {
  title: 'Админ-панель — Aurora Knowledge Base'
};

export default async function AdminPage() {
  const session = await getAuthSession();
  if (!session || !ensureRole(session.user.role, Role.ADMIN)) {
    redirect('/');
  }

  const [users, stats, logs, suggestions] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: 'desc' } }),
    (async () => {
      const [articleCount, scriptCount, templateCount, draftCount] = await Promise.all([
        prisma.article.count({ where: { status: 'PUBLISHED' } }),
        prisma.script.count({ where: { status: 'PUBLISHED' } }),
        prisma.template.count(),
        prisma.article.count({ where: { status: { not: 'PUBLISHED' } } })
      ]);
      return { articleCount, scriptCount, templateCount, draftCount };
    })(),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 20, include: { user: true } }),
    prisma.searchSuggestion.findMany({ orderBy: { hits: 'desc' }, take: 10 })
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Администрирование</h1>
        <p className="text-slate-500 dark:text-slate-300">Управляйте пользователями, контентом и настройками базы знаний.</p>
      </div>
      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users">Пользователи</TabsTrigger>
          <TabsTrigger value="content">Контент</TabsTrigger>
          <TabsTrigger value="audit">Аудит</TabsTrigger>
          <TabsTrigger value="settings">Настройки</TabsTrigger>
        </TabsList>
        <TabsContent value="users" className="space-y-6">
          <UsersTable initialUsers={users} />
        </TabsContent>
        <TabsContent value="content" className="space-y-6">
          <ContentOverview
            articles={stats.articleCount}
            scripts={stats.scriptCount}
            templates={stats.templateCount}
            drafts={stats.draftCount}
          />
          <Card className="bg-white/80 dark:bg-dark-card/80">
            <CardHeader>
              <CardTitle>Популярные запросы</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {suggestions.map((suggestion) => (
                <Link key={suggestion.id} href={`/search?q=${suggestion.phrase}`} className="rounded-full bg-light-card px-4 py-2 text-sm text-slate-600 transition hover:bg-light-card/70 dark:bg-slate-800 dark:text-slate-200">
                  #{suggestion.phrase}
                  <span className="ml-2 text-xs text-slate-400">{suggestion.hits}</span>
                </Link>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="audit">
          <AuditTimeline logs={logs} />
        </TabsContent>
        <TabsContent value="settings">
          <Card className="bg-white/80 dark:bg-dark-card/80">
            <CardHeader>
              <CardTitle>Настройки базы</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
              <p>Измените название, логотип и избранные разделы в файле окружения или добавьте интеграцию с хранилищем файлов.</p>
              <p>
                Текущие переменные:<br />
                NEXT_PUBLIC_APP_NAME = {process.env.NEXT_PUBLIC_APP_NAME ?? 'Aurora Knowledge Base'}
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
