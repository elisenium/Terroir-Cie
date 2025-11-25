import { test, expect } from '@playwright/test';
import { faker } from '@faker-js/faker';

test.describe('TC1: Volunteer Login', () => {
  test('TC1.8: The volunteer enters a valid code and is redirected to the dashboard', async ({
    page,
  }) => {
    const validCode = faker.internet.password();

    await page.route('/api/auths/volunteer-login', (route) => {
      if (route.request().method() === 'POST') {
        route.fulfill({
          status: 200,
          body: JSON.stringify({ token: 'mockVolunteerToken' }),
        });
      }
    });

    await page.goto('/volunteer-login');
    await expect(page).toHaveURL('/volunteer-login', { timeout: 30000 });

    await page.locator('input[name="input"]').fill(validCode);

    await page.getByRole('button', { name: 'Confirmer' }).click();

    await expect(page).toHaveURL('/reservations-list', { timeout: 30000 });
    await expect(page.getByText('Liste des réservations')).toBeVisible({
      timeout: 30000,
    });
  });
});
