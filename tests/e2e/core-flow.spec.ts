import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@kb.local';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin123!';

function randomEmail() {
  return `test${Date.now()}@kb.local`;
}

test('registration creates pending user', async ({ page }) => {
  await page.goto('/register');
  await page.fill('input[name="name"]', 'Новый пользователь');
  await page.fill('input[name="email"]', randomEmail());
  await page.fill('input[name="password"]', 'StrongPass1');
  await page.click('button[type="submit"]');
  await expect(page.getByText('Заявка отправлена')).toBeVisible();
});

test('admin login and search for возврат', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="email"]', ADMIN_EMAIL);
  await page.fill('input[name="password"]', ADMIN_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/');
  await expect(page.getByRole('heading', { name: 'Недавние обновления' })).toBeVisible();

  await page.getByPlaceholder('Например: возврат, оплата, доставка...').fill('возврат');
  await page.click('button:has-text("Найти")');
  await page.waitForURL('**/search?q=%D0%B2%D0%BE%D0%B7%D0%B2%D1%80%D0%B0%D1%82**');
  await expect(page.getByText('Как оформить возврат')).toBeVisible();
});

test('admin opens editor for article and sees autosave indicator', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="email"]', ADMIN_EMAIL);
  await page.fill('input[name="password"]', ADMIN_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/');

  await page.goto('/admin');
  await expect(page.getByText('Администрирование')).toBeVisible();

  const json = await page.evaluate(async () => {
    const res = await fetch('/api/articles?query=возврат');
    return res.json();
  });
  const firstArticle = json.articles[0];

  await page.goto(`/editor/article/${firstArticle.id}`);
  await expect(page.getByText('Редактирование')).toBeVisible();
  await expect(page.getByText('Статус: сохранено')).toBeVisible();
});
