import { test, expect } from '@playwright/test';
import { BYOK_HINT, gotoTeacher } from './helpers';

test('AC4: typing a goal returns a relevant fit blurb (BYOK key set, mock model)', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('byok', JSON.stringify({ provider: 'mock', apiKey: 'test', model: 'mock' }));
  });
  await gotoTeacher(page, 'lucia-fernandez');
  await page.getByLabel('Your learning goal').fill('I want to prep for a trip');
  await page.getByRole('button', { name: 'Why this teacher?' }).click();
  const blurb = page.getByTestId('fit-blurb');
  await expect(blurb).toContainText('Lucía');
  await expect(blurb).toContainText('prep for a trip');
  await expect(page.getByTestId('fit-source')).toContainText('Your key');
  await expect(page.getByText(BYOK_HINT)).toHaveCount(0);
});

test('AC4: with no key configured the blurb is still sensible, never an error', async ({ page }) => {
  await gotoTeacher(page, 'lucia-fernandez');
  await page.getByLabel('Your learning goal').fill('I want to prep for a trip');
  await page.getByRole('button', { name: 'Why this teacher?' }).click();
  const blurb = page.getByTestId('fit-blurb');
  await expect(blurb).toBeVisible();
  await expect(blurb).toContainText('Lucía');
  await expect(blurb).toContainText(/travel/i);
  await expect(page.getByText(BYOK_HINT)).toBeVisible();
  await expect(page.getByText(/error/i)).toHaveCount(0);
});

test('Settings: provider, key and model persist to localStorage.byok and can be cleared', async ({ page }) => {
  await page.goto('/settings');
  await page.getByLabel('Provider').selectOption('openai');
  await expect(page.getByLabel('OpenAI API key')).toBeVisible();
  await page.getByLabel('OpenAI API key').fill('sk-test-123');
  await page.getByLabel('Model').selectOption('gpt-4o');
  await page.getByRole('button', { name: 'Save' }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('byok') || 'null'));
  expect(saved).toEqual({ provider: 'openai', apiKey: 'sk-test-123', model: 'gpt-4o' });
  await page.getByRole('button', { name: 'Clear' }).click();
  expect(await page.evaluate(() => localStorage.getItem('byok'))).toBeNull();
});
