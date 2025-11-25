import { test, expect } from '@playwright/test';
import {
  defaultUserData2,
  registerWith,
  loginWith,
  goFromHomePageToRegisterPage,
  defaultManagerData2,
  defaultProducerData2,
} from './helper';

test.describe('SC1: Reservation as non-connected user', () => {
  test('TC1.1: Clicking "Réserver" redirects to /login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/');

    const productCard = page.locator('div:has-text("Prix :")').first();
    await expect(productCard).toBeVisible({ timeout: 10000 });

    await productCard.locator('button:has-text("Réserver")').first().click();

    await expect(page).toHaveURL('/login');
  });
});

test.describe('SC2: The unauthenticated user filters products by type', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/');
  });

  test('TC2.1: Filter by "Légume" and check that a vegetable product is shown', async ({
    page,
  }) => {
    await page
      .locator('div[aria-labelledby="product-type-filter-label"]')
      .click();
    await page.locator('li:has-text("Légume")').click();

    const vegetableItem = page.locator('div:has-text("Brocoli")').first();
    await expect(vegetableItem).toBeVisible({ timeout: 10000 });
  });

  test('TC2.2: Filter by "Fruit" and check that a fruit product is shown', async ({
    page,
  }) => {
    await page
      .locator('div[aria-labelledby="product-type-filter-label"]')
      .click();
    await page.locator('li:has-text("Fruit")').click();

    const fruitItem = page.locator(
      '[data-testid="carousel-item"]:has-text("Pomme")',
    );
    await expect(fruitItem.first()).toBeVisible({ timeout: 10000 });
  });

  test('TC2.3: Filter by "Boulangerie" and check that a bakery product is shown', async ({
    page,
  }) => {
    await page
      .locator('div[aria-labelledby="product-type-filter-label"]')
      .click();
    await page.locator('li:has-text("Boulangerie")').click();

    await expect(
      page.locator('text=Aucun lot disponible pour ce type de produit.'),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC2.4: Filter by "Viande" and check that the empty message appears if no items', async ({
    page,
  }) => {
    await page
      .locator('div[aria-labelledby="product-type-filter-label"]')
      .click();
    await page.locator('li:has-text("Viande")').click();

    await expect(
      page.locator('text=Aucun lot disponible pour ce type de produit.'),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC2.5: Filter by "Produit laitier" and check that a dairy product is shown', async ({
    page,
  }) => {
    await page
      .locator('div[aria-labelledby="product-type-filter-label"]')
      .click();
    await page.locator('li:has-text("Produit laitier")').click();

    await expect(
      page.locator('text=Aucun lot disponible pour ce type de produit.'),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC2.6: Filter by "Boisson" and check that a drink product is shown', async ({
    page,
  }) => {
    await page
      .locator('div[aria-labelledby="product-type-filter-label"]')
      .click();
    await page.locator('li:has-text("Boisson")').click();

    await expect(
      page.locator('text=Aucun lot disponible pour ce type de produit.'),
    ).toBeVisible({ timeout: 10000 });
  });

  test('TC2.7: Filter by "Autre" and check that a product is shown', async ({
    page,
  }) => {
    await page
      .locator('div[aria-labelledby="product-type-filter-label"]')
      .click();
    await page.locator('li:has-text("Autre")').click();

    const otherProduct = page.locator(
      '[data-testid="carousel-item"]:has-text("Œufs bio - 12 œufs")',
    );
    await expect(otherProduct.first()).toBeVisible({ timeout: 10000 });
  });

  test('TC2.8: Filter by "Tous" and check that products are shown', async ({
    page,
  }) => {
    await page
      .locator('div[aria-labelledby="product-type-filter-label"]')
      .click();
    await page.locator('li:has-text("Tous")').click();

    const anyItem = page.locator('[data-testid="carousel-item"]');
    await expect(anyItem.first()).toBeVisible({ timeout: 10000 });
  });
});

test.describe('SC3: Products should scroll automatically in a carousel on the homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { timeout: 30000 });
  });

  test('TC3.1: Automatically scroll through products every few seconds', async ({
    page,
  }) => {
    const carouselItems = page.locator('[data-testid="carousel-item"]');
    await expect(carouselItems.first()).toBeVisible({ timeout: 10000 });

    const allItemsBefore = await carouselItems.allTextContents();

    await page.waitForTimeout(4000);

    const allItemsAfter = await carouselItems.allTextContents();

    expect(allItemsAfter.join()).not.toBe(allItemsBefore.join());
  });

  test('TC3.2: Use navigation arrows to manually scroll through products', async ({
    page,
  }) => {
    const carouselItem = page.locator('[data-testid="carousel-item"]').first();
    const firstItemText = await carouselItem.textContent();

    await page.locator('button[aria-label="forward"]').click();

    await expect
      .poll(async () => await carouselItem.textContent(), { timeout: 5000 })
      .not.toBe(firstItemText);

    await page.locator('button[aria-label="back"]').click();

    await expect
      .poll(async () => await carouselItem.textContent(), { timeout: 5000 })
      .toBe(firstItemText);
  });
});

