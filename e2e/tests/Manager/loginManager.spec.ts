import { test, expect } from '@playwright/test';
import { loginWith, defaultManagerData2 } from '../helper';

test.describe('Login - Manager', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { timeout: 30000 });
  });

  test("TC1.1: The manager enters a valid email and password, then clicks 'Confirm'. They should be redirected to the homepage.", async ({
    page,
  }) => {
    const manager = defaultManagerData2();

    await loginWith(page, manager.email, manager.password, true);

    await expect(page).toHaveURL('/', { timeout: 30000 });
  });
});
