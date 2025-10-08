'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { signIn } from 'next-auth/react';
import { useState } from 'react';
import Link from 'next/link';
import { useToast } from '@/components/ui/use-toast';

const loginSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Минимум 6 символов')
});

export default function LoginPage() {
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    setLoading(true);
    const result = await signIn('credentials', {
      redirect: false,
      email: values.email,
      password: values.password
    });
    setLoading(false);
    if (result?.error) {
      toast({
        title: 'Ошибка входа',
        description: result.error
      });
      return;
    }
    window.location.href = '/';
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Вход</h1>
        <p className="text-sm text-slate-500 dark:text-slate-300">Введите корпоративный email и пароль.</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600">Email</label>
          <Input type="email" placeholder="operator@kb.local" {...form.register('email')} />
          {form.formState.errors.email ? (
            <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600">Пароль</label>
          <Input type="password" placeholder="••••••••" {...form.register('password')} />
          {form.formState.errors.password ? (
            <p className="text-sm text-red-500">{form.formState.errors.password.message}</p>
          ) : null}
        </div>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Входим…' : 'Войти'}
      </Button>
      <p className="text-center text-sm text-slate-500 dark:text-slate-300">
        Нет аккаунта?{' '}
        <Link href="/register" className="font-semibold text-light-accent hover:text-light-accentMuted dark:text-dark-accent">
          Зарегистрируйтесь
        </Link>
      </p>
    </form>
  );
}
