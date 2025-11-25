import { vi, describe, it, expect, afterEach, beforeEach } from 'vitest';
import {
  fetchBatches,
  fetchBatchesByProducer,
  fetchUnits,
  addBatch,
  rejectBatch,
  acceptBatch,
  receiveBatch,
  fetchPhotos,
  updatePhoto,
  delistBatch,
} from './batchService';
import { Batch, Unit, NewBatch, Photo } from '../types';
import { getAuthenticatedUser } from '../utils/session';

vi.mock('../utils/session', () => ({
  getAuthenticatedUser: vi.fn(),
}));

globalThis.fetch = vi.fn();

describe('batchService', () => {
  const mockToken = 'mockToken';
  const mockAuthenticatedUser = {
    id: 1,
    email: 'user@example.com',
    token: mockToken,
    rememberMe: true,
  };

  beforeEach(() => {
    vi.mocked(getAuthenticatedUser).mockReturnValue(mockAuthenticatedUser);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('fetchBatches', () => {
    it('should fetch all batches and return the list', async () => {
      const mockBatches: Batch[] = [
        {
          batchId: 1,
          product: {
            productId: 1,
            name: 'Product 1',
            type: { productTypeId: 1, label: 'Type 1' },
            description: 'Description of Product 1',
            unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
          },
          producer: {
            userId: 1,
            companyName: 'Producer 1',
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
          },
          status: 'PENDING',
          unitPrice: 10,
          proposalDate: '2025-04-01',
          availabilityDate: '2025-04-10',
          deliveryDate: '2025-04-15',
          manager: undefined,
          photo: { photoId: 1, path: '/images/photo1.jpg' },
          quantity: 100,
        },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBatches,
      } as Response);

      const result = await fetchBatches();

      expect(fetch).toHaveBeenCalledWith('/api/batches', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: mockToken,
        },
      });
      expect(result).toEqual(mockBatches);
    });

    it('should throw an error if the response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(fetchBatches()).rejects.toThrow(
        'fetch error : 500 : Internal Server Error',
      );
    });
  });

  describe('fetchBatchesByProducer', () => {
    it('should fetch batches by producer ID', async () => {
      const producerId = 1;
      const mockBatches: Batch[] = [
        {
          batchId: 1,
          product: {
            productId: 1,
            name: 'Product 1',
            type: { productTypeId: 1, label: 'Type 1' },
            description: 'Description of Product 1',
            unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
          },
          producer: {
            userId: 1,
            companyName: 'Producer 1',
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
          },
          status: 'PENDING',
          unitPrice: 10,
          proposalDate: '2025-04-01',
          availabilityDate: '2025-04-10',
          deliveryDate: '2025-04-15',
          manager: undefined,
          photo: { photoId: 1, path: '/images/photo1.jpg' },
          quantity: 100,
        },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBatches,
      } as Response);

      const result = await fetchBatchesByProducer(producerId);

      expect(fetch).toHaveBeenCalledWith(
        `/api/batches/producer/${producerId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: mockToken,
          },
        },
      );
      expect(result).toEqual(mockBatches);
    });

    it('should throw an error if the response is not ok', async () => {
      const producerId = 1;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as Response);

      await expect(fetchBatchesByProducer(producerId)).rejects.toThrow(
        'fetch error : 404 : Not Found',
      );
    });
  });

  describe('fetchUnits', () => {
    it('should fetch all units', async () => {
      const mockUnits: Unit[] = [
        { unitId: 1, label: 'Kilogram', symbol: 'kg' },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockUnits,
      } as Response);

      const result = await fetchUnits();

      expect(fetch).toHaveBeenCalledWith('/api/batches/units', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: mockToken,
        },
      });
      expect(result).toEqual(mockUnits);
    });

    it('should throw an error if the response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(fetchUnits()).rejects.toThrow(
        'fetch error : 500 : Internal Server Error',
      );
    });
  });

  describe('addBatch', () => {
    it('should add a new batch and return it', async () => {
      const newBatch: NewBatch = {
        productName: 'Product 1',
        productDescription: 'Description of Product 1',
        productType: 1,
        producerId: 1,
        productUnit: 1,
        unitPrice: 10,
        availabilityDate: '2025-04-10',
        quantity: 100,
        image: undefined,
        photoId: undefined,
      };

      const mockBatch: Batch = {
        batchId: 1,
        product: {
          productId: 1,
          name: 'Product 1',
          type: { productTypeId: 1, label: 'Type 1' },
          description: 'Description of Product 1',
          unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
        },
        producer: {
          userId: 1,
          companyName: 'Producer 1',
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
        },
        status: 'PENDING',
        unitPrice: 10,
        proposalDate: '2025-04-01',
        availabilityDate: '2025-04-10',
        deliveryDate: '2025-04-15',
        manager: undefined,
        photo: { photoId: 1, path: '/images/photo1.jpg' },
        quantity: 100,
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBatch,
      } as Response);

      const result = await addBatch(newBatch);

      expect(fetch).toHaveBeenCalledWith('/api/batches', {
        method: 'POST',
        body: expect.any(FormData),
        headers: {
          Authorization: mockToken,
        },
      });
      expect(result).toEqual(mockBatch);
    });

    it('should throw an error if the response is not ok', async () => {
      const newBatch: NewBatch = {
        productName: 'Product 1',
        productDescription: 'Description of Product 1',
        productType: 1,
        producerId: 1,
        productUnit: 1,
        unitPrice: 10,
        availabilityDate: '2025-04-10',
        quantity: 100,
        image: undefined,
        photoId: undefined,
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
      } as Response);

      await expect(addBatch(newBatch)).rejects.toThrow(
        'fetch error : 400 : Bad Request',
      );
    });
  });

  describe('rejectBatch', () => {
    it('should reject a batch', async () => {
      const batchId = 1;
      const userId = 1;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await rejectBatch(batchId, userId);

      expect(fetch).toHaveBeenCalledWith(`/api/batches/${batchId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: mockToken,
        },
        body: JSON.stringify({ userId }),
      });
    });

    it('should throw an error if the response is not ok', async () => {
      const batchId = 1;
      const userId = 1;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(rejectBatch(batchId, userId)).rejects.toThrow(
        'Erreur lors du refus du lot',
      );
    });
  });

  describe('acceptBatch', () => {
    it('should accept a batch', async () => {
      const batchId = 1;
      const userId = 1;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await acceptBatch(batchId, userId);

      expect(fetch).toHaveBeenCalledWith(`/api/batches/${batchId}/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: mockToken,
        },
        body: JSON.stringify({ userId }),
      });
    });

    it('should throw an error if the response is not ok', async () => {
      const batchId = 1;
      const userId = 1;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
      } as Response);

      await expect(acceptBatch(batchId, userId)).rejects.toThrow(
        "Erreur lors de l'acceptation du lot",
      );
    });
  });

  describe('receiveBatch', () => {
    it('should receive a batch successfully', async () => {
      const batchId = 1;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await receiveBatch(batchId);

      expect(fetch).toHaveBeenCalledWith(`/api/batches/${batchId}/receive`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: mockToken,
        },
      });
    });

    it('should throw an error if the response is not ok', async () => {
      const batchId = 1;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as Response);

      await expect(receiveBatch(batchId)).rejects.toThrow(
        'Erreur lors de la réception du lot',
      );
    });
  });

  describe('fetchPhotos', () => {
    it('should fetch photos successfully', async () => {
      const mockPhotos: Photo[] = [
        { photoId: 1, path: '/images/photo1.jpg' },
        { photoId: 2, path: '/images/photo2.jpg' },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPhotos,
      } as Response);

      const result = await fetchPhotos();

      expect(fetch).toHaveBeenCalledWith('/api/batches/photos', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: mockToken,
        },
      });
      expect(result).toEqual(mockPhotos);
    });

    it('should return an empty array if an error occurs', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      const result = await fetchPhotos();

      expect(fetch).toHaveBeenCalledWith('/api/batches/photos', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: mockToken,
        },
      });
      expect(result).toEqual([]);
    });
  });

  describe('updatePhoto', () => {
    it('should update the photo with a new image and return the updated batch', async () => {
      const batchId = 1;
      const photoId = null;
      const mockImage = new File(['image content'], 'photo.jpg', {
        type: 'image/jpeg',
      });
      const mockBatch: Batch = {
        batchId: 1,
        product: {
          productId: 1,
          name: 'Product 1',
          type: { productTypeId: 1, label: 'Type 1' },
          description: 'Description of Product 1',
          unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
        },
        producer: {
          userId: 1,
          companyName: 'Producer 1',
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
        },
        status: 'PENDING',
        unitPrice: 10,
        proposalDate: '2025-04-01',
        availabilityDate: '2025-04-10',
        deliveryDate: '2025-04-15',
        manager: undefined,
        photo: { photoId: 1, path: '/images/photo1.jpg' },
        quantity: 100,
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBatch,
      } as Response);

      const result = await updatePhoto(batchId, photoId, mockImage);

      expect(fetch).toHaveBeenCalledWith(
        `/api/batches/photo?batchId=${batchId}`,
        {
          method: 'PUT',
          body: expect.any(FormData),
          headers: {
            Authorization: mockToken,
          },
        },
      );
      expect(result).toEqual(mockBatch);
    });

    it('should throw an error if the response is not ok', async () => {
      const batchId = 1;
      const photoId = 2;
      const mockImage = null;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
      } as Response);

      await expect(updatePhoto(batchId, photoId, mockImage)).rejects.toThrow(
        'fetch error : 400 : Bad Request',
      );
    });
  });

  it('should successfully delist a batch', async () => {
    const batchId = 1;

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
    } as Response);

    await delistBatch(batchId);

    expect(fetch).toHaveBeenCalledWith(`/api/batches/${batchId}/delist`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
  });
});
