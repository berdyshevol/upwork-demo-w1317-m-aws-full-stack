import { test, expect } from '@playwright/test';
import { formatInZone } from '../lib/time';
import { gotoTeacher } from './helpers';

test('AC3: a booked trial survives a hard reload and appears under /bookings', async ({ page }) => {
  await gotoTeacher(page, 'lucia-fernandez', 'America/Chicago');
  const slot = page.getByTestId('slot').first();
  const iso = (await slot.getAttribute('data-slot-iso'))!;
  await slot.click();
  await page.getByRole('button', { name: /Book free trial/ }).click();

  const confirm = page.getByTestId('booking-confirmation');
  await expect(confirm).toBeVisible();
  await expect(confirm).toContainText('Lucía Fernández');
  await expect(confirm).toContainText(formatInZone(iso, 'America/Chicago'));
  await expect(confirm).toContainText(formatInZone(iso, 'Europe/Madrid'));

  await page.reload();
  await expect(page.getByTestId('booked-banner')).toContainText(formatInZone(iso, 'America/Chicago'));

  await page.goto('/bookings');
  const booking = page.getByTestId('booking-item').filter({ hasText: 'Lucía Fernández' });
  await expect(booking).toBeVisible();
  await expect(booking).toContainText(formatInZone(iso, 'America/Chicago'));
  await expect(booking).toContainText(formatInZone(iso, 'Europe/Madrid'));

  // The cookie is the store, not server memory.
  const cookies = await page.context().cookies();
  expect(cookies.find((c) => c.name === 'lm-bookings')).toBeTruthy();
});

test('AC3 edge: a fresh visitor with no cookie sees an empty My Bookings view', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/bookings');
  await expect(page.getByText('No trial lessons booked yet')).toBeVisible();
  await expect(page.getByTestId('booking-item')).toHaveCount(0);
  await ctx.close();
});
