import { vi, describe, it, expect, afterEach } from 'vitest';
import {
  fetchProductTypes,
  fetchProducts,
  fetchProductsByName,
} from './productService';
import { ProductType, Product } from '../types';

globalThis.fetch = vi.fn();

describe('productService', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('fetchProductTypes', () => {
    it('should fetch product types and return the list of product types', async () => {
      const mockProductTypes: ProductType[] = [
        { productTypeId: 1, label: 'Type 1' },
        { productTypeId: 2, label: 'Type 2' },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockProductTypes,
      } as Response);

      const result = await fetchProductTypes();

      expect(fetch).toHaveBeenCalledWith('/api/products/types', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockProductTypes);
    });

    it('should throw an error if the response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as Response);

      await expect(fetchProductTypes()).rejects.toThrow(
        'fetch error : 404 : Not Found',
      );
    });
  });

  describe('fetchProducts', () => {
    it('should fetch products and return the list of products', async () => {
      const mockProducts: Product[] = [
        {
          productId: 1,
          name: 'Product 1',
          type: { productTypeId: 1, label: 'Type 1' },
          description: 'Description 1',
          unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
        },
        {
          productId: 2,
          name: 'Product 2',
          type: { productTypeId: 2, label: 'Type 2' },
          description: 'Description 2',
          unit: { unitId: 2, label: 'Liter', symbol: 'L' },
        },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockProducts,
      } as Response);

      const result = await fetchProducts();

      expect(fetch).toHaveBeenCalledWith('/api/products', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockProducts);
    });

    it('should throw an error if the response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(fetchProducts()).rejects.toThrow(
        'fetch error : 500 : Internal Server Error',
      );
    });
  });

  describe('fetchProductsByName', () => {
    it('should fetch products by name and return the list of products', async () => {
      const mockProducts: Product[] = [
        {
          productId: 1,
          name: 'Product 1',
          type: { productTypeId: 1, label: 'Type 1' },
          description: 'Description 1',
          unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
        },
      ];

      const name = 'Product 1';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockProducts,
      } as Response);

      const result = await fetchProductsByName(name);

      expect(fetch).toHaveBeenCalledWith(`/api/products?name=${name}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockProducts);
    });

    it('should throw an error if the response is not ok', async () => {
      const name = 'Nonexistent Product';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as Response);

      await expect(fetchProductsByName(name)).rejects.toThrow(
        'fetch error : 404 : Not Found',
      );
    });
  });
});
