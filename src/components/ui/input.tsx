import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type = 'text', ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        'flex h-12 w-full rounded-2xl border border-transparent bg-white/70 px-4 text-base text-slate-900 shadow-sm transition focus-visible:ring-2 focus-visible:ring-light-accent dark:bg-slate-900 dark:text-white dark:focus-visible:ring-dark-accent',
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export { Input };
