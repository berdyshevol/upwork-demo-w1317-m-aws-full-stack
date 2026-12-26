import { test, expect } from '@playwright/test';
import { formatInZone } from '../lib/time';
import { gotoTeacher } from './helpers';

test('AC1: selecting a different timezone re-renders the same slot at the correct local time', async ({ page }) => {
  await gotoTeacher(page, 'lucia-fernandez', 'America/Chicago');

  const slot = page.getByTestId('slot').first();
  const iso = (await slot.getAttribute('data-slot-iso'))!;
  expect(iso).toBeTruthy();

  // Visitor-local (Chicago) and teacher-local (Madrid) are both shown, and both are correct.
  await expect(slot.getByTestId('slot-local')).toHaveText(formatInZone(iso, 'America/Chicago'));
  await expect(slot.getByTestId('slot-teacher')).toContainText(formatInZone(iso, 'Europe/Madrid'));

  // Change zone: the SAME slot (same instant) re-renders in Tokyo time without leaving the page.
  await page.getByLabel('Your timezone').selectOption('Asia/Tokyo');
  const same = page.locator(`[data-testid="slot"][data-slot-iso="${iso}"]`);
  await expect(same.getByTestId('slot-local')).toHaveText(formatInZone(iso, 'Asia/Tokyo'));
  await expect(same.getByTestId('slot-teacher')).toContainText(formatInZone(iso, 'Europe/Madrid'));
  await expect(page).toHaveURL(/tz=Asia%2FTokyo/);
});

test('AC1 edge: timezone defaults to the browser-detected zone when none is chosen', async ({ browser }) => {
  const ctx = await browser.newContext({ timezoneId: 'Asia/Tokyo' });
  const page = await ctx.newPage();
  await page.goto('/teacher/lucia-fernandez');
  await expect(page.getByLabel('Your timezone')).toHaveValue('Asia/Tokyo');
  const slot = page.getByTestId('slot').first();
  const iso = (await slot.getAttribute('data-slot-iso'))!;
  await expect(slot.getByTestId('slot-local')).toHaveText(formatInZone(iso, 'Asia/Tokyo'));
  await ctx.close();
});
