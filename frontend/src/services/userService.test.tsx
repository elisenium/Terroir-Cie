import { vi, describe, it, expect, afterEach, test } from 'vitest';
import { fetchUserDetails, changePassword } from './userService';
// import { UserDetails } from '../types';

globalThis.fetch = vi.fn();

describe('userService', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });
  describe('changePassword', () => {
    it('should change the password successfully', async () => {
      const token = 'valid-token';
      const oldPassword = 'oldPassword123';
      const newPassword = 'newPassword123';
      const confirmPassword = 'newPassword123';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await expect(
        changePassword(token, oldPassword, newPassword, confirmPassword),
      ).resolves.not.toThrow();

      expect(fetch).toHaveBeenCalledWith('/api/users/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify({ oldPassword, newPassword, confirmPassword }),
      });
    });

    it('should throw an error if the response is not ok', async () => {
      const token = 'invalid-token';
      const oldPassword = 'oldPassword123';
      const newPassword = 'newPassword123';
      const confirmPassword = 'newPassword123';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        text: async () =>
          'Erreur lors de la modification du mot de passe : 400 Bad Request',
      } as Response);

      await expect(
        changePassword(token, oldPassword, newPassword, confirmPassword),
      ).rejects.toThrow(
        'Erreur lors de la modification du mot de passe : 400 Bad Request',
      );
    });
  });

  describe('fetchUserDetails', () => {
    /*  test('should fetch user details and return a Producer object if the user is a producer', async () => {
      const token = 'valid-token';
      const mockProducer: Producer = {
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
        email: 'producer@example.com',
        role: 'PRODUCER',
        registrationDate: '2025-04-04',
        companyName: 'Producer Company',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          user: { ...mockProducer, role: 'PRODUCER' },
          producer: { companyName: 'Producer Company' },
        }),
      } as Response);

      const result = await fetchUserDetails();

      expect(fetch).toHaveBeenCalledWith('/api/users/details', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token,
        },
      });
      expect(result).toEqual(mockProducer);
    });*/

    /* test('should fetch user details and return a UserDetails object if the user is neither a producer nor a manager', async () => {
      const token = 'valid-token';
      const mockUserDetails: UserDetails = {
        userId: 3,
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
        email: 'user@example.com',
        role: 'CUSTOMER',
        registrationDate: '2025-04-04',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockUserDetails,
      } as Response);

      const result = await fetchUserDetails();

      expect(fetch).toHaveBeenCalledWith('/api/users/details', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token,
        },
      });
      expect(result).toEqual(mockUserDetails);
    });*/

    test('should throw an error if the response is not ok', async () => {
      // const token = 'invalid-token';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
      } as Response);

      await expect(fetchUserDetails()).rejects.toThrow(
        'Erreur lors de la récupération des informations utilisateur : 403 Forbidden',
      );
    });
  });
});
