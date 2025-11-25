import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, test, expect, vi, afterEach } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import { OpenSaleContext } from '../../../contexts/OpenSaleContext';
import { BatchContext } from '../../../contexts/BatchContext';
import { StockContext } from '../../../contexts/StockContext';
import RegisterSalePage from './RegisterSalePage';
import theme from '../../../themes';
import {
  BatchContextType,
  StockContextType,
  OpenSaleContextType,
} from '../../../types';

vi.mock('../../../services/saleService');

const mockAddSale = vi.fn();
const mockUpdateQuantity = vi.fn();
const mockRemoveSale = vi.fn();
const mockConfirmSales = vi.fn();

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

const mockSales = [{ batch: mockBatches[0], quantity: 2 }];

const mockBatchContextValue: BatchContextType = {
  batches: mockBatches,
  productTypes: [],
  units: [],
  products: [],
  photos: [],
  years: [],
  fetchProductTypes: vi.fn(),
  fetchUnits: vi.fn(),
  fetchProducts: vi.fn(),
  fetchPhotos: vi.fn(),
  fetchBatchData: vi.fn(),
  fetchOnlyBatches: vi.fn(),
  fetchYears: vi.fn(),
  addUnitToContext: vi.fn(),
  delistBatchByBatchId: vi.fn(),
  createProductType: vi.fn(),
  updateProductType: vi.fn(),
};

const mockStockContextValue: StockContextType = {
  stocks: mockStocks,
  fetchStocksByBatch: vi.fn(),
  fetchAllStocks: vi.fn(),
  updateStockQuantityByBatch: vi.fn(),
};

const mockOpenSaleContextValue: OpenSaleContextType = {
  sales: mockSales,
  addSale: mockAddSale,
  updateQuantity: mockUpdateQuantity,
  removeSale: mockRemoveSale,
  confirmSales: mockConfirmSales,
  fetchBatchesOrderedByProductName: vi.fn(),
  batches: mockBatches,
};

afterEach(() => {
  vi.clearAllMocks();
});

describe('RegisterSalePage', () => {
  const renderComponent = () => {
    render(
      <ThemeProvider theme={theme}>
        <BatchContext.Provider value={mockBatchContextValue}>
          <StockContext.Provider value={mockStockContextValue}>
            <OpenSaleContext.Provider value={mockOpenSaleContextValue}>
              <RegisterSalePage />
            </OpenSaleContext.Provider>
          </StockContext.Provider>
        </BatchContext.Provider>
      </ThemeProvider>,
    );
  };

  test('renders the page title', async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText(/Enregistrer une vente libre/i)).toBeTruthy();
    });
  });

  test('filters batches based on search term', () => {
    renderComponent();
    const searchInput = screen.getByLabelText(/Rechercher un produit/i);
    fireEvent.change(searchInput, {
      target: { value: 'Product A – 10€ / kg' },
    });

    const productAElements = screen.getAllByText(/Product A/i);
    expect(productAElements[0]).toBeTruthy(); // Ensure the first matching element is checked
    expect(screen.queryByText(/Product B/i)).not.toBeTruthy();
  });

  test('updates the quantity of a sale', () => {
    renderComponent();
    const quantityInput = screen.getByDisplayValue('2');
    fireEvent.change(quantityInput, { target: { value: '3' } });

    expect(mockUpdateQuantity).toHaveBeenCalledWith(1, 3);
  });

  test('displays an error message for invalid quantities', () => {
    renderComponent();
    const quantityInput = screen.getByDisplayValue('2');
    fireEvent.change(quantityInput, { target: { value: '6' } });

    waitFor(() => {
      expect(
        screen.getByText(
          /Une ou plusieurs quantités dépassent la quantité disponible/i,
        ),
      ).toBeTruthy();
    });
  });

  test('confirms sales successfully', async () => {
    mockConfirmSales.mockResolvedValueOnce(undefined);
    renderComponent();

    const confirmButton = screen.getByRole('button', {
      name: /Confirmer la vente libre/i,
    });
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(
        screen.getByText(/Vente libre enregistrée avec succès/i),
      ).toBeTruthy();
    });
  });

  test('displays an error message when confirming sales fails', async () => {
    mockConfirmSales.mockRejectedValueOnce(new Error('Error'));
    renderComponent();

    const confirmButton = screen.getByRole('button', {
      name: /Confirmer la vente libre/i,
    });
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(
        screen.getByText(
          /Une erreur est survenue lors de l’enregistrement de la vente libre/i,
        ),
      ).toBeTruthy();
    });
  });
});
