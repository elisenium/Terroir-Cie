import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, expect, test, describe, beforeEach } from 'vitest';

import ConfigurationPage from './ConfigurationPage';
import { UserContext } from '../../../contexts/UserContext';
import { BatchContext } from '../../../contexts/BatchContext';
import { generateRandomCode } from '../../../services/managerService';
import { UserContextType } from '../../../types';

globalThis.fetch = vi.fn();

vi.mock('../../../services/managerService', () => ({
  generateRandomCode: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  Object.assign(navigator, {
    clipboard: {
      writeText: vi.fn(),
    },
  });
});

describe('ConfigurationPage', () => {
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
      email: 'testuser@example.com',
      role: 'PRODUCER',
      registrationDate: new Date().toISOString(),
    },
  };

  const mockBatchContextValue = {
    productTypes: [
      { productTypeId: 1, label: 'Type 1' },
      { productTypeId: 2, label: 'Type 2' },
    ],
    fetchProductTypes: vi.fn(),
    createProductType: vi.fn().mockResolvedValueOnce('NewType'),
    updateProductType: vi.fn(),
    units: [],
    products: [],
    photos: [],
    batches: [],
    years: [],
    fetchUnits: vi.fn(),
    fetchProducts: vi.fn(),
    fetchPhotos: vi.fn(),
    fetchYears: vi.fn(),
    createUnit: vi.fn(),
    updateUnit: vi.fn(),
    deleteUnit: vi.fn(),
    createProduct: vi.fn(),
    updateProduct: vi.fn(),
    deleteProduct: vi.fn(),
    createPhoto: vi.fn(),
    updatePhoto: vi.fn(),
    deletePhoto: vi.fn(),
    createYear: vi.fn(),
    updateYear: vi.fn(),
    deleteYear: vi.fn(),
    fetchBatchData: vi.fn(),
    fetchOnlyBatches: vi.fn(),
    delistBatchByBatchId: vi.fn(),
    fetchPhotosByProductName: vi.fn(),
    addUnitToContext: vi.fn(),
  };

  const setup = () => {
    render(
      <UserContext.Provider value={mockUserContextValue}>
        <BatchContext.Provider value={mockBatchContextValue}>
          <ConfigurationPage />
        </BatchContext.Provider>
      </UserContext.Provider>,
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
    setup();
  });

  test('should generate random code when user is authenticated', async () => {
    const generateButton = screen.getByRole('button', { name: /Générer/i });
    fireEvent.click(generateButton);

    await waitFor(() => {
      expect(generateRandomCode).toHaveBeenCalledWith(
        'mockToken',
        'testuser@example.com',
      );
    });
  });

  test('should copy text to clipboard successfully', async () => {
    const input = screen.getByLabelText('Code bénévole');
    const copyButton = screen.getByRole('button', { name: /Copier/i });

    fireEvent.change(input, { target: { value: 'mockCode' } });
    fireEvent.click(copyButton);

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith('mockCode');
    });
  });

  test('should display error when adding an empty product type', () => {
    const addButton = screen.getByRole('button', { name: /Ajouter/i });
    fireEvent.click(addButton);

    expect(
      screen.getByText(/Le champ "Nouveau type de produit" est vide./i),
    ).toBeTruthy();
  });

  test('should display success alert when a product type is added', async () => {
    const input = screen.getByLabelText('Nouveau type de produit');
    const addButton = screen.getByRole('button', { name: /Ajouter/i });

    fireEvent.change(input, { target: { value: 'NewType' } });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(mockBatchContextValue.createProductType).toHaveBeenCalledWith({
        label: 'NewType',
      });
      expect(
        screen.getByText('Type de produit ajouté avec succès.'),
      ).toBeTruthy();
    });
  });

  test('should display error alert when adding an existing product type', async () => {
    const input = screen.getByLabelText('Nouveau type de produit');
    const addButton = screen.getByRole('button', { name: /Ajouter/i });

    fireEvent.change(input, { target: { value: 'Type 1' } });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText('Ce type de produit existe déjà.')).toBeTruthy();
    });
  });
});
