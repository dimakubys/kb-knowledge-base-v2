import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ensureRole } from '@/lib/rbac';
import { Role } from '@prisma/client';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import { createAuditLog } from '@/lib/audit';

const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  role: z.nativeEnum(Role),
  password: z.string().min(8)
});

const updateUserSchema = z.object({
  id: z.string().cuid(),
  name: z.string().min(2).optional(),
  role: z.nativeEnum(Role).optional(),
  isActive: z.boolean().optional(),
  resetPassword: z.string().min(8).optional()
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.ADMIN)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' }
  });
  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.ADMIN)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return NextResponse.json({ error: 'Пользователь уже существует' }, { status: 409 });
  }

  const passwordHash = await import('bcrypt').then((m) => m.hash(parsed.data.password, 11));

  const user = await prisma.user.create({
    data: {
      email: parsed.data.email,
      name: parsed.data.name,
      role: parsed.data.role,
      passwordHash,
      isActive: parsed.data.role !== Role.PENDING
    }
  });

  await createAuditLog({
    userId: session.user.id,
    action: 'CREATE_USER',
    entityType: 'User',
    entityId: user.id,
    diff: { email: user.email, role: user.role }
  });

  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.ADMIN)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const data: any = {};
  if (parsed.data.name) data.name = parsed.data.name;
  if (parsed.data.role) data.role = parsed.data.role;
  if (parsed.data.isActive !== undefined) data.isActive = parsed.data.isActive;
  if (parsed.data.resetPassword) {
    data.passwordHash = await import('bcrypt').then((m) => m.hash(parsed.data.resetPassword!, 11));
  }

  const user = await prisma.user.update({ where: { id: parsed.data.id }, data });

  const diff: Record<string, unknown> = { ...data };
  if (diff.passwordHash) {
    diff.passwordReset = true;
    delete diff.passwordHash;
  }

  await createAuditLog({
    userId: session.user.id,
    action: 'UPDATE_USER',
    entityType: 'User',
    entityId: user.id,
    diff
  });

  return NextResponse.json({ user });
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.ADMIN)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'ID обязателен' }, { status: 400 });
  }

  const deleted = await prisma.user.delete({ where: { id } });

  await createAuditLog({
    userId: session.user.id,
    action: 'DELETE_USER',
    entityType: 'User',
    entityId: deleted.id,
    diff: { email: deleted.email }
  });

  return NextResponse.json({ success: true });
}
