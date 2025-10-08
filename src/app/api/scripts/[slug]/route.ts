import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ensureRole } from '@/lib/rbac';
import { Role, ContentStatus } from '@prisma/client';
import { z } from 'zod';
import { createAuditLog } from '@/lib/audit';

const updateSchema = z.object({
  title: z.string().min(3).optional(),
  steps: z.array(z.string().min(1)).optional(),
  tags: z.array(z.string()).optional(),
  status: z.nativeEnum(ContentStatus).optional()
});

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } }
) {
  const script = await prisma.script.findUnique({
    where: { slug: params.slug },
    include: {
      versions: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { editor: true }
      }
    }
  });
  if (!script) {
    return NextResponse.json({ error: 'Скрипт не найден' }, { status: 404 });
  }
  return NextResponse.json({ script });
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
  const script = await prisma.script.update({
    where: { slug: params.slug },
    data: {
      ...parsed.data,
      lastEditorId: session.user.id,
      ...(parsed.data.status === ContentStatus.PUBLISHED ? { publishedAt: new Date() } : {})
    }
  });
  await prisma.scriptVersion.create({
    data: {
      scriptId: script.id,
      steps: script.steps,
      editorId: session.user.id
    }
  });

  await createAuditLog({
    userId: session.user.id,
    action: 'UPDATE_SCRIPT',
    entityType: 'Script',
    entityId: script.id,
    diff: parsed.data
  });
  return NextResponse.json({ script });
}

export async function DELETE(_request: Request, { params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.ADMIN)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }
  const deleted = await prisma.script.delete({ where: { slug: params.slug } });

  await createAuditLog({
    userId: session.user.id,
    action: 'DELETE_SCRIPT',
    entityType: 'Script',
    entityId: deleted.id,
    diff: { slug: deleted.slug }
  });
  return NextResponse.json({ success: true });
}
