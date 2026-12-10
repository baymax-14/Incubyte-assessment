import { test, expect } from 'playwright/test';

// The main journey through the real app: register, book tickets, find them in My bookings, cancel.
test('a new user books tickets, sees them in My bookings, and cancels', async ({ page }) => {
  const email = `fan-${Date.now()}@e2e.test`;

  await page.goto('/register');
  await page.getByLabel('Name').fill('E2E Fan');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('e2e-password-123');
  await page.getByRole('button', { name: 'Create account' }).click();

  // Seeded event with only 3 seats, so the seat count is easy to check.
  await page.getByRole('link', { name: 'Jazz on the Terrace', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Jazz on the Terrace' })).toBeVisible();
  await expect(page.getByText('3 available')).toBeVisible();

  await page.getByRole('button', { name: 'One more ticket' }).click();
  await expect(page.getByRole('spinbutton', { name: 'Tickets' })).toHaveValue('2');
  await page.getByRole('button', { name: 'Confirm booking' }).click();
  await expect(page.getByText('2 tickets booked for Jazz on the Terrace.')).toBeVisible();

  await page.getByRole('link', { name: 'View my bookings' }).click();
  await expect(page).toHaveURL(/\/bookings$/);
  const booking = page.getByRole('listitem').filter({ hasText: 'Jazz on the Terrace' });
  await expect(booking).toContainText('2 tickets');

  await booking.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Cancel booking' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();

  // The seats go back on sale.
  await page.goto('/');
  await page.getByRole('link', { name: 'Jazz on the Terrace', exact: true }).click();
  await expect(page.getByText('3 available')).toBeVisible();
});
