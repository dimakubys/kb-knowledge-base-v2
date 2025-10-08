'use client';

import * as SeparatorPrimitive from '@radix-ui/react-separator';
import { cn } from '@/lib/utils';

const Separator = ({ className, orientation = 'horizontal', ...props }: SeparatorPrimitive.SeparatorProps) => (
  <SeparatorPrimitive.Root
    orientation={orientation}
    decorative
    className={cn(
      'bg-slate-200 dark:bg-slate-800',
      orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
      className
    )}
    {...props}
  />
);

export { Separator };
