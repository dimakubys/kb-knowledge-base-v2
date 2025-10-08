import { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-light-background via-white to-light-card dark:from-slate-950 dark:via-slate-900 dark:to-slate-800">
      <div className="w-full max-w-md rounded-3xl bg-white/80 p-10 shadow-soft backdrop-blur dark:bg-dark-card/90">
        {children}
      </div>
    </div>
  );
}
