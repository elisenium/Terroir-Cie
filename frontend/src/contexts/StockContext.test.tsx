import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { StockContext, StockContextProvider } from './StockContext';
import * as stockService from '../services/stockService';

vi.mock('../services/stockService');

const mockFetchStockByBatchId = vi.mocked(stockService.fetchStockByBatchId);

describe('StockContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('provides default values', () => {
    render(
      <StockContextProvider>
        <StockContext.Consumer>
          {({ stocks }) => (
            <div>
              <div>Stocks: {stocks.length}</div>
            </div>
          )}
        </StockContext.Consumer>
      </StockContextProvider>,
    );

    expect(screen.getByText(/Stocks: 0/i)).toBeTruthy();
  });

  test('fetchStocksByBatch handles errors correctly', async () => {
    mockFetchStockByBatchId.mockRejectedValueOnce(
      new Error('Failed to fetch stocks'),
    );

    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    render(
      <StockContextProvider>
        <StockContext.Consumer>
          {({ fetchStocksByBatch }) => (
            <div>
              <button onClick={() => fetchStocksByBatch(1)}>
                Fetch Stocks
              </button>
            </div>
          )}
        </StockContext.Consumer>
      </StockContextProvider>,
    );

    fireEvent.click(screen.getByText(/Fetch Stocks/i));

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Erreur lors de la récupération des stocks :',
        expect.any(Error),
      );
    });

    consoleErrorSpy.mockRestore();
  });

  test('fetchAllStocks handles errors correctly', async () => {
    const mockFetchStocks = vi.mocked(stockService.fetchStocks);
    mockFetchStocks.mockRejectedValueOnce(new Error('Failed to fetch stocks'));

    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    render(
      <StockContextProvider>
        <StockContext.Consumer>
          {({ fetchAllStocks }) => (
            <div>
              <button onClick={fetchAllStocks}>Fetch All Stocks</button>
            </div>
          )}
        </StockContext.Consumer>
      </StockContextProvider>,
    );

    fireEvent.click(screen.getByText(/Fetch All Stocks/i));

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Erreur lors de la récupération des stocks :',
        expect.any(Error),
      );
    });

    consoleErrorSpy.mockRestore();
  });
});
