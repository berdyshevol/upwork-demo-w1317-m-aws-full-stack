import { test, expect } from '@playwright/test';

test('AC2: filtering by language narrows the grid instantly with no reload', async ({ page }) => {
  await page.goto('/');
  const cards = page.getByTestId('teacher-card');
  await expect(cards.first()).toBeVisible();
  const total = await cards.count();
  expect(total).toBeGreaterThanOrEqual(6);

  // Marker survives only if there is no full page reload.
  await page.evaluate(() => ((window as unknown as { __noReload: boolean }).__noReload = true));

  await page.getByLabel('Language').selectOption('Spanish');
  await expect.poll(() => cards.count()).toBeLessThan(total);
  for (const card of await cards.all()) await expect(card).toContainText('Spanish');

  await page.getByLabel('Specialty').selectOption('Conversational');
  await expect(cards.filter({ hasText: 'Lucía Fernández' })).toBeVisible();
  await expect(cards.filter({ hasText: 'Mateo Rojas' })).toHaveCount(0);

  expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)).toBe(true);
  await expect(page).toHaveURL(/lang=Spanish/);
});

test('AC2 edge: a filter combination with no match shows an empty state and can be reset', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Language').selectOption('Japanese');
  await page.getByLabel('Specialty').selectOption('Kids');
  await expect(page.getByTestId('teacher-card')).toHaveCount(0);
  await expect(page.getByText('No teachers match')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect.poll(() => page.getByTestId('teacher-card').count()).toBeGreaterThanOrEqual(6);
});
