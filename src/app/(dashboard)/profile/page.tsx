import { getAuthSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function ProfilePage() {
  const session = await getAuthSession();
  if (!session) {
    redirect('/login');
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Профиль</h1>
      <p className="text-slate-500 dark:text-slate-300">Эта страница позволит управлять персональными настройками в следующем релизе.</p>
      <div className="rounded-3xl bg-white/80 p-6 shadow-soft dark:bg-dark-card/80">
        <p className="text-sm text-slate-600 dark:text-slate-200">{session.user?.name}</p>
        <p className="text-sm text-slate-500 dark:text-slate-300">{session.user?.email}</p>
        <p className="mt-2 text-xs uppercase text-slate-400">Роль: {session.user?.role}</p>
      </div>
    </div>
  );
}
