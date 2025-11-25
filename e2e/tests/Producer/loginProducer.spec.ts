import { test, expect } from '@playwright/test';
import { loginWith, defaultProducerData2 } from '../helper';

test.describe('Login - Producer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { timeout: 30000 });
  });
  test("TC1.6: The producer enters a valid email and password, then clicks 'Confirm'. They should be redirected to the homepage.", async ({
    page,
  }) => {
    const producer = defaultProducerData2();

    await loginWith(page, producer.email, producer.password, true);

    await expect(page).toHaveURL('/producer/my-batch', { timeout: 30000 });
  });
});
