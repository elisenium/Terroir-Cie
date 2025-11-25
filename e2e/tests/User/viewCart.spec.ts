import { test, expect } from '@playwright/test';
import {
  generateUserData,
  goFromHomePageToRegisterPage,
  registerWith,
  loginWith,
} from '../helper';

test.describe('Cart redirection - User', () => {
  test.beforeEach(async ({ page }) => {
    const user = generateUserData();
    await goFromHomePageToRegisterPage(page);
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
    await loginWith(page, user.email, user.password, true);
    await expect(page).toHaveURL('/', { timeout: 10000 });
  });

  test('TC1.1: The user clicks on the cart icon and is redirected to /cart (empty)', async ({
    page,
  }) => {
    await page.click('button:has(svg[data-testid="ShoppingCartCheckoutIcon"])');

    await expect(page).toHaveURL('/cart');

    await expect(page.locator('h4:has-text("Ma réservation")')).toBeVisible({
      timeout: 10000,
    });
    await expect(page.locator('text=Panier vide')).toBeVisible({
      timeout: 10000,
    });
  });

  test('TC1.2: The user adds a product to the cart and views the reservation', async ({
    page,
  }) => {
    const productCard = page.locator('div:has-text("Prix :")').first();
    await expect(productCard).toBeVisible({ timeout: 10000 });

    await productCard.locator('button:has-text("Réserver")').first().click();

    const addButton = productCard.locator(
      'button:has(svg[data-testid="AddIcon"])',
    );
    await expect(addButton).toBeVisible({ timeout: 10000 });

    await addButton.click();

    const confirmButton = productCard.locator(
      'button:has(svg[data-testid="AddShoppingCartIcon"])',
    );
    await confirmButton.click();

    await page.click('button:has(svg[data-testid="ShoppingCartCheckoutIcon"])');
    await expect(page).toHaveURL('/cart');

    await expect(page.locator('text=Panier vide')).not.toBeVisible({
      timeout: 10000,
    });
  });

  test('TC1.3: The user selects a retrieval date and finalizes the reservation', async ({
    page,
  }) => {
    const productCard = page.locator('div:has-text("Prix :")').first();
    await expect(productCard).toBeVisible({ timeout: 10000 });

    await productCard.locator('button:has-text("Réserver")').first().click();

    const addButton = productCard.locator(
      'button:has(svg[data-testid="AddIcon"])',
    );
    await expect(addButton).toBeVisible({ timeout: 10000 });

    await addButton.click();

    const confirmButton = productCard.locator(
      'button:has(svg[data-testid="AddShoppingCartIcon"])',
    );
    await confirmButton.click();

    await page.click('button:has(svg[data-testid="ShoppingCartCheckoutIcon"])');
    await expect(page).toHaveURL('/cart');

    await expect(page.locator('text=Panier vide')).not.toBeVisible({
      timeout: 10000,
    });

    const datePicker = page.locator('label:has-text("Date de retrait")');
    await datePicker.click();

    const finalizeButton = page.locator(
      'button:has-text("Finaliser ma réservation")',
    );
    await expect(finalizeButton).toBeVisible({ timeout: 10000 });
    await finalizeButton.click();

    await expect(
      page.locator('text=Réservation finalisée avec succès !'),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC1.4: The user updates product quantity (+/-) and sees price update', async ({
    page,
  }) => {
    const cards = page.locator('[data-testid="carousel-item"]');

    // Add two products to the cart
    for (let i = 0; i < 2; i++) {
      const card = cards.nth(i);
      await card.click();

      const reserveButton = card.getByRole('button', { name: 'Réserver' });
      await reserveButton.click();

      const plusButton = card.locator('[data-testid^="plus-button-"]');
      await plusButton.click();

      const confirmButton = card.locator('[data-testid^="confirm-button-"]');
      await confirmButton.click();
    }

    // Go to the cart
    await page.getByTestId('ShoppingCartCheckoutIcon').click();
    await expect(page).toHaveURL('/cart');

    // Get the first displayed quantity
    const quantityTexts = page.locator(
      'button:has(svg[data-testid="RemoveIcon"]) + p',
    ); // p = Typography between buttons
    const firstQuantity = quantityTexts.first();
    await expect(firstQuantity).toHaveText('2');

    // Get total before increment
    const totalBeforeText = await page
      .locator('text=/Total:\\s*\\d+[.,]?\\d*\\s*€/')
      .innerText();

    // Click the "+" button of the first product
    const plusButton = page
      .locator('button:has(svg[data-testid="AddIcon"])')
      .first();
    await plusButton.click();

    // Check that quantity changed to 3
    await expect(firstQuantity).toHaveText('3');

    // Check that the total has changed
    const totalAfterText = await page
      .locator('text=/Total:\\s*\\d+[.,]?\\d*\\s*€/')
      .innerText();
    expect(totalAfterText).not.toBe(totalBeforeText);
  });

  test('TC1.5: The user removes a line from the cart', async ({ page }) => {
    const cards = page.locator('[data-testid="carousel-item"]');

    // Add two products to the cart
    for (let i = 0; i < 2; i++) {
      const card = cards.nth(i);
      await card.click();

      const reserveButton = card.getByRole('button', { name: 'Réserver' });
      await reserveButton.click();

      const confirmButton = card.locator('[data-testid^="confirm-button-"]');
      await confirmButton.click();
    }

    // Go to cart
    await page.getByTestId('ShoppingCartCheckoutIcon').click();
    await expect(page).toHaveURL('/cart');

    // Remove the first product line
    const removeButtons = page.locator(
      'button:has(svg[data-testid="DeleteIcon"])',
    );
    await expect(removeButtons.first()).toBeVisible({ timeout: 10000 });
    await removeButtons.first().click();

    // Verify one line remains
    const remainingLines = page.locator(
      'button:has(svg[data-testid="DeleteIcon"])',
    );
    await expect(remainingLines).toHaveCount(1);

    // Optional: remove second line and check for empty cart
    await remainingLines.first().click();
    await expect(page.getByText('Panier vide')).toBeVisible({ timeout: 10000 });
  });
});
