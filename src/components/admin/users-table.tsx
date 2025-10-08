'use client';

import { Role, User } from '@prisma/client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';

interface UsersTableProps {
  initialUsers: (User & { passwordHash?: string })[];
}

export function UsersTable({ initialUsers }: UsersTableProps) {
  const [users, setUsers] = useState(initialUsers);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { toast } = useToast();

  const updateUser = async (id: string, payload: Partial<User> & { resetPassword?: string }) => {
    setLoadingId(id);
    const response = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...payload })
    });
    setLoadingId(null);
    if (!response.ok) {
      toast({ title: 'Ошибка обновления', description: 'Не удалось обновить пользователя' });
      return;
    }
    const { user } = await response.json();
    setUsers((prev) => prev.map((item) => (item.id === user.id ? { ...item, ...user } : item)));
    toast({ title: 'Изменения сохранены' });
  };

  const deleteUser = async (id: string) => {
    setLoadingId(id);
    const response = await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' });
    setLoadingId(null);
    if (!response.ok) {
      toast({ title: 'Ошибка удаления', description: 'Не удалось удалить пользователя' });
      return;
    }
    setUsers((prev) => prev.filter((user) => user.id !== id));
    toast({ title: 'Пользователь удалён' });
  };

  return (
    <div className="space-y-4">
      {users.map((user) => (
        <div
          key={user.id}
          className="flex flex-col gap-4 rounded-2xl bg-white/80 p-4 shadow-sm transition hover:shadow-soft dark:bg-dark-card/80"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-slate-800 dark:text-white">{user.name}</p>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="uppercase">{user.role}</Badge>
              <Badge className={user.isActive ? 'bg-emerald-500/20 text-emerald-600' : 'bg-amber-500/20 text-amber-600'}>
                {user.isActive ? 'Активен' : 'Отключён'}
              </Badge>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase text-slate-500">Роль</label>
              <select
                className="rounded-2xl border border-slate-200 bg-white/80 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                value={user.role}
                onChange={(event) => updateUser(user.id, { role: event.target.value as Role })}
              >
                {Object.values(Role).map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase text-slate-500">Статус</label>
              <Button
                variant="secondary"
                onClick={() => updateUser(user.id, { isActive: !user.isActive })}
                disabled={loadingId === user.id}
              >
                {user.isActive ? 'Деактивировать' : 'Активировать'}
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase text-slate-500">Сброс пароля</label>
              <Button
                variant="outline"
                onClick={() => updateUser(user.id, { resetPassword: 'Temp' + Math.floor(Math.random() * 10000) })}
                disabled={loadingId === user.id}
              >
                Сгенерировать временный
              </Button>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => deleteUser(user.id)} disabled={loadingId === user.id}>
              Удалить
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
