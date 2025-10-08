import { EditorWorkbench } from '@/components/editor/editor-workbench';
import { getAuthSession } from '@/lib/auth';
import { ensureRole } from '@/lib/rbac';
import { prisma } from '@/lib/db';
import { Role } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';

export default async function EditorPage({ params }: { params: { type: string; id: string } }) {
  const session = await getAuthSession();
  if (!session || !ensureRole(session.user.role, Role.EDITOR)) {
    redirect('/');
  }

  const sections = await prisma.section.findMany({ select: { id: true, title: true }, orderBy: { title: 'asc' } });
  const type = params.type as 'article' | 'script' | 'template';

  switch (type) {
    case 'article': {
      const article = await prisma.article.findUnique({ where: { id: params.id } });
      if (!article) notFound();
      return <EditorWorkbench type="article" id={params.id} initialData={article} sections={sections} />;
    }
    case 'script': {
      const script = await prisma.script.findUnique({ where: { id: params.id } });
      if (!script) notFound();
      return <EditorWorkbench type="script" id={params.id} initialData={script} sections={sections} />;
    }
    case 'template': {
      const template = await prisma.template.findUnique({ where: { id: params.id } });
      if (!template) notFound();
      return <EditorWorkbench type="template" id={params.id} initialData={template} sections={sections} />;
    }
    default:
      notFound();
  }
}
