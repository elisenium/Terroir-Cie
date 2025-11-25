import { test, expect } from '@playwright/test';
import { loginWith, defaultProducerData } from '../helper';
import dayjs from 'dayjs';

const validDate = dayjs().add(4, 'day').format('DD-MM-YYYY'); // Respecte minDate = today + 3

test.describe('Batch creation by Producer', () => {
  test.beforeEach(async ({ page }) => {
    const producer = defaultProducerData();
    await page.goto('/login', { timeout: 30000 });
    await loginWith(page, producer.email, producer.password, true);
    await expect(page).toHaveURL('/producer/my-batch', { timeout: 10000 });

    const proposerLotBtn = page.getByRole('button', { name: 'Proposer lot' });
    await expect(proposerLotBtn).toBeVisible({ timeout: 10000 });
    await proposerLotBtn.click();

    await expect(page).toHaveURL('/producer/add-batch', { timeout: 10000 });
  });

  test('TC1.1: Producer submits valid batch', async ({ page }) => {
    await page.getByLabel('Nom du produit').fill('Pommes rouge Bio');

    await page.getByLabel('Type du produit').click();
    await page.getByRole('option', { name: 'FRUIT' }).click();

    await page
      .getByLabel('Description du produit')
      .fill('Des pommes croquantes et juteuses.');

    await page.getByLabel('Prix').fill('2,50');
    await page.getByLabel('Unité de vente').click();
    await page.getByRole('option', { name: 'Kilogramme' }).click();

    await page.locator('#quantity').fill('50');
    await page.getByLabel('Unité stockée').click();
    await page.getByRole('option', { name: 'Kilogramme' }).click();

    await page.locator('input[placeholder="DD-MM-YYYY"]').fill(validDate);

    //Selecting an image from the gallery
    await page.getByLabel("À partir de la galerie d'images").check();
    await page.getByRole('button', { name: 'GALERIE' }).click();
    const gallery = page.locator('.MuiDialog-root');
    await gallery.locator('img').nth(1).click();
    await expect(page.locator('img[alt="Aperçu de l\'image"]')).toBeVisible({
      timeout: 30000,
    });

    //submitting the batch and checking the success message
    await page.getByRole('button', { name: 'Confirmer' }).click();
    await expect(page.getByText('Lot ajouté avec succès')).toBeVisible({
      timeout: 30000,
    });
  });

  test('TC2.1: Producer submits incomplete batch and sees error', async ({
    page,
  }) => {
    await page.getByLabel('Nom du produit').fill('Pommes Bio');
    await page.getByLabel('Type du produit').click();
    await page.getByRole('option', { name: 'FRUIT' }).click();
    await page
      .getByLabel('Description du produit')
      .fill('Des pommes croquantes et juteuses.');

    await page.getByRole('button', { name: 'Confirmer' }).click();

    await expect(
      page.getByText('Veuillez remplir tous les champs obligatoires.'),
    ).toBeVisible({ timeout: 10000 });
  });
});
