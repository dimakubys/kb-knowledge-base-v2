'use client';

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { cn } from '@/lib/utils';

const DropdownMenu = DropdownMenuPrimitive.Root;
const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
const DropdownMenuContent = ({ className, ...props }: DropdownMenuPrimitive.DropdownMenuContentProps) => (
  <DropdownMenuPrimitive.Content
    align="end"
    className={cn(
      'z-50 min-w-[180px] rounded-2xl border border-slate-100 bg-white/90 p-2 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-dark-card/90',
      className
    )}
    {...props}
  />
);
const DropdownMenuItem = ({ className, ...props }: DropdownMenuPrimitive.DropdownMenuItemProps) => (
  <DropdownMenuPrimitive.Item
    className={cn(
      'flex cursor-pointer select-none items-center rounded-xl px-3 py-2 text-sm font-medium text-slate-600 outline-none transition hover:bg-light-card/80 hover:text-slate-900 focus:bg-light-card/80 focus:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white',
      className
    )}
    {...props}
  />
);

const DropdownMenuSeparator = DropdownMenuPrimitive.Separator;

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator };
