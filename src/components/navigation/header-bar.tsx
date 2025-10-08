'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { ThemeToggle } from '@/components/theme-toggle';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Role } from '@prisma/client';

interface HeaderBarProps {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: Role;
  };
}

export function HeaderBar({ user }: HeaderBarProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-light-background/70 px-6 py-4 backdrop-blur dark:border-slate-800 dark:bg-dark-background/70">
      <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-300">
        <Link href="/" className="text-lg font-semibold text-slate-800 dark:text-white">
          Главная
        </Link>
        <span className="hidden items-center gap-2 md:flex">
          <span>•</span>
          <Link href="/search" className="hover:text-light-accent dark:hover:text-dark-accent">
            Поиск
          </Link>
          <span>•</span>
          <Link href="/admin" className="hover:text-light-accent dark:hover:text-dark-accent">
            Админка
          </Link>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="sm" className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-light-accent/20 text-sm font-bold uppercase text-light-accent dark:bg-dark-accent/20 dark:text-dark-accent">
                {user?.name?.charAt(0) ?? 'A'}
              </span>
              <span className="hidden flex-col text-left text-sm md:flex">
                <span className="font-semibold text-slate-700 dark:text-white">{user?.name}</span>
                <span className="text-xs text-slate-500 dark:text-slate-300">{user.role}</span>
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => router.push('/profile')}>Профиль</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push('/search?q=возврат')}>
              Быстрый поиск «возврат»
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleLogout}>Выйти</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
