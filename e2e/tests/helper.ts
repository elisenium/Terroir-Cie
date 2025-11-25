import { faker } from '@faker-js/faker';
import { Page, expect } from '@playwright/test';

const goFromHomePageToRegisterPage = async (page: Page) => {
  await page.goto('/', { timeout: 30000 });
  await page.getByText("S'inscrire").click();
  await expect(page).toHaveURL('/register', { timeout: 30000 });
};

const registerWith = async (
  page: Page,
  gender: string,
  lastName: string,
  firstName: string,
  street: string,
  number: string,
  poBox: string,
  postalCode: string,
  municipality: string,
  country: string,
  phone: string,
  email: string,
  password: string,
  confirmPassword: string,
) => {
  if (gender) {
    await page.locator(`input[name="gender"][value="${gender}"]`).check();
  }
  await page.locator('input[name="lastName"]').fill(lastName); // Name
  await page.locator('input[name="firstName"]').fill(firstName); // First name
  await page.locator('input[name="street"]').fill(street); // Street
  await page.locator('input[name="number"]').fill(number); // Street number
  await page.locator('input[name="poBox"]').fill(poBox); // PO Box
  await page.locator('input[name="postalCode"]').fill(postalCode); // Postal code
  await page.locator('input[name="municipality"]').fill(municipality); // Municipality
  await page.locator('input[id="country"]').fill(country); // Country
  await page.locator('input[name="phone"]').fill(phone); // Phone number
  await page.locator('input[name="email"]').fill(email); // Email address
  await page.locator('input[name="password"]').fill(password); // Password
  await page.locator('input[name="confirmPassword"]').fill(confirmPassword); // Password confirmation

  await page.getByRole('button', { name: 'Confirmer' }).click();
};

const goFromHomePageToLoginPage = async (page: Page) => {
  await page.goto('/');
  await page.getByText('Se connecter').click();
  await expect(page).toHaveURL('/login', { timeout: 30000 });
};

const loginWith = async (
  page: Page,
  email: string,
  password: string,
  rememberMe: boolean = false,
) => {
  await page.goto('/login', { timeout: 30000 });
  await page.locator('input[name="email"]').fill(email); // Email address
  await page.locator('input[name="password"]').fill(password); // Password
  if (rememberMe == true) {
    await page.getByLabel('Rester connecté(e)').check();
  }
  await page.getByRole('button', { name: 'Confirmer' }).click();
};

const goFromLoginPageToHomePage = async (page: Page) => {
  await page.goto('/login', { timeout: 30000 });
  await page.getByText("S'inscrire").click();
  await expect(page).toHaveURL('/', { timeout: 30000 });
};

const goFromRegisterPageToLoginPage = async (page: Page) => {
  await page.goto('/register');
  await page.getByText("S'inscrire").click();
  await expect(page).toHaveURL('/login', { timeout: 30000 });
};

const goFromHomePageToProfilePage = async (page: Page) => {
  await page.goto('/', { timeout: 30000 });
  await page.getByText('Mon compte').click();
  await expect(page).toHaveURL('/account', { timeout: 30000 });
};