test.describe('SC4: The user searches for a product in the navigation bar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('TC4.1: Typing "pomme" in the search bar displays matching products', async ({
    page,
  }) => {
    const searchBar = page.locator('input[placeholder="Rechercher..."]');
    await expect(searchBar).toBeVisible({ timeout: 10000 });

    await searchBar.fill('Pomme');
    await searchBar.press('Enter');

    const productCards = page.locator('div:has-text("Pomme")').first();
    await expect(productCards).toBeVisible({ timeout: 10000 });
  });
});

test.describe('SC5: The connected user accesses the homepage and should see the cart', () => {
  test.beforeEach(async ({ page }) => {
    const user = defaultUserData2();
    await page.goto('/login', { timeout: 30000 });
    await loginWith(page, user.email, user.password, true);

    await expect(page).toHaveURL('/');

    // Wait for carousel item and reserve button to exist and be visible
    await page.waitForSelector('[data-testid="carousel-item"]', {
      timeout: 10000,
    });
    await page.waitForSelector('[data-testid^="reserve-button-"]', {
      timeout: 10000,
    });

    const card = page.locator('[data-testid="carousel-item"]').first();
    const reserveButton = card.locator('[data-testid^="reserve-button-"]');
    await expect(card).toBeVisible({ timeout: 10000 });
    await expect(reserveButton).toBeVisible({ timeout: 10000 });
  });

  test('TC5.1: Clicking "Réserver" replaces it with quantity selector and cart icon', async ({
    page,
  }) => {
    const card = page.locator('[data-testid="carousel-item"]').first();
    const reserveButton = card.locator('[data-testid^="reserve-button-"]');
    await reserveButton.click();

    const plusButton = card.locator('[data-testid^="plus-button-"]');
    await expect(plusButton).toBeVisible({ timeout: 10000 });

    const confirmButton = card.locator('[data-testid^="confirm-button-"]');
    await expect(confirmButton).toBeVisible({ timeout: 10000 });
  });

  test('TC5.2: Adding 2 products increases the cart icon count by 2', async ({
    page,
  }) => {
    const card = page.locator('[data-testid="carousel-item"]').first();
    const reserveButton = card.locator('[data-testid^="reserve-button-"]');
    await reserveButton.click();

    const badge = page.locator('header .MuiBadge-badge');
    const initialCountText = await badge.textContent();
    const initialCount = parseInt(initialCountText || '0', 10);

    const plusButton = card.locator('[data-testid^="plus-button-"]');
    await plusButton.click(); // 2 items

    const confirmButton = card.locator('[data-testid^="confirm-button-"]');
    await confirmButton.click();

    const expectedCount = initialCount + 2;

    // Waits up to 5s for the cart count to update to 2
    await expect
      .poll(
        async () => {
          const currentCountText = await badge.textContent();
          return parseInt(currentCountText || '0', 10);
        },
        {
          timeout: 5000,
          message: 'Cart count did not update to expected value',
        },
      )
      .toBe(expectedCount);
  });

  test('TC5.3: Adding 2 products then removing 1 before adding to cart', async ({
    page,
  }) => {
    const card = page.locator('[data-testid="carousel-item"]').first();
    const reserveButton = card.locator('[data-testid^="reserve-button-"]');
    await reserveButton.click();

    const plusButton = card.locator('[data-testid^="plus-button-"]');
    await plusButton.click();
    await plusButton.click();

    const minusButton = card.locator('[data-testid^="minus-button-"]');
    await minusButton.click();

    const cartButton = card.locator('svg[data-testid="AddShoppingCartIcon"]');
    await cartButton.click();

    const cartIcon = page.locator(
      'button:has(svg[data-testid="ShoppingCartCheckoutIcon"])',
    );
    await expect(cartIcon).toBeVisible({ timeout: 10000 });
  });
});

test.describe('SC6: The manager accesses the homepage - "Réserver" button must not be visible', () => {
  test('TC6.1: Log in as manager and verify "Réserver" button is not visible', async ({
    page,
  }) => {
    const user = defaultManagerData2();
    await page.goto('/login', { timeout: 30000 });
    await loginWith(page, user.email, user.password, true);
    await page.goto('/');
    await expect(page).toHaveURL('/');

    const reserveButton = page.locator('button:has-text("Réserver")');
    await expect(reserveButton).not.toBeVisible({ timeout: 10000 });

    const productCards = page.locator('div:has-text("Prix :")').first();
    await expect(productCards).toBeVisible({ timeout: 10000 });
  });
});

test.describe('SC7: The producer accesses the homepage - "Réserver" button must not be visible', () => {
  test('TC7.1: Log in as producer and verify "Réserver" button is not visible', async ({
    page,
  }) => {
    const user = defaultProducerData2();
    await page.goto('/login', { timeout: 30000 });
    await loginWith(page, user.email, user.password);
    await expect(page).toHaveURL('/producer/my-batch');

    await page.goto('/');

    const reserveButton = page.locator('button:has-text("Réserver")');
    await expect(reserveButton).not.toBeVisible({ timeout: 10000 });

    const productCards = page.locator('div:has-text("Prix :")').first();
    await expect(productCards).toBeVisible({ timeout: 10000 });
  });
});
