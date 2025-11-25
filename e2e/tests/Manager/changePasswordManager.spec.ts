import { test, expect } from '@playwright/test';
import {
  loginWith,
  defaultManagerData,
  goFromHomePageToProfilePage,
} from '../helper';

test.describe('Change password - Manager', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { timeout: 30000 });
    const manager = defaultManagerData();
    await loginWith(page, manager.email, manager.password, true);
    await expect(page).toHaveURL('/', { timeout: 30000 });
    await goFromHomePageToProfilePage(page);
  });

  test('TC1.1: Clicking the edit icon displays the 3 password fields', async ({
    page,
  }) => {
    const editPasswordIcon = page.getByRole('button', {
      name: /Modifier le mot de passe/i,
    });
    await expect(editPasswordIcon).toBeVisible({ timeout: 10000 });
    await editPasswordIcon.click();

    await expect(page.locator('input[name="oldPassword"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="newPassword"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="confirmPassword"]')).toBeVisible({
      timeout: 30000,
    });
  });

  test('TC1.2: Passwords do not match', async ({ page }) => {
    const oldPassword = 'Azerty123!';
    const newPassword = 'NewPassword123!';
    const wrongConfirmPassword = 'WrongPassword123!';

    await page
      .getByRole('button', { name: /Modifier le mot de passe/i })
      .click();
    await page.locator('input[name="oldPassword"]').fill(oldPassword);
    await page.locator('input[name="newPassword"]').fill(newPassword);
    await page
      .locator('input[name="confirmPassword"]')
      .fill(wrongConfirmPassword);
    await page.getByRole('button', { name: /Enregistrer/i }).click();

    await expect(
      page.getByText(/Les mots de passe ne correspondent pas/i),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC1.3: New password same as old one shows error', async ({ page }) => {
    const oldPassword = 'Azerty123!';

    await page
      .getByRole('button', { name: /Modifier le mot de passe/i })
      .click();
    await page.locator('input[name="oldPassword"]').fill(oldPassword);
    await page.locator('input[name="newPassword"]').fill(oldPassword);
    await page.locator('input[name="confirmPassword"]').fill(oldPassword);
    await page.getByRole('button', { name: /Enregistrer/i }).click();

    await expect(
      page.getByText(
        /Le nouveau mot de passe doit être différent de l'ancien/i,
      ),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC1.4: Incorrect old password shows error', async ({ page }) => {
    await page
      .getByRole('button', { name: /Modifier le mot de passe/i })
      .click();
    await page.locator('input[name="oldPassword"]').fill('WrongOldPassword!');
    await page.locator('input[name="newPassword"]').fill('NewPassword123!');
    await page.locator('input[name="confirmPassword"]').fill('NewPassword123!');
    await page.getByRole('button', { name: /Enregistrer/i }).click();

    await expect(
      page.getByText(/L'ancien mot de passe est incorrect/i),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC1.5: Successful password change displays success message', async ({
    page,
  }) => {
    const oldPassword = 'Azerty123!';
    const newPassword = 'NewPassword123!';

    await page
      .getByRole('button', { name: /Modifier le mot de passe/i })
      .click();
    await page.locator('input[name="oldPassword"]').fill(oldPassword);
    await page.locator('input[name="newPassword"]').fill(newPassword);
    await page.locator('input[name="confirmPassword"]').fill(newPassword);
    await page.getByRole('button', { name: /Enregistrer/i }).click();

    await expect(
      page.getByText('Mot de passe modifié avec succès.'),
    ).toBeVisible({ timeout: 30000 });

    // Log out and verify login with new password
    await page.getByText('Se déconnecter').click();
    await expect(page).toHaveURL('/login', { timeout: 30000 });

    await loginWith(page, defaultManagerData().email, newPassword, true);
    await expect(page).toHaveURL('/', { timeout: 30000 });
  });
});
