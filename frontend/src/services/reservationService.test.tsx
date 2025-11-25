import { vi, describe, it, expect, afterEach, beforeEach } from 'vitest';
import {
  fetchClientReservations,
  fetchReservationDetails,
  addReservation,
  addReservationLine,
  updateReservationStatus,
} from './reservationService';
import { getAuthenticatedUser } from '../utils/session';
import { Reservation, ReservationLine } from '../types';

vi.mock('../utils/session', () => ({
  getAuthenticatedUser: vi.fn(),
}));

globalThis.fetch = vi.fn();

describe('reservationService', () => {
  const mockToken = 'mockToken';
  const mockAuthenticatedUser = {
    id: 1,
    email: 'customer@example.com',
    token: mockToken,
    rememberMe: true,
  };

  beforeEach(() => {
    vi.mocked(getAuthenticatedUser).mockReturnValue(mockAuthenticatedUser);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('addReservation', () => {
    it('should add a reservation and return the created reservation', async () => {
      const customerId = 1;
      const retrievalDate = '2025-04-10';
      const mockReservation: Reservation = {
        reservationNum: 1,
        customer: {
          userId: customerId,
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
          email: 'customer@example.com',
          password: 'password123',
          role: 'CUSTOMER',
          registrationDate: '2025-04-04',
        },
        retrievalDate,
        reservationDate: '2025-04-01',
        status: 'TO_RETRIEVE',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockReservation,
      } as Response);

      const result = await addReservation(customerId, retrievalDate);

      expect(fetch).toHaveBeenCalledWith('/api/reservations', {
        method: 'POST',
        headers: {
          Authorization: `${mockToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerId,
          retrievalDate,
        }),
      });
      expect(result).toEqual(mockReservation);
    });

    it('should throw an error if the response is not ok', async () => {
      const customerId = 1;
      const retrievalDate = '2025-04-10';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
      } as Response);

      await expect(addReservation(customerId, retrievalDate)).rejects.toThrow(
        'fetch error : 400 : Bad Request',
      );
    });
  });

  describe('addReservationLine', () => {
    it('should add a reservation line and return the created reservation line', async () => {
      const batchId = 1;
      const reservationNum = 1;
      const quantity = 5;
      const mockReservationLine: ReservationLine = {
        batch: {
          batchId,
          product: {
            productId: 1,
            name: 'Product 1',
            type: { productTypeId: 1, label: 'Type 1' },
            description: 'Description 1',
            unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
          },
          quantity,
          producer: {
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
            companyName: 'Company Test',
          },
          status: 'PENDING',
          unitPrice: 10.5,
          proposalDate: '2025-04-01',
          availabilityDate: '2025-04-10',
          deliveryDate: '2025-04-15',
          manager: {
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
            email: 'manager@example.com',
            role: 'MANAGER',
            registrationDate: '2025-03-01',
          },
          photo: {
            photoId: 1,
            path: '/images/product1.jpg',
          },
        },
        quantity,
        reservation: {
          reservationNum,
          customer: {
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
            email: 'customer@example.com',
            password: 'password123',
            role: 'CUSTOMER',
            registrationDate: '2025-04-04',
          },
          retrievalDate: '2025-04-10',
          reservationDate: '2025-04-01',
          status: 'TO_RETRIEVE',
        },
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockReservationLine,
      } as Response);

      const result = await addReservationLine(
        batchId,
        reservationNum,
        quantity,
      );

      expect(fetch).toHaveBeenCalledWith('/api/reservations/add-line', {
        method: 'POST',
        headers: {
          Authorization: `${mockToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          batchId,
          reservationNum,
          quantity,
        }),
      });
      expect(result).toEqual(mockReservationLine);
    });

    it('should throw an error if the response is not ok', async () => {
      const batchId = 1;
      const reservationNum = 1;
      const quantity = 5;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
      } as Response);

      await expect(
        addReservationLine(batchId, reservationNum, quantity),
      ).rejects.toThrow('fetch error : 403 : Forbidden');
    });
  });

  describe('fetchClientReservations', () => {
    it('should fetch reservations for authenticated customer and return the list of reservations', async () => {
      const mockReservations: Reservation[] = [
        {
          reservationNum: 1,
          customer: {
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
            email: 'customer@example.com',
            password: 'password123',
            role: 'CUSTOMER',
            registrationDate: '2025-04-04',
          },
          retrievalDate: '2025-04-10',
          reservationDate: '2025-04-01',
          status: 'TO_RETRIEVE',
        },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockReservations,
      } as Response);

      const result = await fetchClientReservations(1);

      expect(fetch).toHaveBeenCalledWith('/api/reservations/client?id=1', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'mockToken',
        },
      });
      expect(result).toEqual(mockReservations);
    });

    it('should throw an error if the user is not authenticated', async () => {
      vi.mocked(getAuthenticatedUser).mockReturnValueOnce(undefined);

      await expect(fetchClientReservations(1)).rejects.toThrow(
        'Utilisateur non authentifié.',
      );
    });

    it('should throw an error if the response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(fetchClientReservations(1)).rejects.toThrow(
        'Erreur lors de la récupération des réservations : 500 Internal Server Error',
      );
    });
  });

  describe('fetchReservationDetails', () => {
    it('should fetch reservation details and return the list of reservation lines', async () => {
      const mockReservationLines: ReservationLine[] = [
        {
          batch: {
            batchId: 1,
            product: {
              productId: 1,
              name: 'Product 1',
              type: { productTypeId: 1, label: 'Type 1' },
              description: 'Description 1',
              unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
            },
            quantity: 10,
            producer: {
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
              companyName: 'Company Test',
            },
            status: 'PENDING',
            unitPrice: 10.5,
            proposalDate: '2025-04-01',
            availabilityDate: '2025-04-10',
            deliveryDate: '2025-04-15',
            manager: undefined,
            photo: { photoId: 1, path: '/images/product1.jpg' },
          },
          quantity: 5,
          reservation: {
            reservationNum: 1,
            customer: {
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
              email: 'customer@example.com',
              password: 'password123',
              role: 'CUSTOMER',
              registrationDate: '2025-04-04',
            },
            retrievalDate: '2025-04-10',
            reservationDate: '2025-04-01',
            status: 'TO_RETRIEVE',
          },
        },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockReservationLines,
      } as Response);

      const result = await fetchReservationDetails(1);

      expect(fetch).toHaveBeenCalledWith('/api/reservations/1/lines', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockReservationLines);
    });

    it('should throw an error if the response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as Response);

      await expect(fetchReservationDetails(1)).rejects.toThrow(
        'Erreur lors de la récupération des détails de la réservation : 404 Not Found',
      );
    });
  });

  describe('updateReservationStatus', () => {
    it('should update the reservation status successfully', async () => {
      const reservationNum = 1;
      const newStatus = 'CANCELLED';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await updateReservationStatus(reservationNum, newStatus, mockToken);

      expect(fetch).toHaveBeenCalledWith(
        `/api/reservations/${reservationNum}/status?newStatus=${newStatus}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'mockToken',
          },
        },
      );
    });

    it('should throw an error if the user is not authenticated', async () => {
      await expect(updateReservationStatus(1, 'CANCELLED', '')).rejects.toThrow(
        'Utilisateur non authentifié.',
      );
    });

    it('should throw an error if the response is not ok', async () => {
      const reservationNum = 1;
      const newStatus = 'CANCELLED';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
      } as Response);

      await expect(
        updateReservationStatus(reservationNum, newStatus, mockToken),
      ).rejects.toThrow(
        'Erreur lors de la mise à jour du statut : 403 Forbidden',
      );
    });
  });
});
