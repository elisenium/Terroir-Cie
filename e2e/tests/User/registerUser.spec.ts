import { test, expect } from '@playwright/test';
import { registerWith, goFromHomePageToRegisterPage } from '../helper';
import { faker } from '@faker-js/faker';

test.describe('Register', () => {
  test.beforeEach(async ({ page }) => {
    goFromHomePageToRegisterPage(page);
  });

  test('TC1.1: should not register a new user when email is already used', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = 'customer@example.com';
    const password = 'Azerty123!';
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page.locator('text=Cet email est déjà utilisé')).toBeVisible({
      timeout: 30000,
    });

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC2.1: should not register a new user when the password and confirmPassword do not match', async ({
    page,
  }) => {
    const civility = '';
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = 'Azerty123!';
    const confirmPassword = faker.internet.password();

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(
      page.locator('text=Les mots de passe ne correspondent pas'),
    ).toBeVisible({
      timeout: 30000,
    });

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.1: should not register a new user when gender input is not provided', async ({
    page,
  }) => {
    const civility = '';
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = 'Azerty123!';
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.2: should not register a new user when lastName input is not provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = '';
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = 'Azerty123!';
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.3: should not register a new user when firstName input is not provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = '';
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = faker.internet.password();
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.4: should not register a new user when street input is not provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = '';
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = faker.internet.password();
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.5: should not register a new user when number input is not provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = '';
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = faker.internet.password();
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.6: should not register a new user when postalCode input is not provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = '';
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = faker.internet.password();
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.7: should not register a new user when municipality input is not provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = '';
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = faker.internet.password();
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.8: should not register a new user when phone input is not provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = '';
    const email = faker.internet.email();
    const password = faker.internet.password();
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.9: should not register a new user when email input is not provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = '';
    const password = faker.internet.password();
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.10: should not register a new user when password input is not provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = '';
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC3.11: should not register a new user when confirmPassword input is not provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = faker.internet.password();
    const confirmPassword = '';

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/register', { timeout: 30000 });
  });

  test('TC4.1: shoud register a new user when valid inputs are provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = 'Azerty123!';
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/login', { timeout: 30000 });
  });

  test('TC4.2: shoud register a new user when all the required inputs are provided', async ({
    page,
  }) => {
    const civility = faker.helpers.arrayElement(['M', 'F']);
    const lastName = faker.person.lastName();
    const firstName = faker.person.firstName();
    const street = faker.location.street();
    const number = faker.location.buildingNumber();
    const poBox = '4';
    const postalCode = faker.location.zipCode();
    const municipality = faker.location.city();
    const country = faker.location.country();
    const phone = faker.phone.number();
    const email = faker.internet.email();
    const password = 'Azerty123!';
    const confirmPassword = password;

    await registerWith(
      page,
      civility,
      lastName,
      firstName,
      street,
      number,
      poBox,
      postalCode,
      municipality,
      country,
      phone,
      email,
      password,
      confirmPassword,
    );

    await expect(page).toHaveURL('/login', { timeout: 30000 });
  });
});
