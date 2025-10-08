import { cn } from '@/lib/utils';
import { HTMLAttributes } from 'react';

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-light-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-light-accent dark:bg-dark-accent/10 dark:text-dark-accent',
        className
      )}
      {...props}
    />
  );
}
