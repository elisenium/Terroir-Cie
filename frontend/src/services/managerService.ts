import { Manager, Producer } from '../types';

/**
 * Enregistre un nouveau gestionnaire (manager).
 * @param {string} token - Le token d'authentification.
 * @param {Manager} newManager - Les informations du nouveau gestionnaire.
 * @return {Promise<void>} Le gestionnaire créé.
 */
export const registerManager = async (
  token: string,
  newManager: Manager,
): Promise<void> => {
  const response = await fetch('/api/auths/register/manager', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `${token}`,
    },
    body: JSON.stringify(newManager),
  });

  if (!response.ok) {
    throw new Error(
      `Erreur lors de l'enregistrement du gestionnaire : ${response.status} ${response.statusText}`,
    );
  }

  return response.json();
};

/**
 * Enregistre un nouveau producteur (producer).
 * @param {string} token - Le token d'authentification.
 * @param {Producer} newProducer - Les informations du nouveau producteur.
 * @return {Promise<void>} Le producteur créé.
 */
export const registerProducer = async (
  token: string,
  newProducer: Producer,
): Promise<void> => {
  const response = await fetch('/api/auths/register/producer', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `${token}`,
    },
    body: JSON.stringify(newProducer),
  });

  if (!response.ok) {
    throw new Error(
      `Erreur lors de l'enregistrement du producteur : ${response.status} ${response.statusText}`,
    );
  }

  return response.json();
};

/**
 * Génère un code bénévole pour un gestionnaire.
 * @param {string} token - Le token d'authentification.
 * @param {string} email - L'email du gestionnaire.
 * @return {Promise<string>} Le code bénévole généré.
 */
export const generateRandomCode = async (
  token: string,
  email: string,
): Promise<string> => {
  const response = await fetch('/api/auths/generate-volunteer-code', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `${token}`,
    },
    body: JSON.stringify(email),
  });

  if (!response.ok) {
    throw new Error(
      `Erreur lors de la génération du code bénévole : ${response.status} ${response.statusText}`,
    );
  }

  return response.text();
};
