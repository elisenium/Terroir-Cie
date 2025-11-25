import { test, expect } from '@playwright/test';
import { loginWith, defaultProducerData2 } from '../helper';

test.describe('Account view - Producer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { timeout: 30000 });
    const producer = defaultProducerData2();
    await loginWith(page, producer.email, producer.password, true);
    await expect(page).toHaveURL('/producer/my-batch', { timeout: 30000 });
    await page.goto('/account');
    await expect(page).toHaveURL('/account', { timeout: 30000 });
  });

  test('SC1.1: Le producteur voit toutes les infos de profil visibles', async ({
    page,
  }) => {
    const producer = defaultProducerData2();

    // Tableau des informations générales
    const rows = page.locator('table').first().locator('tr');

    await expect(rows.nth(0)).toContainText("Nom d'entreprise");
    await expect(rows.nth(0)).toContainText('Légumes & Cie');

    await expect(rows.nth(1)).toContainText('Nom');
    await expect(rows.nth(1)).toContainText(producer.lastName);

    await expect(rows.nth(2)).toContainText('Prénom');
    await expect(rows.nth(2)).toContainText(producer.firstName);

    await expect(rows.nth(3)).toContainText('Civilité');
    await expect(rows.nth(3)).toContainText(producer.civility);

    await expect(rows.nth(4)).toContainText('Email');
    await expect(rows.nth(4)).toContainText(producer.email);

    await expect(rows.nth(5)).toContainText('Numéro de téléphone');
    await expect(rows.nth(5)).toContainText(producer.phone);

    await expect(rows.nth(6)).toContainText("Date d'inscription");
    await expect(rows.nth(6)).toContainText(/\d{2}\/\d{2}\/\d{4}/);

    await expect(rows.nth(7)).toContainText('Mot de passe');
    await expect(rows.nth(7)).toContainText('*********');

    // Tableau de l’adresse
    const addressRows = page.locator('table').nth(1).locator('tr');

    await expect(addressRows.nth(0)).toContainText('Rue');
    await expect(addressRows.nth(0)).toContainText(producer.street);

    await expect(addressRows.nth(1)).toContainText('Numéro');
    await expect(addressRows.nth(1)).toContainText(producer.number);

    await expect(addressRows.nth(2)).toContainText('Boîte');
    await expect(addressRows.nth(2)).toContainText(producer.poBox);

    await expect(addressRows.nth(3)).toContainText('Ville');
    await expect(addressRows.nth(3)).toContainText(producer.municipality);

    await expect(addressRows.nth(4)).toContainText('Code postal');
    await expect(addressRows.nth(4)).toContainText(producer.postalCode);

    await expect(addressRows.nth(5)).toContainText('Pays');
    await expect(addressRows.nth(5)).toContainText(producer.country);
  });
});
