import { test, expect } from '@playwright/test';
import { loginWith, defaultManagerData2 } from '../helper';

test.describe('Account view - Manager', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { timeout: 30000 });
    const manager = defaultManagerData2();
    await loginWith(page, manager.email, manager.password, true);
    await expect(page).toHaveURL('/', { timeout: 30000 });
    await page.goto('/account');
    await expect(page).toHaveURL('/account', { timeout: 30000 });
  });

  test('TC1.1: Manager sees all personal and address information with correct values', async ({
    page,
  }) => {
    const manager = defaultManagerData2();

    //Verify general information (via the labels)
    const rows = page.locator('table').first().locator('tr');
    await expect(rows.nth(0)).toContainText('Compte créé par');
    await expect(rows.nth(0)).toContainText(
      'Test Manager (manager@example.com)',
    );
    await expect(rows.nth(1)).toContainText('Nom');
    await expect(rows.nth(1)).toContainText(manager.lastName);
    await expect(rows.nth(2)).toContainText('Prénom');
    await expect(rows.nth(2)).toContainText(manager.firstName);
    await expect(rows.nth(3)).toContainText('Civilité');
    await expect(rows.nth(3)).toContainText(manager.civility);
    await expect(rows.nth(4)).toContainText('Email');
    await expect(rows.nth(4)).toContainText(manager.email);
    await expect(rows.nth(5)).toContainText('Numéro de téléphone');
    await expect(rows.nth(5)).toContainText(manager.phone);
    await expect(rows.nth(6)).toContainText("Date d'inscription");
    await expect(rows.nth(6)).toContainText(
      /Date d'inscription\s*:\s*\d{2}\/\d{2}\/\d{4}/,
    );
    await expect(rows.nth(7)).toContainText('Mot de passe');
    await expect(rows.nth(7)).toContainText('*********');

    //verify address information (2nd table)
    const addressRows = page.locator('table').nth(1).locator('tr');
    await expect(addressRows.nth(0)).toContainText('Rue');
    await expect(addressRows.nth(0)).toContainText(manager.street);
    await expect(addressRows.nth(1)).toContainText('Numéro');
    await expect(addressRows.nth(1)).toContainText(manager.number);
    await expect(addressRows.nth(2)).toContainText('Boîte');
    await expect(addressRows.nth(2)).toContainText(manager.poBox);
    await expect(addressRows.nth(3)).toContainText('Ville');
    await expect(addressRows.nth(3)).toContainText(manager.municipality);
    await expect(addressRows.nth(4)).toContainText('Code postal');
    await expect(addressRows.nth(4)).toContainText(manager.postalCode);
    await expect(addressRows.nth(5)).toContainText('Pays');
    await expect(addressRows.nth(5)).toContainText(manager.country);
  });
});
