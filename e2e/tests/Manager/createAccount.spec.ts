import { test, expect } from '@playwright/test';
import {
  loginWith,
  defaultManagerData2,
  generateManagerData,
  generateProducerData,
} from '../helper';

test.describe('SC1: Account creation by Manager', () => {
  test.beforeEach(async ({ page }) => {
    const manager = defaultManagerData2();
    await page.goto('/login', { timeout: 30000 });
    await loginWith(page, manager.email, manager.password, true);
    await expect(page).toHaveURL('/', { timeout: 30000 });
    await page.click('text=Inscrire un gestionnaire/producteur');
    await expect(page).toHaveURL('/account/create', { timeout: 30000 });
  });

  test('TC1.1: Choosing role "Gestionnaire" updates form title', async ({
    page,
  }) => {
    await page.locator('input[name="role"][value="MANAGER"]').check();
    await expect(page.locator('h4')).toHaveText('Créer un compte gestionnaire');
  });

  test('TC1.2: Choosing role "Producteur" updates form title and shows entreprise field', async ({
    page,
  }) => {
    await page.locator('input[name="role"][value="PRODUCER"]').check();
    await expect(page.locator('h4')).toHaveText('Créer un compte producteur');
    await expect(page.locator('input[name="companyName"]')).toBeVisible({
      timeout: 30000,
    });
  });

  test('TC1.3: Fill in and submit manager form successfully', async ({
    page,
  }) => {
    const userData = generateManagerData();
    await page.locator('input[name="role"][value="MANAGER"]').check();
    await page.locator('input[name="lastName"]').fill(userData.lastName);
    await page.locator('input[name="firstName"]').fill(userData.firstName);
    await page.locator('input[name="street"]').fill(userData.street);
    await page.locator('input[name="number"]').fill(userData.number);
    await page.locator('input[name="postalCode"]').fill(userData.postalCode);
    await page
      .locator('input[name="municipality"]')
      .fill(userData.municipality);
    await page.locator('input[name="email"]').fill(userData.email);
    await page.locator('input[name="phone"]').fill(userData.phone);
    await page.locator('input[name="password"]').fill('Azerty123!');
    await page.locator('input[name="confirmPassword"]').fill('Azerty123!');
    await page.locator('button:has-text("Confirmer")').click();
    await expect(page).toHaveURL('/account/create', { timeout: 30000 });
  });

  test('TC1.4: Fill in and submit producer form successfully', async ({
    page,
  }) => {
    const producerData = generateProducerData();
    await page.locator('input[name="role"][value="PRODUCER"]').check();
    await page.locator('input[name="lastName"]').fill(producerData.lastName);
    await page.locator('input[name="firstName"]').fill(producerData.firstName);
    await page.locator('input[name="street"]').fill(producerData.street);
    await page.locator('input[name="number"]').fill(producerData.number);
    await page
      .locator('input[name="postalCode"]')
      .fill(producerData.postalCode);
    await page
      .locator('input[name="municipality"]')
      .fill(producerData.municipality);
    await page.locator('input[name="email"]').fill(producerData.email);
    await page.locator('input[name="phone"]').fill(producerData.phone);
    await page
      .locator('input[name="companyName"]')
      .fill(producerData.companyName);
    await page.locator('input[name="password"]').fill('Azerty123!');
    await page.locator('input[name="confirmPassword"]').fill('Azerty123!');
    await page.locator('button:has-text("Confirmer")').click();
    await expect(page).toHaveURL('/account/create', { timeout: 30000 });
  });

  test('TC1.5: Form structure and visibility is correct on load', async ({
    page,
  }) => {
    await expect(page.locator('h4:has-text("Créer un compte")')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="lastName"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="firstName"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="street"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="number"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="postalCode"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="municipality"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="email"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="password"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('input[name="confirmPassword"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(
      page.locator('input[name="role"][value="MANAGER"]'),
    ).toBeVisible({ timeout: 30000 });
    await expect(
      page.locator('input[name="role"][value="PRODUCER"]'),
    ).toBeVisible({ timeout: 30000 });
  });

  test('TC1.6: Mismatched passwords display error', async ({ page }) => {
    const userData = generateManagerData();
    await page.locator('input[name="role"][value="MANAGER"]').check();
    await page.locator('input[name="lastName"]').fill(userData.lastName);
    await page.locator('input[name="firstName"]').fill(userData.firstName);
    await page.locator('input[name="street"]').fill(userData.street);
    await page.locator('input[name="number"]').fill(userData.number);
    await page.locator('input[name="postalCode"]').fill(userData.postalCode);
    await page
      .locator('input[name="municipality"]')
      .fill(userData.municipality);
    await page.locator('input[name="email"]').fill(userData.email);
    await page.locator('input[name="phone"]').fill(userData.phone);
    await page.locator('input[name="password"]').fill('Password123!');
    await page.locator('input[name="confirmPassword"]').fill('Password456!');
    await page.locator('button:has-text("Confirmer")').click();
    await expect(
      page.locator('text=Les mots de passe ne correspondent pas'),
    ).toBeVisible({ timeout: 30000 });
  });
});
