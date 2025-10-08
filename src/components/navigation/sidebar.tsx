'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Section } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { MenuIcon, ChevronLeft } from 'lucide-react';

interface SidebarProps {
  sections: Section[];
}

export function Sidebar({ sections }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(true);

  return (
    <aside
      className={cn(
        'sidebar-expanded sticky top-0 hidden h-screen w-80 shrink-0 flex-col border-r border-slate-200 bg-light-background/80 p-6 text-slate-700 shadow-soft transition-all dark:border-slate-800 dark:bg-dark-background/80 lg:flex',
        !isOpen && 'w-24'
      )}
    >
      <div className="mb-6 flex items-center justify-between">
        <motion.span layout className="text-xl font-semibold">
          {isOpen ? 'Aurora KB' : 'AKB'}
        </motion.span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen((prev) => !prev)}
          className="rounded-full"
        >
          {isOpen ? <ChevronLeft className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
        </Button>
      </div>
      <ScrollArea className="flex-1 pr-2">
        <nav className="flex flex-col gap-1">
          {sections.map((section) => {
            const href = `/s/${section.slug}`;
            const isActive = pathname.startsWith(href);
            return (
              <Link key={section.id} href={href}>
                <motion.span
                  layout
                  className={cn(
                    'sidebar-item flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition hover:bg-light-card/80 hover:text-slate-900 dark:hover:bg-slate-800',
                    isActive &&
                      'bg-light-card/90 text-slate-900 shadow-inner dark:bg-slate-800 dark:text-white',
                    !isOpen && 'justify-center'
                  )}
                >
                  <span className="text-base">#</span>
                  {isOpen ? section.title : null}
                </motion.span>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>
      <div className="mt-6 hidden flex-col gap-2 text-xs font-medium uppercase tracking-wide text-slate-500 lg:flex">
        <span>Быстрые ссылки</span>
        <div className="flex flex-col gap-2">
          <Link href="/search?q=возврат" className="rounded-xl bg-light-card/80 px-3 py-2 text-slate-700 hover:bg-light-card dark:bg-slate-800 dark:text-slate-200">
            Возвраты
          </Link>
          <Link href="/search?q=оплата" className="rounded-xl bg-light-card/80 px-3 py-2 text-slate-700 hover:bg-light-card dark:bg-slate-800 dark:text-slate-200">
            Оплаты
          </Link>
        </div>
      </div>
    </aside>
  );
}
