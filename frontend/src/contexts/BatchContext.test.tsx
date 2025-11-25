import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { BatchContext, BatchContextProvider } from './BatchContext';

import * as productService from '../services/productService';
import * as batchService from '../services/batchService';

vi.mock('../services/productService');
vi.mock('../services/batchService');
vi.mock('../../../utils/utils', () => ({
  fetchAndSetData: vi.fn(),
}));

const mockFetchProductTypes = vi.mocked(productService.fetchProductTypes);
const mockFetchUnits = vi.mocked(batchService.fetchUnits);
const mockFetchProducts = vi.mocked(productService.fetchProducts);
const mockFetchPhotos = vi.mocked(batchService.fetchPhotos);
const mockFetchBatchData = vi.mocked(batchService.fetchBatches);

describe('BatchContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('provides default values', () => {
    render(
      <BatchContextProvider>
        <BatchContext.Consumer>
          {({ productTypes, units, products, photos, years }) => (
            <div>
              <div>Product Types: {productTypes.length}</div>
              <div>Units: {units.length}</div>
              <div>Products: {products.length}</div>
              <div>Photos: {photos.length}</div>
              <div>Years: {years.length}</div>
            </div>
          )}
        </BatchContext.Consumer>
      </BatchContextProvider>,
    );

    expect(screen.getByText(/Product Types: 0/i)).toBeTruthy();
    expect(screen.getByText(/Units: 0/i)).toBeTruthy();
    expect(screen.getByText(/Products: 0/i)).toBeTruthy();
    expect(screen.getByText(/Photos: 0/i)).toBeTruthy();
    expect(screen.getByText(/Years: 0/i)).toBeTruthy();
  });

  test('addUnitToContext adds a new unit to the context state', async () => {
    render(
      <BatchContextProvider>
        <BatchContext.Consumer>
          {({ units, addUnitToContext }) => (
            <div>
              <button
                onClick={() =>
                  addUnitToContext({ unitId: 2, label: 'Unit2', symbol: 'U2' })
                }
              >
                Add Unit
              </button>
              <div>Units: {units?.length || 0}</div>
            </div>
          )}
        </BatchContext.Consumer>
      </BatchContextProvider>,
    );

    expect(screen.getByText(/Units: 0/i)).toBeTruthy();

    fireEvent.click(screen.getByText(/Add Unit/i));

    await waitFor(() => {
      expect(screen.getByText(/Units: 1/i)).toBeTruthy();
    });
  });

  test('fetchBatchData handles errors correctly', async () => {
    mockFetchProductTypes.mockRejectedValueOnce(
      new Error('Failed to fetch product types'),
    );
    mockFetchUnits.mockRejectedValueOnce(new Error('Failed to fetch units'));
    mockFetchProducts.mockRejectedValueOnce(
      new Error('Failed to fetch products'),
    );
    mockFetchPhotos.mockRejectedValueOnce(new Error('Failed to fetch photos'));
    mockFetchBatchData.mockRejectedValueOnce(
      new Error('Failed to fetch batches'),
    );

    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    expect(consoleErrorSpy).not.toHaveBeenCalled(); // Ensure no errors before the test

    render(
      <BatchContextProvider>
        <div>Error Handling Test</div>
      </BatchContextProvider>,
    );

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledTimes(2);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Failed to fetch batches',
        expect.any(Error),
      );
    });

    consoleErrorSpy.mockRestore();
  });

  test('fetchOnlyBatches handles errors correctly', async () => {
    vi.spyOn(batchService, 'fetchBatches').mockRejectedValue(
      new Error('batches fail'),
    );

    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    render(
      <BatchContextProvider>
        <BatchContext.Consumer>
          {({ fetchOnlyBatches }) => (
            <button onClick={() => fetchOnlyBatches()}>Fetch</button>
          )}
        </BatchContext.Consumer>
      </BatchContextProvider>,
    );

    fireEvent.click(screen.getByText('Fetch'));

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Erreur lors du chargement des lots :',
        expect.any(Error),
      );
    });

    consoleErrorSpy.mockRestore();
  });
});
