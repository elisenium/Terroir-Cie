import { vi, describe, expect, afterEach, test } from 'vitest';
import { registerUser, loginUser, fetchUserDetails } from './authService';
import { User, UserLogin, AuthenticatedUser } from '../types';

globalThis.fetch = vi.fn();

describe('authService', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('registerUser', () => {
    test('should register a new user and return the authenticated user', async () => {
      const mockUser: User = {
        email: 'testuser@example.com',
        password: 'password123',
        gender: 'M',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          street: '123 Main St',
          number: '1',
          postalCode: '12345',
          municipality: 'City',
          country: 'Country',
        },
        phone: '123456789',
        role: 'CUSTOMER',
        registrationDate: '2025-04-04',
      };
      const mockResponse: AuthenticatedUser = {
        id: 1,
        token: 'abc123',
        email: 'testuser@example.com',
        rememberMe: false,
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await registerUser(mockUser);

      expect(fetch).toHaveBeenCalledWith('/api/auths/register', {
        method: 'POST',
        body: JSON.stringify(mockUser),
        headers: { 'Content-Type': 'application/json' },
      });
      expect(result).toEqual(mockResponse);
    });

    test('should throw an error if the response is not ok', async () => {
      const mockUser: User = {
        email: 'testuser@example.com',
        password: 'password123',
        gender: 'M',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          street: '123 Main St',
          number: '1',
          postalCode: '12345',
          municipality: 'City',
          country: 'Country',
        },
        phone: '123456789',
        role: 'CUSTOMER',
        registrationDate: '2025-04-04',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
      } as Response);

      await expect(registerUser(mockUser)).rejects.toThrow(
        'fetch error : 400 : Bad Request',
      );
    });
  });

  describe('loginUser', () => {
    test('should log in a user and return the authenticated user', async () => {
      const mockUser: UserLogin = {
        email: 'testuser@example.com',
        password: 'password123',
      };
      const mockResponse: AuthenticatedUser = {
        id: 1,
        token: 'abc123',
        email: 'testuser@example.com',
        rememberMe: true,
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await loginUser(mockUser);

      expect(fetch).toHaveBeenCalledWith('/api/auths/login', {
        method: 'POST',
        body: JSON.stringify(mockUser),
        headers: { 'Content-Type': 'application/json' },
      });
      expect(result).toEqual(mockResponse);
    });

    test('should throw an error if the response is not ok', async () => {
      const mockUser: UserLogin = {
        email: 'testuser@example.com',
        password: 'password123',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
      } as Response);

      await expect(loginUser(mockUser)).rejects.toThrow(
        'fetch error : 401 : Unauthorized',
      );
    });
  });

  describe('fetchUserDetails', () => {
    test('should fetch user details and return the user object', async () => {
      const mockUser: User = {
        userId: 1,
        gender: 'M',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          street: '123 Main St',
          number: '1',
          postalCode: '12345',
          municipality: 'City',
          country: 'Country',
        },
        phone: '123456789',
        email: 'testuser@example.com',
        password: 'password123',
        role: 'CUSTOMER',
        registrationDate: '2025-04-04',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      } as Response);

      const result = await fetchUserDetails();

      expect(fetch).toHaveBeenCalledWith('/api/users/details', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockUser);
    });

    test('should throw an error if the response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
      } as Response);

      await expect(fetchUserDetails()).rejects.toThrow(
        'Failed to fetch user details: 403',
      );
    });
  });
});
