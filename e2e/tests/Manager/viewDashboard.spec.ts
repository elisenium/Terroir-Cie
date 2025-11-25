import { test, expect } from '@playwright/test';
import { loginWith, defaultManagerData2 } from '../helper';

test.describe('Dashboard - Manager', () => {
  test('TC1.1: The manager clicks on "Tableau de bord" and views sales evolution', async ({
    page,
  }) => {
    const user = defaultManagerData2();
    await page.goto('/login', { timeout: 30000 });
    await loginWith(page, user.email, user.password, true);
    await expect(page).toHaveURL('/');

    await page.click('text=Tableau de bord');
    await expect(page).toHaveURL('/manager/dashboard');
    await expect(page.locator('h4:has-text("Tableau de bord")')).toBeVisible({
      timeout: 10000,
    });
    await expect(
      page.locator('h6:has-text("Evolution des ventes")'),
    ).toBeVisible({ timeout: 10000 });

    await page.locator('div[aria-labelledby="product-select-label"]').click();
    await page.locator('li:has-text("Pomme Golden")').click();

    await page.locator('div[aria-labelledby="year-select-label"]').click();
    await page.locator('li:has-text("2024")').click();

    await expect(
      page.locator('text=Pas de données disponibles'),
    ).not.toBeVisible({ timeout: 10000 });
  });
});
