import { test, expect } from '@playwright/test';
import {
  goFromHomePageToRegisterPage,
  registerWith,
  loginWith,
  generateUserData,
} from './helper';

test.describe('Logout', () => {
  test.beforeEach(async ({ page }) => {
    goFromHomePageToRegisterPage(page);
  });

  test('TC1.1: should logout a user when "Se déconnecter" is pressed', async ({
    page,
  }) => {
    const userData = generateUserData();
    await registerWith(
      page,
      userData.civility,
      userData.lastName,
      userData.firstName,
      userData.street,
      userData.number,
      userData.poBox,
      userData.postalCode,
      userData.municipality,
      userData.country,
      userData.phone,
      userData.email,
      userData.password,
      userData.password,
    );
    await expect(page).toHaveURL('/login', { timeout: 30000 });

    await loginWith(page, userData.email, userData.password, true);

    const logoutButton = page
      .locator('header')
      .getByRole('button', { name: 'Se déconnecter', exact: true });
    await logoutButton.click();

    await page.waitForSelector('input[name="email"]', { timeout: 30000 });
    await expect(page.getByText('Se déconnecter')).not.toBeVisible();

    await expect(page).toHaveURL('/login', { timeout: 30000 });
  });
});
