import { render, screen, waitFor } from '@testing-library/react';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import { UserContextProvider, UserContext } from './UserContext';
import {
  clearAuthenticatedUser,
  storeAuthenticatedUser,
} from '../utils/session';
import { useContext } from 'react';

import {
  loginUser as loginUserService,
  fetchUserDetails as fetchUserDetailsService,
} from '../services/authService';

globalThis.fetch = vi.fn();
vi.mock('../services/authService');
vi.mock('../services/authService', () => ({
  loginUser: vi.fn(),
  fetchUserDetails: vi.fn(),
}));
vi.mock('../utils/session');

describe('UserContext', () => {
  const mockUserLogin = { email: 'test@example.com', password: 'password123' };
  const mockAuthenticatedUser = {
    id: 1,
    email: mockUserLogin.email,
    token: 'validToken',
    rememberMe: true,
  };
  const mockUserDetails = {
    userId: 1,
    gender: 'Male',
    lastName: 'Doe',
    firstName: 'John',
    address: {
      street: 'Mock Street',
      number: '123',
      postalCode: '12345',
      municipality: 'Mock City',
      country: 'Mock Country',
    },
    phone: '123456789',
    email: 'mock@producer.com',
    password: 'password',
    role: 'PRODUCER',
    companyName: 'Mock Company',
    registrationDate: '2025-01-01',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        userId: 1,
        gender: 'Male',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          street: 'Mock Street',
          number: '123',
          postalCode: '12345',
          municipality: 'Mock City',
          country: 'Mock Country',
        },
        phone: '123456789',
        email: 'mock@producer.com',
        password: 'password',
        role: 'PRODUCER',
        companyName: 'Mock Company',
        registrationDate: '2025-01-01',
      }),
    });
  });

  test('provides default values', () => {
    const TestComponent = () => {
      const { authenticatedUser, userDetails, loginUser, clearUser } =
        useContext(UserContext);

      expect(authenticatedUser).toBeUndefined();
      expect(userDetails).toBeNull();
      expect(typeof loginUser).toBe('function');
      expect(typeof clearUser).toBe('function');

      return <div>Test Component</div>;
    };

    render(
      <UserContextProvider>
        <TestComponent />
      </UserContextProvider>,
    );

    expect(screen.getByText(/Test Component/i)).toBeTruthy();
  });

  test('loginUser throws an error if email or password is missing', async () => {
    const TestComponent = () => {
      const { loginUser } = useContext(UserContext);

      const handleLogin = async () => {
        try {
          await loginUser({ email: '', password: '' }, true);
        } catch (err) {
          expect(err).toEqual(
            new Error('Les champs email et password sont requis.'),
          );
        }
      };

      return <button onClick={handleLogin}>Login</button>;
    };

    render(
      <UserContextProvider>
        <TestComponent />
      </UserContextProvider>,
    );

    screen.getByText(/Login/i).click();

    await waitFor(() => {
      expect(loginUserService).not.toHaveBeenCalled();
    });
  });

  test('handles invalid credentials and clears user', async () => {
    const error = { response: { status: 401 } };
    vi.mocked(loginUserService).mockRejectedValueOnce(error);

    const TestComponent = () => {
      const { authenticatedUser, userDetails, loginUser, clearUser } =
        useContext(UserContext);

      return (
        <div>
          <button
            onClick={async () => {
              try {
                await loginUser(mockUserLogin, true);
              } catch (err) {
                clearUser();
              }
            }}
          >
            Login
          </button>
          <div>Authenticated User: {authenticatedUser?.email ?? 'null'}</div>
          <div>User Details: {userDetails?.firstName ?? 'null'}</div>
        </div>
      );
    };

    render(
      <UserContextProvider>
        <TestComponent />
      </UserContextProvider>,
    );

    screen.getByText(/Login/i).click();

    await waitFor(() => {
      expect(screen.getByText(/Authenticated User: null/i)).toBeTruthy();
      expect(screen.getByText(/User Details: null/i)).toBeTruthy();
    });

    expect(loginUserService).toHaveBeenCalledWith(mockUserLogin);
    expect(clearAuthenticatedUser).toHaveBeenCalled();
  });

  test('handles other errors and re-throws them', async () => {
    const error = new Error('Network error');
    vi.mocked(loginUserService).mockRejectedValueOnce(error);

    const TestComponent = () => {
      const { loginUser } = useContext(UserContext);

      const handleLogin = async () => {
        try {
          await loginUser(mockUserLogin, true);
        } catch (err) {
          expect(err).toEqual(error);
        }
      };

      return <button onClick={handleLogin}>Login</button>;
    };

    render(
      <UserContextProvider>
        <TestComponent />
      </UserContextProvider>,
    );

    screen.getByText(/Login/i).click();

    await waitFor(() => {
      expect(loginUserService).toHaveBeenCalledWith(mockUserLogin);
      expect(clearAuthenticatedUser).not.toHaveBeenCalled();
    });
  });

  test('loginUser handles fetchUserDetails failure correctly', async () => {
    vi.mocked(loginUserService).mockResolvedValueOnce(mockAuthenticatedUser);
    vi.mocked(fetchUserDetailsService).mockRejectedValueOnce(false);

    const TestComponent = () => {
      const { authenticatedUser, userDetails, loginUser } =
        useContext(UserContext);

      return (
        <div>
          <button
            onClick={async () => {
              try {
                await loginUser(mockUserLogin, true);
              } catch (err) {
                console.error(err);
              }
            }}
          >
            Login
          </button>
          <div>Authenticated User: {authenticatedUser?.email ?? 'null'}</div>
          <div>User Details: {userDetails?.firstName ?? 'null'}</div>
        </div>
      );
    };

    render(
      <UserContextProvider>
        <TestComponent />
      </UserContextProvider>,
    );

    screen.getByText(/Login/i).click();

    await waitFor(() => {
      expect(fetchUserDetailsService).not.toHaveBeenCalled();
    });
  });

  test('loginUser does not set authenticatedUser if login fails', async () => {
    const error = new Error('Invalid credentials');
    vi.mocked(loginUserService).mockRejectedValueOnce(error);

    const TestComponent = () => {
      const { authenticatedUser, loginUser } = useContext(UserContext);

      return (
        <div>
          <button
            onClick={async () => {
              try {
                await loginUser(mockUserLogin, true);
              } catch (err) {
                console.error(err);
              }
            }}
          >
            Login
          </button>
          <div>Authenticated User: {authenticatedUser?.email ?? 'null'}</div>
        </div>
      );
    };

    render(
      <UserContextProvider>
        <TestComponent />
      </UserContextProvider>,
    );

    screen.getByText(/Login/i).click();

    await waitFor(() => {
      expect(screen.getByText(/Authenticated User: null/i)).toBeTruthy();
    });

    expect(loginUserService).toHaveBeenCalledWith(mockUserLogin);
    expect(storeAuthenticatedUser).not.toHaveBeenCalled();
  });

  test('loginUser sets authenticatedUser after successful login', async () => {
    vi.mocked(loginUserService).mockResolvedValueOnce(mockAuthenticatedUser);
    vi.mocked(fetchUserDetailsService).mockResolvedValueOnce(mockUserDetails);

    const TestComponent = () => {
      const { authenticatedUser, loginUser } = useContext(UserContext);

      return (
        <div>
          <button
            onClick={async () => {
              await loginUser(
                { email: 'test@example.com', password: 'password123' },
                true,
              );
            }}
          >
            Login
          </button>
          <div>Authenticated User: {authenticatedUser?.email ?? 'null'}</div>
        </div>
      );
    };

    render(
      <UserContextProvider>
        <TestComponent />
      </UserContextProvider>,
    );

    screen.getByText(/Login/i).click();

    await waitFor(() => {
      expect(
        screen.getByText(/Authenticated User: test@example.com/i),
      ).toBeTruthy();
    });

    expect(loginUserService).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
    expect(storeAuthenticatedUser).toHaveBeenCalledWith(
      mockAuthenticatedUser,
      true,
    );
  });
});
