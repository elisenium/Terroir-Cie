import { AuthenticatedUser, MaybeAuthenticatedUser } from '../types';

const storeAuthenticatedUser = (
  authenticatedUser: AuthenticatedUser,
  rememberMe: boolean,
) => {
  const storage = rememberMe ? localStorage : sessionStorage;

  storage.setItem('authenticatedUser', JSON.stringify(authenticatedUser));
  storage.setItem('token', authenticatedUser.token);
};

const getAuthenticatedUser = (): MaybeAuthenticatedUser => {
  const authenticatedUser =
    localStorage.getItem('authenticatedUser') ||
    sessionStorage.getItem('authenticatedUser');

  if (!authenticatedUser) return undefined;

  return JSON.parse(authenticatedUser);
};

const clearAuthenticatedUser = () => {
  localStorage.removeItem('authenticatedUser');
  localStorage.removeItem('token');
  sessionStorage.removeItem('authenticatedUser');
  sessionStorage.removeItem('token');
};

export { storeAuthenticatedUser, getAuthenticatedUser, clearAuthenticatedUser };
