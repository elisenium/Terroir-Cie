import { test, expect } from '@playwright/test';
import {
  generateUserData,
  loginWith,
  goFromHomePageToRegisterPage,
  registerWith,
} from '../helper';

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    goFromHomePageToRegisterPage(page);
  });
  test("TC1.1: The client enters a valid email and password, then clicks 'Confirm'. They should be redirected to the homepage.", async ({
    page,
  }) => {
    const user = generateUserData();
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
    await expect(page).toHaveURL('/login', { timeout: 30000 });

    await loginWith(page, user.email, user.password, true);
    await expect(page).toHaveURL('/', { timeout: 30000 });
  });

  test("TC1.2: The client enters a valid email and leaves the password field empty, then clicks 'Confirm'. They should see an error message indicating that the password is required.", async ({
    page,
  }) => {
    const user = generateUserData();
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
    await expect(page).toHaveURL('/login', { timeout: 30000 });

    await loginWith(page, user.email, '', false);

    await expect(page.getByText('Mot de passe requis')).toBeVisible({
      timeout: 30000,
    });
  });

  test("TC1.3: The client enters a valid email and an invalid password, then clicks 'Confirm'. They should see an error message indicating that the password is invalid.", async ({
    page,
  }) => {
    const user = generateUserData();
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
    await expect(page).toHaveURL('/login', { timeout: 30000 });

    await loginWith(page, user.email, 'wrongpassword', false);

    await expect(page.getByText('Email ou mot de passe incorrect')).toBeVisible(
      { timeout: 30000 },
    );
  });

  test("TC1.4: The client forgets to enter their email, then clicks 'Confirm'. They should see an error message indicating that the email is required.", async ({
    page,
  }) => {
    const user = generateUserData();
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
    await expect(page).toHaveURL('/login', { timeout: 30000 });

    await loginWith(page, '', user.password);

    await expect(page.getByText('Email requis')).toBeVisible({
      timeout: 30000,
    });
  });
});
