import { test, expect } from '@playwright/test';
import {
  loginWith,
  generateUserData,
  goFromHomePageToRegisterPage,
  registerWith,
  reserveFirstAvailableProduct,
} from '../helper';

test.describe('TC4: Reservations view - User', () => {
  test.beforeEach(async ({ page }) => {
    const user = generateUserData();
    await goFromHomePageToRegisterPage(page);
    await registerWith(
      page,
      user.civility,
      user.lastName,
      user.firstName,
      user.street,
      user.number,
      user.poBox,
      user.postalCode,
      user.municipality,
      user.country,
      user.phone,
      user.email,
      user.password,
      user.password,
    );

    await loginWith(page, user.email, user.password, true);
    await expect(page).toHaveURL('/');

    //Create a reservation to ensure that one is cancellable
    await reserveFirstAvailableProduct(page);
  });

  test('TC4.1: The user sees all reservations with expected info and buttons', async ({
    page,
  }) => {
    await page.goto('/account');
    await page.getByText('Mes Réservations').click();
    await page.waitForSelector('#reservations-table');

    const rows = page.locator('#reservations-table tbody tr');
    await expect(rows).not.toHaveCount(0);

    const firstRow = rows.first();
    const cells = firstRow.locator('td');

    await expect(cells.nth(0)).toHaveText(/\d+/);
    await expect(cells.nth(1)).toHaveText(/\d{2}\/\d{2}\/\d{4}/);
    await expect(cells.nth(2)).toContainText('€'); // Total
    await expect(cells.nth(3)).toHaveText(/\d{2}\/\d{2}\/\d{4}/);
    await expect(cells.nth(4)).not.toBeEmpty();
    await expect(cells.nth(5)).toContainText(/DÉTAILS/i);
    await expect(cells.nth(5)).toContainText(/ANNULER/i);
  });

  test('TC4.2: The user clicks "Détails" and sees image, name, price, and quantity', async ({
    page,
  }) => {
    await page.goto('/account');
    await page.getByText('Mes Réservations').click();
    await page.waitForSelector('#reservations-table');

    const detailsButton = page
      .getByRole('button', { name: /DÉTAILS/i })
      .first();
    await detailsButton.click();

    const img = page.locator('img').first();
    await expect(img).toBeVisible({ timeout: 30000 });

    const productName = page.getByText(/Pommes de terre Nicolas/i);
    await expect(productName).toBeVisible({ timeout: 10000 });

    const priceAndQty = page.locator(
      'text=/\\d+(,|\\.)\\d{1,2} € \\/ kg \\| Quantité : \\d+/',
    );
    await expect(priceAndQty).toBeVisible({ timeout: 30000 });
  });

  test('TC4.3: The user clicks "Masquer" and details disappear', async ({
    page,
  }) => {
    await page.goto('/account');
    await page.getByText('Mes Réservations').click();
    await page.waitForSelector('#reservations-table');

    const firstDetailButton = page
      .getByRole('button', { name: /DÉTAILS/i })
      .first();
    await firstDetailButton.click();

    const img = page
      .locator('img[alt*="pommes" i], img[alt*="produit" i]')
      .first();
    await expect(img).toBeVisible({ timeout: 30000 });

    const hideButton = page.getByRole('button', { name: /MASQUER/i }).first();
    await expect(hideButton).toBeVisible({ timeout: 30000 });

    await hideButton.click();

    await expect(img).toHaveCount(0, { timeout: 30000 });
  });

  test('TC4.4: The user cancels a reservation and sees success message', async ({
    page,
  }) => {
    await page.goto('/account');
    await page.getByText('Mes Réservations').click();
    await page.waitForSelector('#reservations-table');

    const cancelButton = page.getByRole('button', { name: /ANNULER/i }).first();
    await cancelButton.click();

    await expect(
      page.getByText('Réservation annulée avec succès.'),
    ).toBeVisible({ timeout: 10000 });
  });
});
