import { test, expect } from '@playwright/test';
import { loginWith, defaultManagerData2 } from '../helper';

test.describe('HomePage - Manager', () => {
  test('TC1.1: Log in as manager and verify "Réserver" button is not visible', async ({
    page,
  }) => {
    const user = defaultManagerData2();
    await page.goto('/login', { timeout: 30000 });
    await loginWith(page, user.email, user.password, true);
    await expect(page).toHaveURL('/');

    await page.goto('/');

    const reserveButton = page.locator('button:has-text("Réserver")');
    await expect(reserveButton).not.toBeVisible({ timeout: 10000 });

    const productCards = page.locator('div:has-text("Prix :")').first();
    await expect(productCards).toBeVisible({ timeout: 10000 });
  });
});
