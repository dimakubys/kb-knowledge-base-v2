import * as React from 'react';
import { cn } from '@/lib/utils';

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        'w-full rounded-2xl border border-transparent bg-white/70 p-4 text-base text-slate-900 shadow-sm transition focus-visible:ring-2 focus-visible:ring-light-accent dark:bg-slate-900 dark:text-white dark:focus-visible:ring-dark-accent',
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';

export { Textarea };
