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
  content: z.string().min(1).optional(),
  tags: z.array(z.string()).optional(),
  sectionId: z.string().cuid().nullable().optional(),
  status: z.nativeEnum(ContentStatus).optional()
});

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } }
) {
  const article = await prisma.article.findUnique({
    where: { slug: params.slug },
    include: {
      section: true,
      versions: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { editor: true }
      }
    }
  });
  if (!article) {
    return NextResponse.json({ error: 'Статья не найдена' }, { status: 404 });
  }
  return NextResponse.json({ article });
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
  const article = await prisma.article.update({
    where: { slug: params.slug },
    data: {
      ...parsed.data,
      lastEditorId: session.user.id,
      ...(parsed.data.status === ContentStatus.PUBLISHED ? { publishedAt: new Date() } : {})
    }
  });

  await prisma.articleVersion.create({
    data: {
      articleId: article.id,
      content: article.content,
      tags: article.tags,
      editorId: session.user.id
    }
  });

  await createAuditLog({
    userId: session.user.id,
    action: 'UPDATE_ARTICLE',
    entityType: 'Article',
    entityId: article.id,
    diff: parsed.data
  });

  return NextResponse.json({ article });
}

export async function DELETE(_request: Request, { params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.ADMIN)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }
  const deleted = await prisma.article.delete({ where: { slug: params.slug } });

  await createAuditLog({
    userId: session.user.id,
    action: 'DELETE_ARTICLE',
    entityType: 'Article',
    entityId: deleted.id,
    diff: { slug: deleted.slug }
  });

  return NextResponse.json({ success: true });
}
