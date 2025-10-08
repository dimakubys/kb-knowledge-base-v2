'use client';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';

const registerSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z
    .string()
    .min(8, 'Пароль должен содержать минимум 8 символов')
    .regex(/[A-Z]/, 'Добавьте хотя бы одну заглавную букву')
    .regex(/[0-9]/, 'Добавьте цифру'),
  name: z.string().min(2, 'Введите имя')
});

export default function RegisterPage() {
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', name: '' }
  });
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    setLoading(true);
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    });
    setLoading(false);
    if (!response.ok) {
      const error = await response.json();
      toast({
        title: 'Ошибка регистрации',
        description: typeof error.error === 'string' ? error.error : 'Проверьте данные и попробуйте ещё раз'
      });
      return;
    }
    toast({
      title: 'Заявка отправлена',
      description: 'Администратор подтвердит доступ и вы получите уведомление.'
    });
    form.reset();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Регистрация</h1>
        <p className="text-sm text-slate-500 dark:text-slate-300">Создайте заявку на доступ к базе знаний.</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600">Имя</label>
          <Input placeholder="Иван" {...form.register('name')} />
          {form.formState.errors.name ? (
            <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600">Email</label>
          <Input type="email" placeholder="you@kb.local" {...form.register('email')} />
          {form.formState.errors.email ? (
            <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600">Пароль</label>
          <Input type="password" placeholder="Минимум 8 символов" {...form.register('password')} />
          {form.formState.errors.password ? (
            <p className="text-sm text-red-500">{form.formState.errors.password.message}</p>
          ) : null}
        </div>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Отправляем…' : 'Отправить заявку'}
      </Button>
      <p className="text-center text-sm text-slate-500 dark:text-slate-300">
        Уже есть аккаунт?{' '}
        <Link href="/login" className="font-semibold text-light-accent hover:text-light-accentMuted dark:text-dark-accent">
          Войти
        </Link>
      </p>
    </form>
  );
}
