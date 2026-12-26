import { expect, type Page } from '@playwright/test';

export async function gotoTeacher(page: Page, id: string, tz = 'America/Chicago') {
  await page.goto(`/teacher/${id}?tz=${encodeURIComponent(tz)}`);
  await expect(page.getByTestId('slot').first()).toBeVisible();
}

export const BYOK_HINT = 'Choose a provider and paste your API key in Settings to enable live AI.';
