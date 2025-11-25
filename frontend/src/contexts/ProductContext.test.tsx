import { render, screen, waitFor } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { ProductContextProvider, ProductContext } from './ProductContext';
import * as productService from '../services/productService';

vi.mock('../services/productService');

const mockFetchProductTypes = vi.mocked(productService.fetchProductTypes);
const mockFetchProducts = vi.mocked(productService.fetchProducts);

describe('ProductContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('provides default values', () => {
    render(
      <ProductContextProvider>
        <ProductContext.Consumer>
          {({ productTypes, products }) => (
            <div>
              <div>Product Types: {productTypes.length}</div>
              <div>Products: {products.length}</div>
            </div>
          )}
        </ProductContext.Consumer>
      </ProductContextProvider>,
    );

    expect(screen.getByText(/Product Types: 0/i)).toBeTruthy();
    expect(screen.getByText(/Products: 0/i)).toBeTruthy();
  });

  test('fetchProductData updates context state with fetched data', async () => {
    const mockProductTypes = [{ productTypeId: 1, label: 'Type1' }];
    const mockProducts = [
      {
        productId: 1,
        name: 'Product1',
        type: { productTypeId: 1, label: 'Type1' },
        description: 'Description1',
        unit: { unitId: 1, label: 'Unit1', symbol: 'U1' },
      },
    ];

    mockFetchProductTypes.mockResolvedValueOnce(mockProductTypes);
    mockFetchProducts.mockResolvedValueOnce(mockProducts);

    render(
      <ProductContextProvider>
        <ProductContext.Consumer>
          {({ productTypes, products }) => (
            <div>
              <div>Product Types: {productTypes.length}</div>
              <div>Products: {products.length}</div>
            </div>
          )}
        </ProductContext.Consumer>
      </ProductContextProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Product Types: 1/i)).toBeTruthy();
      expect(screen.getByText(/Products: 1/i)).toBeTruthy();
    });

    expect(mockFetchProductTypes).toHaveBeenCalledTimes(1);
    expect(mockFetchProducts).toHaveBeenCalledTimes(1);
  });

  test('fetchProductData handles errors correctly', async () => {
    mockFetchProductTypes.mockRejectedValueOnce(
      new Error('Failed to fetch product types'),
    );
    mockFetchProducts.mockRejectedValueOnce(
      new Error('Failed to fetch products'),
    );

    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    render(
      <ProductContextProvider>
        <div>Error Handling Test</div>
      </ProductContextProvider>,
    );

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error fetching product data:',
        expect.any(Error),
      );
    });

    consoleErrorSpy.mockRestore();
  });
});
