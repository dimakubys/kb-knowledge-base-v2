import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ensureRole } from '@/lib/rbac';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { createAuditLog } from '@/lib/audit';

const updateSchema = z.object({
  title: z.string().min(3).optional(),
  body: z.string().min(1).optional(),
  tags: z.array(z.string()).optional()
});

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } }
) {
  const template = await prisma.template.findUnique({ where: { slug: params.slug } });
  if (!template) {
    return NextResponse.json({ error: 'Шаблон не найден' }, { status: 404 });
  }
  return NextResponse.json({ template });
}

export async function PATCH(request: Request, { params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.EDITOR)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const template = await prisma.template.update({ where: { slug: params.slug }, data: parsed.data });

  await createAuditLog({
    userId: session.user.id,
    action: 'UPDATE_TEMPLATE',
    entityType: 'Template',
    entityId: template.id,
    diff: parsed.data
  });
  return NextResponse.json({ template });
}

export async function DELETE(_request: Request, { params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.ADMIN)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }
  const deleted = await prisma.template.delete({ where: { slug: params.slug } });

  await createAuditLog({
    userId: session.user.id,
    action: 'DELETE_TEMPLATE',
    entityType: 'Template',
    entityId: deleted.id,
    diff: { slug: deleted.slug }
  });
  return NextResponse.json({ success: true });
}
