import { PrismaClient, Role, ContentStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@kb.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin123!';
  const passwordHash = await bcrypt.hash(adminPassword, 11);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash, role: Role.ADMIN, isActive: true },
    create: {
      email: adminEmail,
      name: 'Главный администратор',
      passwordHash,
      role: Role.ADMIN,
      isActive: true
    }
  });

  const editor1 = await prisma.user.upsert({
    where: { email: 'editor1@kb.local' },
    update: {},
    create: {
      email: 'editor1@kb.local',
      name: 'Редактор Мария',
      passwordHash: await bcrypt.hash('Editor123!', 11),
      role: Role.EDITOR,
      isActive: true
    }
  });

  const editor2 = await prisma.user.upsert({
    where: { email: 'editor2@kb.local' },
    update: {},
    create: {
      email: 'editor2@kb.local',
      name: 'Редактор Иван',
      passwordHash: await bcrypt.hash('Editor123!', 11),
      role: Role.EDITOR,
      isActive: true
    }
  });

  const operator = await prisma.user.upsert({
    where: { email: 'operator1@kb.local' },
    update: {},
    create: {
      email: 'operator1@kb.local',
      name: 'Оператор Анна',
      passwordHash: await bcrypt.hash('Operator123!', 11),
      role: Role.OPERATOR,
      isActive: true
    }
  });

  const pending = await prisma.user.upsert({
    where: { email: 'newhire@kb.local' },
    update: {},
    create: {
      email: 'newhire@kb.local',
      name: 'Новый сотрудник',
      passwordHash: await bcrypt.hash('Pending123!', 11),
      role: Role.PENDING,
      isActive: false
    }
  });

  const returnsSection = await prisma.section.upsert({
    where: { slug: 'vozvraty' },
    update: {},
    create: {
      slug: 'vozvraty',
      title: 'Возвраты',
      order: 1
    }
  });

  const paymentsSection = await prisma.section.upsert({
    where: { slug: 'oplata' },
    update: {},
    create: {
      slug: 'oplata',
      title: 'Оплаты',
      order: 2
    }
  });

  const deliverySection = await prisma.section.upsert({
    where: { slug: 'dostavka' },
    update: {},
    create: {
      slug: 'dostavka',
      title: 'Доставка',
      order: 3
    }
  });

  const article1 = await prisma.article.upsert({
    where: { slug: 'kak-oformit-vozvrat' },
    update: {},
    create: {
      slug: 'kak-oformit-vozvrat',
      title: 'Как оформить возврат',
      content:
        '# Как оформить возврат\n\n1. Уточните у клиента номер заказа и дату покупки.\n2. Проверьте, попадает ли товар под условия возврата.\n3. Создайте заявку в CRM и отправьте чек-лист клиенту.\n\n> Советы: используйте дружелюбный тон, предложите замену, если возможно.',
      status: ContentStatus.PUBLISHED,
      tags: ['возврат', 'инструкция', 'качество'],
      authorId: editor1.id,
      lastEditorId: editor1.id,
      sectionId: returnsSection.id,
      publishedAt: new Date()
    }
  });

  const article2 = await prisma.article.upsert({
    where: { slug: 'sroki-i-usloviya-vozvrata' },
    update: {},
    create: {
      slug: 'sroki-i-usloviya-vozvrata',
      title: 'Сроки и условия возврата',
      content:
        '## Сроки\n- 14 дней для товаров надлежащего качества.\n- 30 дней при браке.\n\n## Необходимые документы\n- Кассовый чек или выписка.\n- Паспорт клиента.\n\n## Исключения\nСписок товаров, которые не подлежат возврату.',
      status: ContentStatus.PUBLISHED,
      tags: ['возврат', 'политика'],
      authorId: editor2.id,
      lastEditorId: editor2.id,
      sectionId: returnsSection.id,
      publishedAt: new Date()
    }
  });

  const script = await prisma.script.upsert({
    where: { slug: 'vozvrat-tovara-poshagovo' },
    update: {},
    create: {
      slug: 'vozvrat-tovara-poshagovo',
      title: 'Возврат товара: пошагово',
      steps: [
        'Поздоровайтесь и уточните, чем вы можете помочь.',
        'Попросите номер заказа и причину возврата.',
        'Проверьте сроки и условия по базе знаний.',
        'Сообщите клиенту дальнейший алгоритм действий.',
        'Подтвердите, что заявка создана, и поблагодарите клиента.'
      ],
      status: ContentStatus.PUBLISHED,
      tags: ['возврат', 'скрипт'],
      authorId: admin.id,
      lastEditorId: admin.id,
      publishedAt: new Date()
    }
  });

  const template = await prisma.template.upsert({
    where: { slug: 'shablon-pisma-po-vozvratu' },
    update: {},
    create: {
      slug: 'shablon-pisma-po-vozvratu',
      title: 'Шаблон письма по возврату',
      body:
        'Здравствуйте, {имя}!\\n\\nМы зарегистрировали вашу заявку на возврат товара №{заказ}. Пожалуйста, пришлите чек и фотографии товара.\\n\\nС уважением, команда поддержки.',
      tags: ['возврат', 'шаблон']
    }
  });

  await prisma.articleVersion.create({
    data: {
      articleId: article1.id,
      content: article1.content,
      tags: article1.tags,
      editorId: editor1.id
    }
  });

  await prisma.articleVersion.create({
    data: {
      articleId: article2.id,
      content: article2.content,
      tags: article2.tags,
      editorId: editor2.id
    }
  });

  await prisma.scriptVersion.create({
    data: {
      scriptId: script.id,
      steps: script.steps,
      editorId: admin.id
    }
  });

  await prisma.searchSuggestion.upsert({
    where: { phrase: 'возврат' },
    update: { hits: { increment: 5 } },
    create: { phrase: 'возврат', hits: 5 }
  });

  await prisma.searchSuggestion.upsert({
    where: { phrase: 'оплата заказа' },
    update: { hits: { increment: 3 } },
    create: { phrase: 'оплата заказа', hits: 3 }
  });

  await prisma.searchSuggestion.upsert({
    where: { phrase: 'доставка задержка' },
    update: { hits: { increment: 2 } },
    create: { phrase: 'доставка задержка', hits: 2 }
  });

  console.log('Seed completed successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
