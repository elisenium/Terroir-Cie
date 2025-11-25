import { render, screen, fireEvent } from '@testing-library/react';
import { vi, expect, test, describe, afterEach } from 'vitest';
import ViewBatchPage from './ViewBatchPage';
import { UserContext } from '../../../contexts/UserContext';
import { fetchBatchesByProducer } from '../../../services/batchService';
import { fetchStockByBatchId } from '../../../services/stockService';

import { Batch, Stock } from '../../../types';

vi.mock('../../../services/batchService');
vi.mock('../../../services/stockService');

describe('ViewBatchPage', () => {
  const mockContextValue = {
    authenticatedUser: {
      id: 1,
      email: 'testuser@example.com',
      token: 'mockToken',
      rememberMe: true,
    },
    clearUser: vi.fn(),
    registerUser: vi.fn(),
    registerManager: vi.fn(),
    registerProducer: vi.fn(),
    loginUser: vi.fn(),
    changePassword: vi.fn(),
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
      password: 'password',
      role: 'producer',
      registrationDate: new Date().toISOString(),
    },
  };

  const mockBatch: Batch = {
    batchId: 1,
    product: {
      productId: 1,
      name: 'Produit A',
      type: { productTypeId: 1, label: 'Type 1' },
      description: 'Description A',
      unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
    },
    producer: {
      userId: 1,
      firstName: 'John',
      lastName: 'Doe',
      gender: 'M',
      address: {
        street: '123 Main St',
        number: '1',
        poBox: undefined,
        postalCode: '12345',
        municipality: 'City',
        country: 'Country',
      },
      phone: '123456789',
      email: 'producer@example.com',
      role: 'producer',
      registrationDate: new Date().toISOString(),
      companyName: 'Test Company',
    },
    status: 'PENDING',
    unitPrice: 10.5,
    proposalDate: '2025-04-01',
    availabilityDate: '2025-04-10',
    quantity: 100,
    photo: { photoId: 1, path: 'https://example.com/photo.jpg' },
    manager: {
      userId: 2,
      firstName: 'Manager',
      lastName: 'Smith',
      gender: 'F',
      address: {
        street: '456 Secondary St',
        number: '2',
        poBox: undefined,
        postalCode: '67890',
        municipality: 'Another City',
        country: 'Another Country',
      },
      phone: '987654321',
      email: 'manager@example.com',
      role: 'manager',
      registrationDate: new Date().toISOString(),
    },
  };
  afterEach(() => {
    vi.clearAllMocks();
  });

  test('should display an error message when user is not authenticated', async () => {
    const mockContextWithoutUser = {
      authenticatedUser: undefined,
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
      userDetails: null,
    };

    render(
      <UserContext.Provider value={mockContextWithoutUser}>
        <ViewBatchPage />
      </UserContext.Provider>,
    );

    expect(
      await screen.findByText('Utilisateur non authentifié.'),
    ).toBeTruthy();
  });

  test('should display a message when no batches are found for all tabs', async () => {
    vi.mocked(fetchBatchesByProducer).mockResolvedValueOnce([]);

    render(
      <UserContext.Provider value={mockContextValue}>
        <ViewBatchPage />
      </UserContext.Provider>,
    );

    // Verify "En attente" tab
    expect(
      await screen.findByText('Aucun lot en attente trouvé.'),
    ).toBeTruthy();

    // Switch to "Acceptés" tab
    const acceptedTab = screen.getByRole('tab', { name: 'Acceptés' });
    fireEvent.click(acceptedTab);
    expect(await screen.findByText('Aucun lot accepté trouvé.')).toBeTruthy();

    // Switch to "Refusés" tab
    const deniedTab = screen.getByRole('tab', { name: 'Refusés' });
    fireEvent.click(deniedTab);
    expect(await screen.findByText('Aucun lot refusé trouvé.')).toBeTruthy();

    // Switch to "Anciens" tab
    const oldTab = screen.getByRole('tab', { name: 'Anciens' });
    fireEvent.click(oldTab);
    expect(await screen.findByText('Aucun lot ancien trouvé.')).toBeTruthy();
  });

  test('should display batches correctly when switching tabs', async () => {
    const mockBatches: Batch[] = [
      { ...mockBatch, status: 'PENDING' },
      {
        ...mockBatch,
        batchId: 2,
        product: { ...mockBatch.product, name: 'Produit B' },
        status: 'ACCEPTED',
      },
      {
        ...mockBatch,
        batchId: 3,
        product: { ...mockBatch.product, name: 'Produit C' },
        status: 'DENIED',
      },
    ];

    const mockStockBatch = {
      stockId: 1,
      availableQuantity: 100,
      quantitySold: 0,
      reservedQuantity: 0,
      quantityWithdrawn: 0,
      version: 0,
      batch: mockBatch,
      batchId: mockBatch.batchId,
    };

    const mockStocks: { [key: number]: Stock } = {
      1: { ...mockStockBatch, batch: mockBatches[0] },
      2: {
        ...mockStockBatch,
        batch: mockBatches[1],
        availableQuantity: 50,
        quantitySold: 10,
      },
      3: {
        ...mockStockBatch,
        batch: mockBatches[2],
      },
    };

    // Mock batch service
    vi.mocked(fetchBatchesByProducer).mockResolvedValueOnce(mockBatches);

    // Mock stock service for each batch
    vi.mocked(fetchStockByBatchId).mockImplementation(async (batchId) => {
      return [mockStocks[batchId]];
    });

    render(
      <UserContext.Provider value={mockContextValue}>
        <ViewBatchPage />
      </UserContext.Provider>,
    );

    // "En attente"
    expect(await screen.findByText('Produit A')).toBeTruthy();

    // Switch to "Acceptés"
    const acceptedTab = screen.getByRole('tab', { name: 'Acceptés' });
    fireEvent.click(acceptedTab);
    expect(await screen.findByText('Produit B')).toBeTruthy();

    // Switch to "Refusés"
    const deniedTab = screen.getByRole('tab', { name: 'Refusés' });
    fireEvent.click(deniedTab);
    expect(await screen.findByText('Produit C')).toBeTruthy();
  });

  test('should display translated statuses correctly in the table', async () => {
    const mockBatches: Batch[] = [
      { ...mockBatch, status: 'PENDING' },
      { ...mockBatch, batchId: 2, status: 'ACCEPTED' },
      { ...mockBatch, batchId: 3, status: 'DENIED' },
    ];
    vi.mocked(fetchBatchesByProducer).mockResolvedValueOnce(mockBatches);

    render(
      <UserContext.Provider value={mockContextValue}>
        <ViewBatchPage />
      </UserContext.Provider>,
    );

    expect(await screen.findByText('En attente')).toBeTruthy();
    expect(await screen.findByText('Acceptés')).toBeTruthy();
    expect(await screen.findByText('Refusés')).toBeTruthy();
  });

  test('should display an error message when fetchBatchesByProducer throws an error', async () => {
    vi.mocked(fetchBatchesByProducer).mockRejectedValueOnce(
      new Error('Erreur réseau'),
    );

    render(
      <UserContext.Provider value={mockContextValue}>
        <ViewBatchPage />
      </UserContext.Provider>,
    );

    expect(await screen.findByText('Erreur réseau')).toBeTruthy();
  });
});
