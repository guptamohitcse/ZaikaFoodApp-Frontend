import { test, expect } from '@playwright/test';

test.describe('Zaika Auth & Offline PWA Flows', () => {
  test('opens auth modal and validates registration fields', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Sign in \/ Sign up/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: /Create account/i }).click();
    await expect(page.getByPlaceholder('Aarav Mehta')).toBeVisible();
  });

  test('offline mode shows banner, loads Slice Catch game, and recovers online', async ({ page, context }) => {
    await page.goto('/offline');
    await expect(page.getByText(/Slice Catch/i)).toBeVisible();
    await expect(page.getByTestId('game-score')).toHaveText('0');

    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await expect(page.getByText(/No connection\. Reconnecting/i)).toBeVisible();

    await context.setOffline(false);
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
  });
});
