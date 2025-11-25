/**
 * Format a phone number with spaces.
 * Example: "+32474568932" -> "+32 474 56 89 32"
 *
 * @param {string} phone - The phone number to format.
 * @return {string} The formatted phone number with spaces.
 */
export const formatPhoneNumberWithSpaces = (phone: string): string => {
  const cleaned = phone.replace(/(?!^\+)\D/g, ''); // Remove non-digit characters except '+'
  const match = cleaned.match(/^(\+\d{1,3})?(\d{3})(\d{2})(\d{2})(\d{2})$/);

  if (match) {
    return [match[1], match[2], match[3], match[4], match[5]]
      .filter(Boolean)
      .join(' ');
  }

  return phone; // Return original if format doesn't match
};

/**
 * Remove the leading zero from a phone number for specific countries.
 *
 * @param {string} phone - The phone number to process.
 * @param {string} country - The country to check for leading zero rules.
 * @return {string} The phone number without the leading zero if applicable.
 */
export const removeLeadingZero = (phone: string, country: string): string => {
  const countriesWithLeadingZero = [
    'Belgique',
    'France',
    'Italie',
    'Espagne',
    'Allemagne',
    'Suisse',
    'Autriche',
    'Pays-Bas',
    'Luxembourg',
  ];

  if (countriesWithLeadingZero.includes(country)) {
    return phone.replace(/^0/, '');
  }
  return phone;
};

/**
 * Removes all characters from the input string except for letters, accented letters, spaces, and dashes.
 *
 * @param {string} input - The input string to sanitize.
 * @return {string} - The sanitized string containing only letters, accented letters, spaces, and dashes.
 */
export const onlyAllowLettersAndDashes = (input: string): string => {
  return input.replace(/[^a-zA-Z\u00C0-\u017F\s-]/g, '');
};

/**
 * Removes all non-numeric characters from the input string, leaving only digits.
 *
 * @param {string} input - The input string to sanitize.
 * @return {string} - The sanitized string containing only numeric characters.
 */
export const onlyAllowNumbers = (input: string): string => {
  return input.replace(/\D/g, ''); // Removes everything except digits
};

/**
 * Sanitizes a postal code by converting it to uppercase and removing invalid characters.
 * Allows uppercase letters, digits, spaces, and dashes. Optionally truncates the postal code to a specified maximum length.
 *
 * @param {string} postalCode - The postal code to sanitize.
 * @param {number} [maxLength] - (Optional) The maximum length of the postal code.
 * @return {string} - The sanitized postal code.
 */
export const sanitizePostalCode = (
  postalCode: string,
  maxLength?: number,
): string => {
  let sanitized = postalCode.toUpperCase().replace(/[^A-Z0-9\s-]/g, ''); // Allows uppercase letters, digits, spaces, and dashes
  if (maxLength && sanitized.length > maxLength) {
    sanitized = sanitized.slice(0, maxLength); // Truncate to maxLength
  }
  return sanitized;
};

/**
 * Removes all characters from the input string except for letters (uppercase and lowercase) and digits.
 *
 * @param {string} input - The input string to sanitize.
 * @return {string} - The sanitized string containing only letters and digits.
 */
export const onlyAllowNumbersAndLetters = (input: string): string => {
  return input.replace(/[^a-zA-Z0-9]/g, '');
};

/**
 * Validates a password based on specific criteria and returns a list of error messages
 * for any validation rules that are not met.
 *
 * @param {string} password - The password string to validate.
 * @return {string[]} An array of error messages indicating which validation rules were violated.
 *
 * Validation rules:
 * - The password must be at least 8 characters long.
 * - The password must contain at least one uppercase letter.
 * - The password must contain at least one lowercase letter.
 * - The password must contain at least one numeric digit.
 * - The password must contain at least one special character.
 */
export const validatePassword = (password: string): string[] => {
  const errors: string[] = [];
  if (password.length < 8) {
    errors.push('Le mot de passe doit contenir au moins 8 caractères.');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une majuscule.');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une minuscule.');
  }
  if (!/\d/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins un chiffre.');
  }
  if (!/[!"#$%&'()*+,-./:;<=>?@[\]^_`{|}~]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins un caractère spécial.');
  }
  return errors;
};

