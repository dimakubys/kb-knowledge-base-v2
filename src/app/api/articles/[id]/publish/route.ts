import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ensureRole } from '@/lib/rbac';
import { Role, ContentStatus } from '@prisma/client';
import { createAuditLog } from '@/lib/audit';

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.EDITOR)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }

  const article = await prisma.article.update({
    where: { id: params.id },
    data: {
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date(),
      lastEditorId: session.user.id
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
    action: 'PUBLISH_ARTICLE',
    entityType: 'Article',
    entityId: article.id,
    diff: { status: article.status }
  });

  return NextResponse.json({ article });
}
