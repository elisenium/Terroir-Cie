import { test, expect } from '@playwright/test';
import {
  goFromHomePageToRegisterPage,
  registerWith,
  loginWith,
  generateUserData,
} from './helper';

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    goFromHomePageToRegisterPage(page);
  });
  test('TC1.1: should login a user when "Rester connecté(e)" is checked', async ({
    page,
    browser,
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
    await expect(page).toHaveURL('/', { timeout: 30000 });

    await page.reload();
    await expect(page).toHaveURL('/', { timeout: 30000 });

    const storageState = await page.context().storageState();

    const context = await browser.newContext({ storageState });
    const newPage = await context.newPage();

    await newPage.goto('/');

    await expect(newPage).toHaveURL('/', { timeout: 30000 });
  });

  test('TC1.2: should login a user when "Rester connecté(e)" is unchecked', async ({
    page,
    browser,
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

    await loginWith(page, userData.email, userData.password, false);
    await expect(page).toHaveURL('/login', { timeout: 30000 });

    const context = await browser.newContext();
    const newPage = await context.newPage();
    await newPage.goto('/');

    await expect(page).toHaveURL('/', { timeout: 30000 });

    await context.close();

    const newContext = await browser.newContext();
    const newPageAfterReopen = await newContext.newPage();
    await newPageAfterReopen.goto('/login');

    await expect(newPageAfterReopen).toHaveURL('/login', { timeout: 30000 });
  });
});
