import { test, expect } from '@playwright/test';
import {
  loginWith,
  goFromHomePageToProfilePage,
  defaultProducerData,
} from '../helper';

test.describe('Change password - Producer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { timeout: 30000 });
    const producer = defaultProducerData();
    await loginWith(page, producer.email, producer.password, true);
    await expect(page).toHaveURL('/producer/my-batch', { timeout: 30000 });
    await goFromHomePageToProfilePage(page);
  });

  test('TC1.1: Cliquer sur le crayon affiche les 3 champs', async ({
    page,
  }) => {
    const editBtn = page.getByRole('button', {
      name: /Modifier le mot de passe/i,
    });
    await expect(editBtn).toBeVisible({ timeout: 10000 });
    await editBtn.click();

    await expect(page.locator('input[name="oldPassword"]')).toBeVisible({
      timeout: 10000,
    });
    await expect(page.locator('input[name="newPassword"]')).toBeVisible({
      timeout: 10000,
    });
    await expect(page.locator('input[name="confirmPassword"]')).toBeVisible({
      timeout: 10000,
    });
  });

  test('TC1.2: Confirmation différente → message d’erreur', async ({
    page,
  }) => {
    await page
      .getByRole('button', { name: /Modifier le mot de passe/i })
      .click();
    await page.locator('input[name="oldPassword"]').fill('Azerty123!');
    await page.locator('input[name="newPassword"]').fill('NewPass123!');
    await page.locator('input[name="confirmPassword"]').fill('WrongPass123!');
    await page.getByRole('button', { name: /Enregistrer/i }).click();

    await expect(
      page.getByText(/Les mots de passe ne correspondent pas/i),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC1.3: Nouveau mot de passe = ancien → erreur', async ({ page }) => {
    const samePwd = 'Azerty123!';
    await page
      .getByRole('button', { name: /Modifier le mot de passe/i })
      .click();
    await page.locator('input[name="oldPassword"]').fill(samePwd);
    await page.locator('input[name="newPassword"]').fill(samePwd);
    await page.locator('input[name="confirmPassword"]').fill(samePwd);
    await page.getByRole('button', { name: /Enregistrer/i }).click();

    await expect(
      page.getByText(/doit être différent de l'ancien/i),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC1.4: Ancien mot de passe incorrect → erreur', async ({ page }) => {
    await page
      .getByRole('button', { name: /Modifier le mot de passe/i })
      .click();
    await page.locator('input[name="oldPassword"]').fill('WrongOld!');
    await page.locator('input[name="newPassword"]').fill('NewPass123!');
    await page.locator('input[name="confirmPassword"]').fill('NewPass123!');
    await page.getByRole('button', { name: /Enregistrer/i }).click();

    await expect(
      page.getByText(/ancien mot de passe est incorrect/i),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC1.5: Ancien mot de passe incorrect bis → même erreur', async ({
    page,
  }) => {
    await page
      .getByRole('button', { name: /Modifier le mot de passe/i })
      .click();
    await page.locator('input[name="oldPassword"]').fill('EncoreFaux123!');
    await page.locator('input[name="newPassword"]').fill('AutreNew123!');
    await page.locator('input[name="confirmPassword"]').fill('AutreNew123!');
    await page.getByRole('button', { name: /Enregistrer/i }).click();

    await expect(
      page.getByText(/ancien mot de passe est incorrect/i),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC1.6: Changement réussi → message de succès', async ({ page }) => {
    const oldPassword = 'Azerty123!';
    const newPassword = 'MonNouveauPass123!';

    await page
      .getByRole('button', { name: /Modifier le mot de passe/i })
      .click();
    await page.locator('input[name="oldPassword"]').fill(oldPassword);
    await page.locator('input[name="newPassword"]').fill(newPassword);
    await page.locator('input[name="confirmPassword"]').fill(newPassword);
    await page.getByRole('button', { name: /Enregistrer/i }).click();

    await expect(
      page.getByText('Mot de passe modifié avec succès.'),
    ).toBeVisible({ timeout: 10000 });

    // Reconnexion avec le nouveau mot de passe
    await page.getByText('Se déconnecter').click();
    await expect(page).toHaveURL('/login');
    await loginWith(page, defaultProducerData().email, newPassword, true);
    await expect(page).toHaveURL('/producer/my-batch');
  });
});