const generateUserData = () => {
  return {
    role: 'CUSTOMER',
    civility: faker.helpers.arrayElement(['M', 'F']),
    lastName: faker.person.lastName(),
    firstName: faker.person.firstName(),
    street: faker.location.street(),
    number: faker.location.buildingNumber(),
    poBox: '4',
    postalCode: faker.location.zipCode(),
    municipality: faker.location.city(),
    country: faker.location.country(),
    phone: faker.phone.number(),
    email: faker.internet.email(),
    password: faker.internet.password({
      // Options for password generation
      length: 12,
      memorable: false,
      pattern: /[A-Za-z0-9!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/, // Authorized characters
      prefix: 'Aa2!', // How every password should start to fit our criterias
    }),
  };
};

const generateManagerData = () => {
  return {
    role: 'MANAGER',
    civility: faker.helpers.arrayElement(['M', 'F']),
    lastName: faker.person.lastName(),
    firstName: faker.person.firstName(),
    street: faker.location.street(),
    number: faker.location.buildingNumber(),
    poBox: '4',
    postalCode: faker.location.zipCode(),
    municipality: faker.location.city(),
    country: faker.location.country(),
    phone: faker.phone.number(),
    email: faker.internet.email(),
    password: faker.internet.password({
      // Options for password generation
      length: 12,
      memorable: false,
      pattern: /[A-Za-z0-9!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/, // Authorized characters
      prefix: 'Aa2!', // How every password should start to fit our criterias
    }),
  };
};

const generateProducerData = () => {
  return {
    role: 'PRODUCER',
    companyName: faker.company.name(),
    civility: faker.helpers.arrayElement(['M', 'F']),
    lastName: faker.person.lastName(),
    firstName: faker.person.firstName(),
    street: faker.location.street(),
    number: faker.location.buildingNumber(),
    poBox: '4',
    postalCode: faker.location.zipCode(),
    municipality: faker.location.city(),
    country: faker.location.country(),
    phone: faker.phone.number(),
    email: faker.internet.email(),
    password: faker.internet.password({
      // Options for password generation
      length: 12,
      memorable: false,
      pattern: /[A-Za-z0-9!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/, // Authorized characters
      prefix: 'Aa2!', // How every password should start to fit our criterias
    }),
  };
};

const defaultManagerData = () => {
  return {
    role: 'MANAGER',
    civility: 'M',
    lastName: 'Test',
    firstName: 'Manager',
    street: 'Rue de la Paix',
    number: '5',
    poBox: 'B',
    postalCode: '75002',
    municipality: 'Paris',
    country: 'France',
    phone: '+32 4 000 00 00',
    email: 'manager@example.com',
    password: 'Azerty123!',
  };
};

const defaultManagerData2 = () => {
  return {
    role: 'MANAGER',
    civility: 'M',
    lastName: 'Two',
    firstName: 'Manager',
    street: 'Rue de la Paix',
    number: '5',
    poBox: 'B',
    postalCode: '75002',
    municipality: 'Paris',
    country: 'France',
    phone: '065/123.457',
    email: 'manager2@example.com',
    password: 'Azerty123!',
  };
};

const defaultProducerData = () => {
  return {
    role: 'PRODUCER',
    civility: 'F',
    lastName: 'Martin',
    firstName: 'Sophie',
    street: 'Rue de la Paix',
    number: '5',
    poBox: 'B',
    postalCode: '75002',
    municipality: 'Paris',
    country: 'France',
    phone: '065/789.654',
    email: 'sophie.martin@delices.be',
    password: 'Azerty123!',
  };
};

const defaultProducerData2 = () => {
  return {
    role: 'PRODUCER',
    civility: 'M',
    lastName: 'Robert',
    firstName: 'Thomas',
    street: 'Rue de la Paix',
    number: '5',
    poBox: 'B',
    postalCode: '75002',
    municipality: 'Paris',
    country: 'France',
    phone: '071/890.345',
    email: 'thomas.robert@legumes.be',
    password: 'Azerty123!',
  };
};

const defaultUserData = () => {
  return {
    role: 'CUSTOMER',
    civility: 'F',
    lastName: 'Test',
    firstName: 'Customer',
    street: 'Rue de la Paix',
    number: '5',
    poBox: 'B',
    postalCode: '75002',
    municipality: 'Paris',
    country: 'France',
    phone: '+33 6 12 345 678',
    email: 'customer@example.com',
    password: 'Azerty123!',
  };
};

const defaultUserData2 = () => {
  return {
    role: 'CUSTOMER',
    civility: 'M',
    lastName: 'Test',
    firstName: 'Customer',
    street: 'Rue de la Paix',
    number: '5',
    poBox: 'B',
    postalCode: '75002',
    municipality: 'Paris',
    country: 'France',
    phone: '+33 7 23 456 789',
    email: 'customer1@example.com',
    password: 'Azerty123!',
  };
};

const createManagerAccount = async (
  page: Page,
  role: string,
  gender: string,
  lastName: string,
  firstName: string,
  street: string,
  number: string,
  poBox: string,
  postalCode: string,
  municipality: string,
  country: string,
  phone: string,
  email: string,
  password: string,
  confirmPassword: string,
) => {
  if (role) {
    const roleLocator = page.locator(`input[name="role"][value="${role}"]`);
    await expect(roleLocator).toBeVisible({ timeout: 10000 });
    await roleLocator.check();
  }
  if (gender) {
    const genderLocator = page.locator(
      `input[name="gender"][value="${gender}"]`,
    );
    await expect(genderLocator).toBeVisible({ timeout: 10000 });
    await genderLocator.check();
  }
  await page.locator('input[name="lastName"]').fill(lastName); // Name
  await page.locator('input[name="firstName"]').fill(firstName); // First name
  await page.locator('input[name="street"]').fill(street); // Street
  await page.locator('input[name="number"]').fill(number); // Street number
  if (poBox) {
    await page.locator('input[name="poBox"]').fill(poBox); // PO Box
  }
  await page.locator('input[name="postalCode"]').fill(postalCode); // Postal code
  await page.locator('input[name="municipality"]').fill(municipality); // Municipality
  await page.locator('input[id="country"]').fill(country); // Country
  await page.locator('input[name="phone"]').fill(phone); // Phone number
  await page.locator('input[name="email"]').fill(email); // Email address
  await page.locator('input[name="password"]').fill(password); // Password
  await page.locator('input[name="confirmPassword"]').fill(confirmPassword); // Password confirmation

  console.log('Soumission du formulaire...');
  await page.getByRole('button', { name: 'Confirmer' }).click();
};

const createProducerAccount = async (
  page: Page,
  role: string,
  companyName: string,
  gender: string,
  lastName: string,
  firstName: string,
  street: string,
  number: string,
  poBox: string,
  postalCode: string,
  municipality: string,
  country: string,
  phone: string,
  email: string,
  password: string,
  confirmPassword: string,
) => {
  if (role) {
    const roleLocator = page.locator(`input[name="role"][value="${role}"]`);
    await expect(roleLocator).toBeVisible({ timeout: 10000 });
    await roleLocator.check();
  }
  if (gender) {
    const genderLocator = page.locator(
      `input[name="gender"][value="${gender}"]`,
    );
    await expect(genderLocator).toBeVisible({ timeout: 10000 });
    await genderLocator.check();
  }
  await page.locator('input[name="companyName"]').fill(companyName); // Company Name
  await page.locator('input[name="lastName"]').fill(lastName); // Name
  await page.locator('input[name="firstName"]').fill(firstName); // First name
  await page.locator('input[name="street"]').fill(street); // Street
  await page.locator('input[name="number"]').fill(number); // Street number
  await page.locator('input[name="poBox"]').fill(poBox); // PO Box
  await page.locator('input[name="postalCode"]').fill(postalCode); // Postal code
  await page.locator('input[name="municipality"]').fill(municipality); // Municipality
  await page.locator('input[id="country"]').fill(country); // Country
  await page.locator('input[name="phone"]').fill(phone); // Phone number
  await page.locator('input[name="email"]').fill(email); // Email address
  await page.locator('input[name="password"]').fill(password); // Password
  await page.locator('input[name="confirmPassword"]').fill(confirmPassword); // Password confirmation

  await page.getByRole('button', { name: 'Confirmer' }).click();
};

export async function reserveFirstAvailableProduct(page) {
  const card = page.locator('[data-testid="carousel-item"]').first();
  await card.click();

  const reserveBtn = card.getByRole('button', { name: 'Réserver' });
  await reserveBtn.click();

  const plusBtn = card.locator('[data-testid^="plus-button-"]');
  await plusBtn.click();

  const confirmBtn = card.locator('[data-testid^="confirm-button-"]');
  await confirmBtn.click();

  await page.getByTestId('ShoppingCartCheckoutIcon').click();

  // Sélection d'une date valide si ce n'est pas déjà fait
  const finalizeBtn = page.getByRole('button', {
    name: /Finaliser ma réservation/i,
  });
  await expect(finalizeBtn).toBeVisible({ timeout: 10000 });

  // Vérifie si le champ "Date de retrait" est vide ou invalide
  const dateInput = page.locator('input[placeholder="DD-MM-YYYY"]');
  const currentValue = await dateInput.inputValue();
  if (!currentValue || currentValue.trim() === '') {
    const today = new Date();
    const nextTuesdayOrThursday = new Date(today);
    nextTuesdayOrThursday.setDate(today.getDate() + ((9 - today.getDay()) % 7)); // Prochain mardi
    const formatted = nextTuesdayOrThursday.toLocaleDateString('fr-BE'); // Format DD/MM/YYYY

    await dateInput.fill(formatted);
  }

  await finalizeBtn.click();

  // Attente du message de succès (texte partiel pour plus de flexibilité)
  await expect(page.locator('text=/Réservation.*succès/i')).toBeVisible({
    timeout: 10000,
  });
}

export {
  registerWith,
  goFromHomePageToRegisterPage,
  loginWith,
  goFromHomePageToLoginPage,
  goFromRegisterPageToLoginPage,
  goFromLoginPageToHomePage,
  goFromHomePageToProfilePage,
  generateUserData,
  generateManagerData,
  generateProducerData,
  createManagerAccount,
  createProducerAccount,
  defaultManagerData,
  defaultManagerData2,
  defaultProducerData,
  defaultProducerData2,
  defaultUserData,
  defaultUserData2,
};
