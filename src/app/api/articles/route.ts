import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ensureRole } from '@/lib/rbac';
import { Role, ContentStatus } from '@prisma/client';
import { z } from 'zod';
import { createAuditLog } from '@/lib/audit';

const createArticleSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3),
  content: z.string().min(1),
  sectionId: z.string().cuid().nullable().optional(),
  tags: z.array(z.string()).default([]),
  status: z.nativeEnum(ContentStatus).default(ContentStatus.DRAFT)
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get('query');
  const section = url.searchParams.get('section');

  const articles = await prisma.article.findMany({
    where: {
      status: ContentStatus.PUBLISHED,
      ...(section ? { section: { slug: section } } : {}),
      ...(query
        ? {
            OR: [
              { title: { contains: query, mode: 'insensitive' } },
              { tags: { has: query } }
            ]
          }
        : {})
    },
    include: { section: true },
    orderBy: { updatedAt: 'desc' }
  });

  return NextResponse.json({ articles });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !ensureRole(session.user.role, Role.EDITOR)) {
    return NextResponse.json({ error: 'Недостаточно прав' }, { status: 403 });
  }
  const body = await request.json();
  const parsed = createArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const article = await prisma.article.create({
    data: {
      ...parsed.data,
      authorId: session.user.id,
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
    action: 'CREATE_ARTICLE',
    entityType: 'Article',
    entityId: article.id,
    diff: { title: article.title, status: article.status }
  });

  return NextResponse.json({ article });
}
