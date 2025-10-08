'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useToast, ToastRoot, ToastTitle, ToastDescription, ToastViewport } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';

function ToastList() {
  const { toasts, dismiss } = useToast();

  return (
    <AnimatePresence>
      {toasts.map((toast) => (
        <ToastRoot key={toast.id} duration={toast.duration ?? 4000} forceMount>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="pointer-events-auto mb-2 w-full max-w-sm rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-soft dark:border-slate-800 dark:bg-dark-card"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                {toast.title ? <ToastTitle className="text-base font-semibold text-slate-900 dark:text-white">{toast.title}</ToastTitle> : null}
                {toast.description ? (
                  <ToastDescription className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {toast.description}
                  </ToastDescription>
                ) : null}
              </div>
              <Button variant="ghost" size="sm" onClick={() => dismiss(toast.id)}>
                Закрыть
              </Button>
            </div>
          </motion.div>
        </ToastRoot>
      ))}
    </AnimatePresence>
  );
}

export function Toaster() {
  return (
    <>
      <ToastViewport className="fixed top-4 right-4 z-[1000] flex max-h-screen w-full max-w-sm flex-col" />
      <ToastList />
    </>
  );
}
