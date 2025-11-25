import { test, expect } from '@playwright/test';
import { loginWith, defaultProducerData2 } from '../helper';

test.describe('ViewBatchPage - Mes lots', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { timeout: 30000 });
    const producer = defaultProducerData2();
    await loginWith(page, producer.email, producer.password, true);
    await expect(page).toHaveURL('/producer/my-batch', { timeout: 30000 });
  });

  test('SC1: Affiche les lots en attente (onglet par défaut)', async ({
    page,
  }) => {
    await expect(page.getByRole('tab', { selected: true })).toHaveText(
      'En attente',
    );
  });

  test('SC2: Affiche les lots acceptés', async ({ page }) => {
    await page.getByRole('tab', { name: 'Acceptés' }).click();
    await expect(page.getByText('Acceptés')).toBeVisible({ timeout: 10000 });
  });

  test('SC3: Affiche les lots refusés', async ({ page }) => {
    await page.getByRole('tab', { name: 'Refusés' }).click();
    await expect(page.getByText('Refusés')).toBeVisible({ timeout: 10000 });
  });

  test('SC4: Affiche les anciens lots (vendus à 100%)', async ({ page }) => {
    await page.getByRole('tab', { name: 'Anciens' }).click();
    await expect(page.getByText('Anciens')).toBeVisible({ timeout: 10000 });
  });
});
