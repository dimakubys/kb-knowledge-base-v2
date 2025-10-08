import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ensureRole } from '@/lib/rbac';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { createAuditLog } from '@/lib/audit';

const templateSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3),
  body: z.string().min(1),
  tags: z.array(z.string()).default([])
});

export async function GET() {
  const templates = await prisma.template.findMany({ orderBy: { updatedAt: 'desc' } });
  return NextResponse.json({ templates });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.EDITOR)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }
  const body = await request.json();
  const parsed = templateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const template = await prisma.template.create({ data: parsed.data });

  await createAuditLog({
    userId: session.user.id,
    action: 'CREATE_TEMPLATE',
    entityType: 'Template',
    entityId: template.id,
    diff: { title: template.title }
  });
  return NextResponse.json({ template });
}
