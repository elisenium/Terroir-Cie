import { User, UserLogin, AuthenticatedUser } from '../types';
import { getAuthenticatedUser } from '../utils/session';

/**
 * Registers a new user.
 * @param {User} newUser - The user data to register.
 * @return {Promise<User>} The created user.
 */
export const registerUser = async (
  newUser: User,
): Promise<AuthenticatedUser> => {
  const options = {
    method: 'POST',
    body: JSON.stringify(newUser),
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = await fetch('/api/auths/register', options);

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }
  return response.json();
};

/**
 * Logs in a user.
 * @param {UserLogin} user - The user credentials.
 * @param {boolean} rememberMe - Whether to remember the user in localStorage.
 * @return {Promise<AuthenticatedUser>} The authenticated user.
 */
export const loginUser = async (
  user: UserLogin,
): Promise<AuthenticatedUser> => {
  const options = {
    method: 'POST',
    body: JSON.stringify(user),
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = await fetch('/api/auths/login', options);

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  const authenticatedUser: AuthenticatedUser = await response.json();
  return authenticatedUser;
};

export const fetchUserDetails = async (): Promise<User> => {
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
    throw new Error(`Failed to fetch user details: ${response.status}`);
  }

  const user: User = await response.json();
  return user;
};
