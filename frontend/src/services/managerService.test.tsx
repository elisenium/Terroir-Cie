import { vi, describe, it, expect, afterEach } from 'vitest';
import {
  registerManager,
  registerProducer,
  generateRandomCode,
} from './managerService';
import { Manager, Producer } from '../types';

globalThis.fetch = vi.fn();

describe('managerService', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('registerManager', () => {
    it('should register a new manager successfully', async () => {
      const token = 'valid-token';
      const mockManager: Manager = {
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
        email: 'manager@example.com',
        role: 'MANAGER',
        registrationDate: '2025-04-04',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockManager,
      } as Response);

      await expect(registerManager(token, mockManager)).resolves.not.toThrow();

      expect(fetch).toHaveBeenCalledWith('/api/auths/register/manager', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify(mockManager),
      });
    });

    it('should throw an error if the response is not ok', async () => {
      const token = 'invalid-token';
      const mockManager: Manager = {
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
        email: 'manager@example.com',
        role: 'MANAGER',
        registrationDate: '2025-04-04',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
      } as Response);

      await expect(registerManager(token, mockManager)).rejects.toThrow(
        "Erreur lors de l'enregistrement du gestionnaire : 403 Forbidden",
      );
    });
  });

  describe('registerProducer', () => {
    it('should register a new producer successfully', async () => {
      const token = 'valid-token';
      const mockProducer: Producer = {
        userId: 2,
        gender: 'F',
        lastName: 'Smith',
        firstName: 'Jane',
        address: {
          street: '456 Another St',
          number: '2',
          postalCode: '67890',
          municipality: 'Another City',
          country: 'Another Country',
        },
        phone: '987654321',
        email: 'producer@example.com',
        role: 'PRODUCER',
        registrationDate: '2025-03-01',
        companyName: 'Producer Co.',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockProducer,
      } as Response);

      await expect(
        registerProducer(token, mockProducer),
      ).resolves.not.toThrow();

      expect(fetch).toHaveBeenCalledWith('/api/auths/register/producer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify(mockProducer),
      });
    });

    it('should throw an error if the response is not ok', async () => {
      const token = 'invalid-token';
      const mockProducer: Producer = {
        userId: 2,
        gender: 'F',
        lastName: 'Smith',
        firstName: 'Jane',
        address: {
          street: '456 Another St',
          number: '2',
          postalCode: '67890',
          municipality: 'Another City',
          country: 'Another Country',
        },
        phone: '987654321',
        email: 'producer@example.com',
        role: 'PRODUCER',
        registrationDate: '2025-03-01',
        companyName: 'Producer Co.',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(registerProducer(token, mockProducer)).rejects.toThrow(
        "Erreur lors de l'enregistrement du producteur : 500 Internal Server Error",
      );
    });
  });

  describe('generateRandomCode', () => {
    it('should generate a volunteer code successfully', async () => {
      const token = 'valid-token';
      const email = 'manager@example.com';
      const mockCode = 'VOLUNTEER123';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        text: async () => mockCode,
      } as Response);

      const result = await generateRandomCode(token, email);

      expect(fetch).toHaveBeenCalledWith('/api/auths/generate-volunteer-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify(email),
      });
      expect(result).toBe(mockCode);
    });

    it('should throw an error if the response is not ok', async () => {
      const token = 'invalid-token';
      const email = 'manager@example.com';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
      } as Response);

      await expect(generateRandomCode(token, email)).rejects.toThrow(
        'Erreur lors de la génération du code bénévole : 400 Bad Request',
      );
    });
  });
});
