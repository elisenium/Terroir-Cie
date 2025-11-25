import { test, expect } from '@playwright/test';
import { loginWith, defaultProducerData2 } from '../helper';

test.describe('HomePage - Producer', () => {
  test('SC1.1: The producer accesses the homepage and the "Réserver" button is not displayed', async ({
    page,
  }) => {
    const user = defaultProducerData2();
    await page.goto('/login', { timeout: 30000 });
    await loginWith(page, user.email, user.password);
    await expect(page).toHaveURL('/producer/my-batch');

    await page.goto('/');

    const reserveButton = page.locator('button:has-text("Réserver")');
    await expect(reserveButton).not.toBeVisible({ timeout: 10000 });

    const productCards = page.locator('div:has-text("Prix :")').first();
    await expect(productCards).toBeVisible({ timeout: 10000 });
  });
});
