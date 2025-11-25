import { render, fireEvent, waitFor, screen } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { OpenSaleProvider, OpenSaleContext } from './OpenSaleContext';
import { StockContext } from './StockContext';
import { StockContextType } from '../types';
import { registerOpenSale } from '../services/stockService';

vi.mock('../services/stockService', () => ({
  registerOpenSale: vi.fn(),
}));

describe('OpenSaleContext', () => {
  const mockBatches = [
    {
      batchId: 1,
      product: {
        name: 'Product A',
        unit: { unitId: 1, label: 'kilo', symbol: 'kg' },
        type: { productTypeId: 1, label: 'Type A' },
        description: 'Description A',
      },
      unitPrice: 10,
      producer: {
        userId: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        gender: 'male',
        address: {
          street: '123 Main St',
          number: '1',
          postalCode: '12345',
          municipality: 'City',
          country: 'Country',
        },
        phone: '123456789',
        password: 'password123',
        role: 'PRODUCER',
        registrationDate: new Date().toISOString(),
        companyName: 'Doe Farms',
      },
      status: 'Available',
      proposalDate: new Date().toISOString(),
      availabilityDate: new Date().toISOString(),
      photo: { photoId: 1, path: 'photoA.jpg' },
      quantity: 100,
    },
    {
      batchId: 2,
      product: {
        name: 'Product B',
        unit: { unitId: 2, label: 'kilo', symbol: 'kg' },
        type: { productTypeId: 2, label: 'Type B' },
        description: 'Description B',
      },
      unitPrice: 15,
      producer: {
        userId: 2,
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        gender: 'female',
        address: {
          street: '456 Elm St',
          number: '2',
          postalCode: '67890',
          municipality: 'Town',
          country: 'Country',
        },
        phone: '987654321',
        password: 'password456',
        role: 'PRODUCER',
        registrationDate: new Date().toISOString(),
        companyName: 'Smith Organics',
      },
      status: 'Available',
      proposalDate: new Date().toISOString(),
      availabilityDate: new Date().toISOString(),
      photo: { photoId: 2, path: 'photoB.jpg' },
      quantity: 200,
    },
  ];

  const mockStocks = [
    {
      stockId: 1,
      batch: mockBatches[0],
      availableQuantity: 5,
      reservedQuantity: 0,
      quantitySold: 0,
      quantityWithdrawn: 0,
    },
    {
      stockId: 2,
      batch: mockBatches[1],
      availableQuantity: 10,
      reservedQuantity: 0,
      quantitySold: 0,
      quantityWithdrawn: 0,
    },
  ];

  const mockStockContextValue: StockContextType = {
    stocks: mockStocks,
    fetchStocksByBatch: vi.fn(),
    fetchAllStocks: vi.fn(),
    updateStockQuantityByBatch: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('provides default values', () => {
    render(
      <OpenSaleProvider>
        <OpenSaleContext.Consumer>
          {({ sales, addSale, updateQuantity, removeSale, confirmSales }) => (
            <div>
              <div>Sales: {sales.length}</div>
              <button onClick={() => addSale(mockStocks[0].batch, 1)}>
                Add Sale
              </button>
              <button onClick={() => updateQuantity(1, 5)}>
                Update Quantity
              </button>
              <button onClick={() => removeSale(1)}>Remove Sale</button>
              <button onClick={confirmSales}>Confirm Sales</button>
            </div>
          )}
        </OpenSaleContext.Consumer>
      </OpenSaleProvider>,
    );

    expect(screen.getByText(/Sales: 0/i)).toBeTruthy();
  });

  test('addSale adds a new sale to the context state', () => {
    render(
      <StockContext.Provider value={mockStockContextValue}>
        <OpenSaleProvider>
          <OpenSaleContext.Consumer>
            {({ sales, addSale }) => (
              <div>
                <div>Sales: {sales.length}</div>
                <button onClick={() => addSale(mockStocks[0].batch, 1)}>
                  Add Sale
                </button>
              </div>
            )}
          </OpenSaleContext.Consumer>
        </OpenSaleProvider>
      </StockContext.Provider>,
    );

    expect(screen.getByText(/Sales: 0/i)).toBeTruthy();

    fireEvent.click(screen.getByText(/Add Sale/i));

    expect(screen.getByText(/Sales: 1/i)).toBeTruthy();
  });

  test('updateQuantity updates the quantity of an existing sale', () => {
    render(
      <StockContext.Provider value={mockStockContextValue}>
        <OpenSaleProvider>
          <OpenSaleContext.Consumer>
            {({ sales, addSale, updateQuantity }) => (
              <div>
                <div>Sales: {sales.length}</div>
                <button onClick={() => addSale(mockStocks[0].batch, 1)}>
                  Add Sale
                </button>
                <button onClick={() => updateQuantity(1, 5)}>
                  Update Quantity
                </button>
              </div>
            )}
          </OpenSaleContext.Consumer>
        </OpenSaleProvider>
      </StockContext.Provider>,
    );

    fireEvent.click(screen.getByText(/Add Sale/i));
    expect(screen.getByText(/Sales: 1/i)).toBeTruthy();

    fireEvent.click(screen.getByText(/Update Quantity/i));

    waitFor(() => {
      expect(screen.getByText(/Quantity: 5/i)).toBeTruthy();
    });
  });

  test('removeSale removes a sale from the context state', () => {
    render(
      <StockContext.Provider value={mockStockContextValue}>
        <OpenSaleProvider>
          <OpenSaleContext.Consumer>
            {({ sales, addSale, removeSale }) => (
              <div>
                <div>Sales: {sales.length}</div>
                <button onClick={() => addSale(mockStocks[0].batch, 1)}>
                  Add Sale
                </button>
                <button onClick={() => removeSale(1)}>Remove Sale</button>
              </div>
            )}
          </OpenSaleContext.Consumer>
        </OpenSaleProvider>
      </StockContext.Provider>,
    );

    fireEvent.click(screen.getByText(/Add Sale/i));
    expect(screen.getByText(/Sales: 1/i)).toBeTruthy();

    fireEvent.click(screen.getByText(/Remove Sale/i));

    expect(screen.getByText(/Sales: 0/i)).toBeTruthy();
  });

  test('confirmSales calls registerOpenSale and clears sales', async () => {
    render(
      <StockContext.Provider value={mockStockContextValue}>
        <OpenSaleProvider>
          <OpenSaleContext.Consumer>
            {({ sales, addSale, confirmSales }) => (
              <div>
                <div>Sales: {sales.length}</div>
                <button onClick={() => addSale(mockStocks[0].batch, 1)}>
                  Add Sale
                </button>
                <button onClick={confirmSales}>Confirm Sales</button>
              </div>
            )}
          </OpenSaleContext.Consumer>
        </OpenSaleProvider>
      </StockContext.Provider>,
    );

    fireEvent.click(screen.getByText(/Add Sale/i));
    expect(screen.getByText(/Sales: 1/i)).toBeTruthy();

    fireEvent.click(screen.getByText(/Confirm Sales/i));

    await waitFor(() => {
      expect(registerOpenSale).toHaveBeenCalledWith(1, 1);
      expect(screen.getByText(/Sales: 0/i)).toBeTruthy();
    });
  });
});
