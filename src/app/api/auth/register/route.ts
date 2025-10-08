import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { rateLimit } from '@/lib/rate-limit';

const registerSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(8, 'Пароль должен быть не короче 8 символов'),
  name: z.string().min(2, 'Имя должно содержать минимум 2 символа')
});

export async function POST(request: Request) {
  const limit = rateLimit(`auth-register:${request.headers.get('x-forwarded-for') ?? 'local'}`);
  if (!limit.success) {
    return NextResponse.json({ error: 'Слишком много попыток. Попробуйте позже.' }, { status: 429 });
  }

  const json = await request.json();
  const parsed = registerSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return NextResponse.json({ error: 'Пользователь с таким email уже зарегистрирован' }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 11);
  await prisma.user.create({
    data: {
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash,
      role: Role.PENDING,
      isActive: false
    }
  });

  return NextResponse.json({ message: 'Регистрация выполнена. Дождитесь подтверждения администратора.' });
}
