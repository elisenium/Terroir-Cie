import { render, screen, fireEvent } from '@testing-library/react';
import { vi, expect, test, describe, afterEach } from 'vitest';
import BatchCreationPage from './BatchCreationPage';
import { UserContext } from '../../../contexts/UserContext';
import { BatchContext } from '../../../contexts/BatchContext';
import { UserContextType } from '../../../types';

vi.mock('../../../services/batchService');

const mockFetchBatchData = vi.fn();

describe('BatchCreationPage', () => {
  const mockUserContextValue: UserContextType = {
    authenticatedUser: {
      id: 1,
      email: 'testuser@example.com',
      token: 'mockToken',
      rememberMe: true,
    },
    registerUser: vi.fn(),
    registerManager: vi.fn(),
    registerProducer: vi.fn(),
    loginUser: vi.fn(),
    changePassword: vi.fn(),
    clearUser: vi.fn(),
    userDetails: {
      userId: 1,
      gender: 'male',
      lastName: 'Doe',
      firstName: 'John',
      address: {
        street: '123 Main St',
        number: '1',
        poBox: undefined,
        postalCode: '12345',
        municipality: 'City',
        country: 'Country',
      },
      phone: '123456789',
      email: 'test@example.com',
      role: 'PRODUCER',
      registrationDate: new Date().toISOString(),
    },
  };

  const mockBatchContextValue = {
    productTypes: [{ productTypeId: 1, label: 'Type 1' }],
    units: [{ unitId: 1, label: 'Kilogram', symbol: 'kg' }],
    products: [],
    photos: [],
    years: [],
    fetchProductTypes: vi.fn(),
    fetchUnits: vi.fn(),
    fetchProducts: vi.fn(),
    fetchPhotos: vi.fn(),
    batches: [],
    fetchBatchData: mockFetchBatchData,
    fetchOnlyBatches: vi.fn(),
    fetchYears: vi.fn(),
    addUnitToContext: vi.fn(),
    createProductType: vi.fn(),
    updateProductType: vi.fn(),
    delistBatchByBatchId: vi.fn(),
    fetchPhotosByProductName: vi.fn(),
  };

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('should display an error message when required fields are missing', async () => {
    render(
      <UserContext.Provider value={mockUserContextValue}>
        <BatchContext.Provider value={mockBatchContextValue}>
          <BatchCreationPage />
        </BatchContext.Provider>
      </UserContext.Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Confirmer/i }));

    expect(
      await screen.findByText(
        /Veuillez remplir tous les champs obligatoires./i,
      ),
    ).toBeTruthy();
  });
});
