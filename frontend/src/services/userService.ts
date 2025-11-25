import { UserDetails, Producer, Manager } from '../types';
import { getAuthenticatedUser } from '../utils/session';

/**
 * Fetches the details of the authenticated user.
 * @return {Promise<User>} The user details.
 */
export const fetchUserDetails = async (): Promise<
  UserDetails | Producer | Manager
> => {
  const response = await fetch('/api/users/details', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: `${getAuthenticatedUser()?.token}`,
      }),
    },
  });

  if (!response.ok) {
    throw new Error(
      `Erreur lors de la récupération des informations utilisateur : ${response.status} ${response.statusText}`,
    );
  }

  const data = await response.json();

  if (data.user?.role === 'PRODUCER') {
    return { ...data.user, companyName: data.producer.companyName } as Producer;
  }

  if (data.user?.role === 'MANAGER') {
    return { ...data.user, createdBy: data.manager.createdBy } as Manager;
  }

  return data as UserDetails;
};

/**
 * Changes the password of the authenticated user.
 * @param {string} token - The authentication token of the user.
 * @param {string} oldPassword - The old password.
 * @param {string} newPassword - The new password.
 * @param {string} confirmPassword - The confirmation of the new password.
 * @return {Promise<void>} Resolves if the password is successfully changed.
 */
export const changePassword = async (
  token: string,
  oldPassword: string,
  newPassword: string,
  confirmPassword: string,
): Promise<void> => {
  const options = {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `${token}`,
    },
    body: JSON.stringify({ oldPassword, newPassword, confirmPassword }),
  };

  const response = await fetch('/api/users/change-password', options);

  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(
      errorMessage ||
        `Erreur lors de la modification du mot de passe : ${response.status} ${response.statusText}`,
    );
  }
};
