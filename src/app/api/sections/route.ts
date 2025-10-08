import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ensureRole } from '@/lib/rbac';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { createAuditLog } from '@/lib/audit';

const sectionSchema = z.object({
  id: z.string().cuid().optional(),
  title: z.string().min(2),
  slug: z.string().min(2),
  parentId: z.string().cuid().nullable().optional(),
  order: z.number().int().min(0).optional()
});

export async function GET() {
  const sections = await prisma.section.findMany({
    orderBy: { order: 'asc' }
  });
  return NextResponse.json({ sections });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.EDITOR)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }
  const body = await request.json();
  const parsed = sectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const section = await prisma.section.create({ data: parsed.data });

  await createAuditLog({
    userId: session.user.id,
    action: 'CREATE_SECTION',
    entityType: 'Section',
    entityId: section.id,
    diff: parsed.data
  });

  return NextResponse.json({ section });
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.EDITOR)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }
  const body = await request.json();
  const parsed = sectionSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });
  }
  const { id, ...data } = parsed.data;
  const section = await prisma.section.update({ where: { id }, data });

  await createAuditLog({
    userId: session.user.id,
    action: 'UPDATE_SECTION',
    entityType: 'Section',
    entityId: section.id,
    diff: data
  });

  return NextResponse.json({ section });
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.EDITOR)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'ID обязателен' }, { status: 400 });
  }
  const deleted = await prisma.section.delete({ where: { id } });

  await createAuditLog({
    userId: session.user.id,
    action: 'DELETE_SECTION',
    entityType: 'Section',
    entityId: deleted.id,
    diff: { slug: deleted.slug }
  });

  return NextResponse.json({ success: true });
}
