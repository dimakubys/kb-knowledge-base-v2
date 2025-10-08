import './globals.css';
import type { Metadata } from 'next';
import { AppProviders } from '@/components/providers/app-providers';
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Manrope } from 'next/font/google';

const manrope = Manrope({ subsets: ['latin', 'cyrillic'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: 'Aurora Knowledge Base',
  description:
    'Современная база знаний для операторов колл-центра с умным поиском, админ-панелью и ролевой моделью.',
  metadataBase: new URL(process.env.NEXTAUTH_URL ?? 'http://localhost:3000')
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={cn('min-h-screen bg-light-background font-sans text-slate-900 dark:bg-dark-background', manrope.variable)}>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
