import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import ViewReservation from './ViewReservation';
import { UserContext } from '../../../contexts/UserContext';
import theme from '../../../themes';
import { ReservationContext } from '../../../contexts/ReservationContext';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

describe('ViewReservation', () => {
  const mockChangePassword = vi.fn();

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
    changePassword: mockChangePassword,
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
      role: 'CUSTOMER',
      registrationDate: new Date().toISOString(),
    },
  };

  const mockLoadReservationDetails = vi.fn();

  const mockReservationContextValue = {
    reservations: [
      {
        reservationNum: 1,
        customer: {
          userId: 1,
          gender: 'male',
          firstName: 'John',
          lastName: 'Doe',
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
          role: 'CUSTOMER',
          registrationDate: '2025-01-01T10:00:00Z',
        },
        reservationDate: '2025-04-01T10:00:00Z',
        retrievalDate: '2025-04-10T10:00:00Z',
        status: 'TO_RETRIEVE',
        lines: [],
      },
    ],
    loading: false,
    error: null,
    refreshReservations: vi.fn(),
    updateStatus: vi.fn(),
    loadReservationDetails: mockLoadReservationDetails,
    loadAllReservations: vi.fn(),
  };

  const renderComponent = () =>
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ReservationContext.Provider value={mockReservationContextValue}>
              <ViewReservation />
            </ReservationContext.Provider>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

  test('renders reservations table', () => {
    renderComponent();
    expect(screen.getByText('Mes réservations')).toBeTruthy();
    expect(screen.getByText('Numéro de réservation')).toBeTruthy();
    expect(screen.getByText('Réservation effectuée le')).toBeTruthy();
  });

  test('displays reservation details when "Détails" button is clicked', async () => {
    renderComponent();
    const detailsButton = screen.getByText('Détails');
    fireEvent.click(detailsButton);

    await waitFor(() => {
      expect(mockLoadReservationDetails).toHaveBeenCalledWith(1);
    });
  });

  test('displays success message after cancelling a reservation', async () => {
    renderComponent();
    const cancelButton = screen.getByText('Annuler');
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(screen.getByText('Réservation annulée avec succès.')).toBeTruthy();
    });
  });

  test('displays loading message when reservations are loading', () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ViewReservation />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText('Chargement des réservations...')).toBeTruthy();
  });
});
