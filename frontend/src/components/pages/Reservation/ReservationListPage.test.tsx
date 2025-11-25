import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import ReservationListPage from '../../../components/pages/Reservation/ReservationListPage';
import { VolunteerContext } from '../../../contexts/VolunteerContext';
import theme from '../../../themes';
import ProtectedRoute from '../../ProtectedRoute/ProtectedRoute';
import { ReservationContextType, ReservationLine } from '../../../types';
import { ReservationContext } from '../../../contexts/ReservationContext';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    Navigate: ({ to }: { to: string }) => <div>Redirected to {to}</div>,
  };
});

describe('ReservationsPage', () => {
  test('renders the reservation list page with the correct title when authenticated', () => {
    const mockContextValue: ReservationContextType = {
      reservations: [
        {
          reservationNum: 1,
          customer: {
            firstName: 'John',
            lastName: 'Doe',
            gender: 'M',
            address: {
              street: '123 Main St',
              number: '1',
              postalCode: '12345',
              municipality: 'City',
              country: 'Country',
            },
            phone: '123456789',
            email: 'john.doe@example.com',
            password: 'password123',
            role: 'CUSTOMER',
            registrationDate: '2025-01-01',
          },
          retrievalDate: '2025-04-15T10:00:00Z',
          reservationDate: '2025-04-10T10:00:00Z',
          status: 'TO_RETRIEVE',
        },
      ],
      loading: false,
      error: null,
      refreshReservations: vi.fn(),
      updateStatus: vi.fn(),
      loadReservationDetails: function (): Promise<ReservationLine[] | null> {
        throw new Error('Function not implemented.');
      },
      loadAllReservations: vi.fn(),
    };
    const mockVolunteerContextValue = {
      token: 'mockToken',
      loginVolunteer: vi.fn(),
      clearVolunteer: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockVolunteerContextValue}>
            <ReservationContext.Provider value={mockContextValue}>
              <ReservationListPage />
            </ReservationContext.Provider>
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Liste des réservations/i)).toBeTruthy();
  });

  test('filters reservations by status', () => {
    const mockContextValue: ReservationContextType = {
      reservations: [
        {
          reservationNum: 1,
          customer: {
            firstName: 'John',
            lastName: 'Doe',
            gender: 'M',
            address: {
              street: '123 Main St',
              number: '1',
              postalCode: '12345',
              municipality: 'City',
              country: 'Country',
            },
            phone: '123456789',
            email: 'john.doe@example.com',
            password: 'password123',
            role: 'CUSTOMER',
            registrationDate: '2025-01-01',
          },
          retrievalDate: '2025-04-15T10:00:00Z',
          reservationDate: '2025-04-10T10:00:00Z',
          status: 'TO_RETRIEVE',
        },
        {
          reservationNum: 2,
          customer: {
            firstName: 'Jane',
            lastName: 'Smith',
            gender: 'F',
            address: {
              street: '456 Another St',
              number: '2',
              postalCode: '67890',
              municipality: 'Another City',
              country: 'Another Country',
            },
            phone: '987654321',
            email: 'jane.smith@example.com',
            password: 'password123',
            role: 'CUSTOMER',
            registrationDate: '2025-01-02',
          },
          retrievalDate: '2025-04-16T10:00:00Z',
          reservationDate: '2025-04-11T10:00:00Z',
          status: 'RETRIEVED',
        },
      ],
      loading: false,
      error: null,
      refreshReservations: vi.fn(),
      updateStatus: vi.fn(),
      loadReservationDetails: function (): Promise<ReservationLine[] | null> {
        throw new Error('Function not implemented.');
      },
      loadAllReservations: vi.fn(),
    };

    const mockVolunteerContextValue = {
      token: 'mockToken',
      loginVolunteer: vi.fn(),
      clearVolunteer: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockVolunteerContextValue}>
            <ReservationContext.Provider value={mockContextValue}>
              <ReservationListPage />
            </ReservationContext.Provider>
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/John Doe/i)).toBeTruthy();
    expect(screen.getByText(/Jane Smith/i)).toBeTruthy();

    fireEvent.mouseDown(screen.getByLabelText(/Statut/i));
    const menuItem = screen.getByRole('option', { name: /À récupérer/i });
    fireEvent.click(menuItem);

    expect(screen.getByText(/John Doe/i)).toBeTruthy();
    expect(screen.queryByText(/Jane Smith/i)).toBeNull();
  });

  test('filters reservations by date', () => {
    const mockContextValue: ReservationContextType = {
      reservations: [
        {
          reservationNum: 1,
          customer: {
            firstName: 'John',
            lastName: 'Doe',
            gender: 'M',
            address: {
              street: '123 Main St',
              number: '1',
              postalCode: '12345',
              municipality: 'City',
              country: 'Country',
            },
            phone: '123456789',
            email: 'john.doe@example.com',
            password: 'password123',
            role: 'CUSTOMER',
            registrationDate: '2025-01-01',
          },
          retrievalDate: '2025-04-15T10:00:00Z',
          reservationDate: '2025-04-10T10:00:00Z',
          status: 'TO_RETRIEVE',
        },
        {
          reservationNum: 2,
          customer: {
            firstName: 'Jane',
            lastName: 'Smith',
            gender: 'F',
            address: {
              street: '456 Another St',
              number: '2',
              postalCode: '67890',
              municipality: 'Another City',
              country: 'Another Country',
            },
            phone: '987654321',
            email: 'jane.smith@example.com',
            password: 'password123',
            role: 'CUSTOMER',
            registrationDate: '2025-01-02',
          },
          retrievalDate: '2025-04-16T10:00:00Z',
          reservationDate: '2025-04-11T10:00:00Z',
          status: 'RETRIEVED',
        },
      ],
      loading: false,
      error: null,
      refreshReservations: vi.fn(),
      updateStatus: vi.fn(),
      loadReservationDetails: function (): Promise<ReservationLine[] | null> {
        throw new Error('Function not implemented.');
      },
      loadAllReservations: vi.fn(),
    };

    const mockVolunteerContextValue = {
      token: 'mockToken',
      loginVolunteer: vi.fn(),
      clearVolunteer: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockVolunteerContextValue}>
            <ReservationContext.Provider value={mockContextValue}>
              <ReservationListPage />
            </ReservationContext.Provider>
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/John Doe/i)).toBeTruthy();
    expect(screen.getByText(/Jane Smith/i)).toBeTruthy();

    const datePicker = screen.getByLabelText(/Date de récupération/i);
    fireEvent.change(datePicker, { target: { value: '15/04/2025' } });

    expect(screen.getByText(/John Doe/i)).toBeTruthy();
    expect(screen.queryByText(/Jane Smith/i)).toBeNull();
  });

  test('filters reservations by client name', () => {
    const mockContextValue: ReservationContextType = {
      reservations: [
        {
          reservationNum: 1,
          customer: {
            firstName: 'John',
            lastName: 'Doe',
            gender: 'M',
            address: {
              street: '123 Main St',
              number: '1',
              postalCode: '12345',
              municipality: 'City',
              country: 'Country',
            },
            phone: '123456789',
            email: 'john.doe@example.com',
            password: 'password123',
            role: 'CUSTOMER',
            registrationDate: '2025-01-01',
          },
          retrievalDate: '2025-04-15T10:00:00Z',
          reservationDate: '2025-04-10T10:00:00Z',
          status: 'TO_RETRIEVE',
        },
        {
          reservationNum: 2,
          customer: {
            firstName: 'Jane',
            lastName: 'Smith',
            gender: 'F',
            address: {
              street: '456 Another St',
              number: '2',
              postalCode: '67890',
              municipality: 'Another City',
              country: 'Another Country',
            },
            phone: '987654321',
            email: 'jane.smith@example.com',
            password: 'password123',
            role: 'CUSTOMER',
            registrationDate: '2025-01-02',
          },
          retrievalDate: '2025-04-16T10:00:00Z',
          reservationDate: '2025-04-11T10:00:00Z',
          status: 'RETRIEVED',
        },
      ],
      loading: false,
      error: null,
      refreshReservations: vi.fn(),
      updateStatus: vi.fn(),
      loadReservationDetails: vi.fn(),
      loadAllReservations: vi.fn(),
    };

    const mockVolunteerContextValue = {
      token: 'mockToken',
      loginVolunteer: vi.fn(),
      clearVolunteer: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockVolunteerContextValue}>
            <ReservationContext.Provider value={mockContextValue}>
              <ReservationListPage />
            </ReservationContext.Provider>
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/John Doe/i)).toBeTruthy();
    expect(screen.getByText(/Jane Smith/i)).toBeTruthy();

    const searchInput = screen.getByLabelText(/Rechercher un client/i);
    fireEvent.change(searchInput, { target: { value: 'Jane' } });

    expect(screen.getByText(/Jane Smith/i)).toBeTruthy();
    expect(screen.queryByText(/John Doe/i)).toBeNull();
  });

  test('calls updateStatus when a reservation status is changed', async () => {
    const mockUpdateStatus = vi.fn();

    const mockContextValue: ReservationContextType = {
      reservations: [
        {
          reservationNum: 1,
          customer: {
            firstName: 'John',
            lastName: 'Doe',
            gender: 'M',
            address: {
              street: '123 Main St',
              number: '1',
              postalCode: '12345',
              municipality: 'City',
              country: 'Country',
            },
            phone: '123456789',
            email: 'john.doe@example.com',
            password: 'password123',
            role: 'CUSTOMER',
            registrationDate: '2025-01-01',
          },
          retrievalDate: '2025-04-15T10:00:00Z',
          reservationDate: '2025-04-10T10:00:00Z',
          status: 'TO_RETRIEVE',
        },
      ],
      loading: false,
      error: null,
      refreshReservations: vi.fn(),
      updateStatus: mockUpdateStatus,
      loadReservationDetails: vi.fn(),
      loadAllReservations: vi.fn(),
    };

    const mockVolunteerContextValue = {
      token: 'mockToken',
      loginVolunteer: vi.fn(),
      clearVolunteer: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockVolunteerContextValue}>
            <ReservationContext.Provider value={mockContextValue}>
              <ReservationListPage />
            </ReservationContext.Provider>
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const retrieveButton = screen.getByText(/Récupérée/i);
    fireEvent.click(retrieveButton);

    await waitFor(() => {
      expect(mockUpdateStatus).toHaveBeenCalledWith(
        1,
        'RETRIEVED',
        'mockToken',
      );
    });
  });

  test('redirects to /login if the volunteer is not authenticated', () => {
    const mockContextValue = {
      token: null,
      loginVolunteer: vi.fn(),
      clearVolunteer: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockContextValue}>
            <ProtectedRoute allowVolunteer={true}>
              <ReservationListPage />
            </ProtectedRoute>
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Redirected to \/login/i)).toBeTruthy();
  });
});
