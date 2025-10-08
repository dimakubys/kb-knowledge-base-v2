import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ensureRole } from '@/lib/rbac';
import { Role, ContentStatus } from '@prisma/client';
import { z } from 'zod';
import { createAuditLog } from '@/lib/audit';

const scriptSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3),
  steps: z.array(z.string().min(1)),
  tags: z.array(z.string()).default([]),
  status: z.nativeEnum(ContentStatus).default(ContentStatus.DRAFT)
});

export async function GET() {
  const scripts = await prisma.script.findMany({
    where: { status: ContentStatus.PUBLISHED },
    orderBy: { updatedAt: 'desc' }
  });
  return NextResponse.json({ scripts });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.EDITOR)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }
  const body = await request.json();
  const parsed = scriptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const script = await prisma.script.create({
    data: {
      ...parsed.data,
      authorId: session.user.id,
      lastEditorId: session.user.id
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
    action: 'CREATE_SCRIPT',
    entityType: 'Script',
    entityId: script.id,
    diff: { title: script.title, status: script.status }
  });
  return NextResponse.json({ script });
}