/**
 * Translates a reservation status from English to French.
 *
 * This function takes a status in English (e.g., "TO_RETRIEVE") and returns
 * its corresponding translation in French (e.g., "À récupérer").
 * If the status is not found in the translations, the function returns the original status.
 *
 * @param {string} status - The reservation status in English to translate.
 * @return {string} - The translated status in French, or the original status if no translation is found.
 *
 * Supported statuses:
 * - "TO_RETRIEVE" -> "À récupérer"
 * - "RETRIEVED" -> "Récupérée"
 * - "CANCELLED" -> "Annulée"
 * - "ABANDONED" -> "Abandonnée"
 */
export const translateStatus = (status: string): string => {
  const statusTranslations: { [key: string]: string } = {
    TO_RETRIEVE: 'À récupérer',
    RETRIEVED: 'Récupérée',
    CANCELLED: 'Annulée',
    ABANDONED: 'Abandonnée',
    DENIED: 'Refusé',
    ACCEPTED: 'Accepté',
    DELISTED: 'Délisté',
    PENDING: 'En attente',
  };

  return statusTranslations[status] || status;
};

/**
 * Fetches data using the provided service function, optionally sorts it using a custom sorting function,
 * and updates the state with the resulting data.
 *
 * @template T - The type of the data being fetched.
 * @param {() => Promise<T[]>} fetchService - A function that fetches the data and returns a promise resolving to an array of type `T`.
 * @param {React.Dispatch<React.SetStateAction<T[]>>} setState - A React state setter function to update the state with the fetched data.
 * @param {(a: T, b: T) => number} [sortFn] - (Optional) A custom sorting function to sort the fetched data. If not provided, the data will not be sorted.
 * @returns {Promise<void>} A promise that resolves when the data is fetched, sorted (if applicable), and the state is updated.
 *
 * @example
 * // Example usage:
 * const fetchProducts = async () => {
 *   await fetchAndSetData(fetchProductsService, setProducts, (a, b) => a.name.localeCompare(b.name));
 * };
 */

export const fetchAndSetData = async <T>(
  fetchService: () => Promise<T[]>,
  setState: React.Dispatch<React.SetStateAction<T[]>>,
  sortFn?: (a: T, b: T) => number,
) => {
  try {
    const data = await fetchService();
    const sortedData = sortFn ? data.sort(sortFn) : data;
    setState(sortedData);
  } catch (error) {
    console.error('Error fetching data:', error);
  }
};

/**
 * Normalizes a given string for search purposes by performing the following transformations:
 * - Decomposes accented characters into their base form (e.g., "é" becomes "e").
 * - Removes all diacritical marks (e.g., "ç" becomes "c").
 * - Replaces occurrences of "œ" and "Œ" with "oe" for consistency.
 * - Converts the entire string to lowercase to enable case-insensitive comparisons.
 *
 * @param {string} text - The input string to normalize.
 * @return {string} The normalized string, ready for search or comparison.
 */
export const normalizeSearch = (text: string): string => {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'oe')
    .toLowerCase();
};

/**
 * Normalizes a given string for search purposes by performing the following transformations:
 * - Decomposes accented characters into their base form (e.g., "é" becomes "e").
 * - Removes all diacritical marks (e.g., "ç" becomes "c").
 * - Replaces occurrences of "œ" and "Œ" with "oe" for consistency.
 * - Converts the entire string to lowercase to enable case-insensitive comparisons.
 * - Removes file extensions (e.g., ".jpg", ".png").
 * - Removes all non-alphanumeric characters (e.g., spaces, dashes, underscores).
 *
 * @param {string} text - The input string to normalize.
 * @return {string} The normalized string, ready for search or comparison.
 */
export const normalizeSearchV2 = (text: string): string => {
  return text
    .trim()
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[éèêë]/g, 'e')
    .replace(/[àâä]/g, 'a')
    .replace(/[ïî]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/[ùûü]/g, 'u')
    .replace(/[ÿ]/g, 'y')
    .replace(/[ç]/g, 'c')
    .replace(/[^a-z0-9]/g, '');
};
