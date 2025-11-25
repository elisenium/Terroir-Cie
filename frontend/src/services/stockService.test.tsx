import { vi, describe, test, expect, afterEach } from 'vitest';
import {
  fetchStockByBatchId,
  fetchStocks,
  updateStockQuantity,
  registerOpenSale,
} from './stockService';
import { Stock } from '../types';

globalThis.fetch = vi.fn();

describe('stockService', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('fetchStockByBatchId', () => {
    test('should fetch stocks by batch ID and return the list of stocks', async () => {
      const mockStocks: Stock[] = [
        {
          stockId: 1,
          batch: {
            batchId: 1,
            product: {
              productId: 1,
              name: 'Produit A',
              type: { productTypeId: 1, label: 'Type 1' },
              description: 'Description du produit A',
              unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
            },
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
              email: 'john.doe@example.com',
              role: 'producer',
              registrationDate: '2025-01-01',
              companyName: 'Company A',
            },
            status: 'ACCEPTED',
            unitPrice: 10.5,
            proposalDate: '2025-01-01',
            availabilityDate: '2025-01-15',
            deliveryDate: '2025-01-20',
            photo: { photoId: 1, path: '/images/photo1.png' },
            quantity: 100,
          },
          availableQuantity: 100,
          reservedQuantity: 10,
          quantitySold: 50,
          quantityWithdrawn: 5,
        },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockStocks,
      } as Response);

      const result = await fetchStockByBatchId(1);

      expect(fetch).toHaveBeenCalledWith('/api/stocks/1', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockStocks);
    });

    test('should throw an error if the response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as Response);

      await expect(fetchStockByBatchId(1)).rejects.toThrow(
        'fetch error : 404 : Not Found',
      );
    });
  });

  describe('fetchStocks', () => {
    test('should fetch all stocks and return the list of stocks', async () => {
      const mockStocks: Stock[] = [
        {
          stockId: 1,
          batch: {
            batchId: 1,
            product: {
              productId: 1,
              name: 'Produit A',
              type: { productTypeId: 1, label: 'Type 1' },
              description: 'Description du produit A',
              unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
            },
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
              email: 'john.doe@example.com',
              role: 'producer',
              registrationDate: '2025-01-01',
              companyName: 'Company A',
            },
            status: 'ACCEPTED',
            unitPrice: 10.5,
            proposalDate: '2025-01-01',
            availabilityDate: '2025-01-15',
            deliveryDate: '2025-01-20',
            photo: { photoId: 1, path: '/images/photo1.png' },
            quantity: 100,
          },
          availableQuantity: 100,
          reservedQuantity: 10,
          quantitySold: 50,
          quantityWithdrawn: 5,
        },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockStocks,
      } as Response);

      const result = await fetchStocks();

      expect(fetch).toHaveBeenCalledWith('/api/stocks', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockStocks);
    });

    test('should throw an error if the response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(fetchStocks()).rejects.toThrow(
        'fetch error : 500 : Internal Server Error',
      );
    });
  });

  describe('updateStockQuantity', () => {
    test('should update the stock quantity successfully', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
      } as Response);

      await updateStockQuantity(1, 50);

      expect(fetch).toHaveBeenCalledWith(
        '/api/stocks/1/quantity?quantityToWithdrawn=50',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
    });

    test('should throw an error if the response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
      } as Response);

      await expect(updateStockQuantity(1, 50)).rejects.toThrow(
        'Erreur lors de la mise à jour de la quantité : 400 Bad Request',
      );
    });
  });

  describe('registerOpenSale', () => {
    test('should register an open sale successfully', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
      } as Response);

      await registerOpenSale(1, 10);

      expect(fetch).toHaveBeenCalledWith(
        '/api/stocks/openSale?batchId=1&quantity=10',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
    });

    test('should throw an error if the batch is not found (404)', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as Response);

      await expect(registerOpenSale(1, 10)).rejects.toThrow('Batch not found');

      expect(fetch).toHaveBeenCalledWith(
        '/api/stocks/openSale?batchId=1&quantity=10',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
    });

    test('should throw an error if the quantity is invalid (400)', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
      } as Response);

      await expect(registerOpenSale(1, -5)).rejects.toThrow('Invalid quantity');

      expect(fetch).toHaveBeenCalledWith(
        '/api/stocks/openSale?batchId=1&quantity=-5',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
    });

    test('should throw a generic error for other response statuses', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(registerOpenSale(1, 10)).rejects.toThrow(
        "Erreur lors de l'enregistrement de la vente libre",
      );

      expect(fetch).toHaveBeenCalledWith(
        '/api/stocks/openSale?batchId=1&quantity=10',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
    });
  });
});
