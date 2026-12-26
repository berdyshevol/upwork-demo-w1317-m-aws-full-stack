import { test, expect, type Page } from '@playwright/test';

async function checkPages(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  for (const path of ['/?tz=America%2FChicago', '/teacher/lucia-fernandez?tz=America%2FChicago', '/bookings', '/settings']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
}

test('AC5: layout is usable at 375px with no console errors', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await ctx.newPage();
  await checkPages(page);
  await page.goto('/');
  await expect(page.getByTestId('teacher-card').first()).toBeVisible();
  await ctx.close();
});

test('AC5: layout is usable on desktop with no console errors', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await checkPages(page);
  await ctx.close();
});
