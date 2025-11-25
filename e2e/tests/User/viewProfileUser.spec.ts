import { test, expect } from '@playwright/test';
import {
  loginWith,
  defaultUserData2,
  goFromHomePageToProfilePage,
} from '../helper';

test.describe('Account view - User', () => {
  let user;

  test.beforeEach(async ({ page }) => {
    user = defaultUserData2();
    await page.goto('/login', { timeout: 30000 });
    await loginWith(page, user.email, user.password, true);
    await expect(page).toHaveURL('/');
    await goFromHomePageToProfilePage(page);
  });

  test('SC1.1: The user sees all profile and address information', async ({
    page,
  }) => {
    const rows = page.locator('table').first().locator('tr');

    await expect(rows.nth(0)).toContainText('Nom');
    await expect(rows.nth(0)).toContainText(user.lastName);

    await expect(rows.nth(1)).toContainText('Prénom');
    await expect(rows.nth(1)).toContainText(user.firstName);

    await expect(rows.nth(2)).toContainText('Civilité');
    await expect(rows.nth(2)).toContainText(user.civility);

    await expect(rows.nth(3)).toContainText('Email');
    await expect(rows.nth(3)).toContainText(user.email);

    await expect(rows.nth(4)).toContainText('Numéro de téléphone');
    await expect(rows.nth(4)).toContainText(user.phone);

    await expect(rows.nth(5)).toContainText("Date d'inscription");
    await expect(rows.nth(5)).toContainText(/\d{2}\/\d{2}\/\d{4}/);

    await expect(rows.nth(6)).toContainText('Mot de passe');
    await expect(rows.nth(6)).toContainText('*********');

    // Address table
    const addressRows = page.locator('table').nth(1).locator('tr');

    await expect(addressRows.nth(0)).toContainText('Rue');
    await expect(addressRows.nth(0)).toContainText(user.street);

    await expect(addressRows.nth(1)).toContainText('Numéro');
    await expect(addressRows.nth(1)).toContainText(user.number);

    await expect(addressRows.nth(2)).toContainText('Boîte');
    await expect(addressRows.nth(2)).toContainText(user.poBox);

    await expect(addressRows.nth(3)).toContainText('Ville');
    await expect(addressRows.nth(3)).toContainText(user.municipality);

    await expect(addressRows.nth(4)).toContainText('Code postal');
    await expect(addressRows.nth(4)).toContainText(user.postalCode);

    await expect(addressRows.nth(5)).toContainText('Pays');
    await expect(addressRows.nth(5)).toContainText(user.country);
  });
});
