import { test, expect } from '@playwright/test';
import {
  loginWith,
  defaultUserData,
  goFromHomePageToProfilePage,
} from '../helper';

test.describe('Change password - User', () => {
  test.beforeEach(async ({ page }) => {
    const user = defaultUserData();
    await page.goto('/login', { timeout: 30000 });
    await loginWith(page, user.email, user.password, true);
    await expect(page).toHaveURL('/');
    await goFromHomePageToProfilePage(page);
  });

  test('TC1.1: Clicking the pencil icon shows the 3 password fields', async ({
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

  test('TC1.2: Mismatched confirmation → error message', async ({ page }) => {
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

  test('TC1.3: New password = old → error', async ({ page }) => {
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

  test('TC1.4: Incorrect old password → error', async ({ page }) => {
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

  test('TC1.5: Incorrect old password again → same error', async ({ page }) => {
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

  test('TC1.6: Successful password change → success message', async ({
    page,
  }) => {
    const oldPassword = 'Azerty123!';
    const newPassword = 'MonNouveauPass123!';
    const user = defaultUserData();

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

    await page.getByText('Se déconnecter').click();
    await expect(page).toHaveURL('/login');
    await loginWith(page, user.email, newPassword, true);
    await expect(page).toHaveURL('/');
  });
});
