import { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getAuthSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { Sidebar } from '@/components/navigation/sidebar';
import { HeaderBar } from '@/components/navigation/header-bar';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getAuthSession();
  if (!session) {
    redirect('/login');
  }

  const sections = await prisma.section.findMany({
    orderBy: { order: 'asc' }
  });

  return (
    <div className="flex min-h-screen bg-light-background/60 dark:bg-dark-background">
      <Sidebar sections={sections} />
      <div className="flex min-h-screen w-full flex-col">
        <HeaderBar user={session.user} />
        <main className="flex-1 space-y-6 bg-transparent p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
