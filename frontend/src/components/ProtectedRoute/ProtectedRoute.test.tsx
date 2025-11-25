import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import ProtectedRoute from './ProtectedRoute';
import { UserContext } from '../../contexts/UserContext';
import { VolunteerContext } from '../../contexts/VolunteerContext';
import theme from '../../themes';
import { AuthenticatedUser, MaybeAuthenticatedUser } from '../../types'; // Import the types

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    Navigate: ({ to }: { to: string }) => <div>Redirected to {to}</div>,
  };
});

describe('ProtectedRoute', () => {
  test('redirects to /login if the user is not authenticated', () => {
    const mockContextValue = {
      authenticatedUser: undefined as MaybeAuthenticatedUser,
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
      userDetails: null,
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ProtectedRoute>
              <div>Protected Content</div>
            </ProtectedRoute>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Redirected to \/login/i)).toBeTruthy();
  });

  test('renders child components if the user is authenticated', () => {
    const mockContextValue = {
      authenticatedUser: {
        email: 'testuser@example.com',
        token: 'mockToken',
        rememberMe: true,
      } as AuthenticatedUser, // Explicitly cast to AuthenticatedUser
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
      userDetails: {
        gender: 'male',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          addressId: 4,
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
        role: 'user',
        registrationDate: new Date().toISOString(),
      },
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ProtectedRoute>
              <div>Protected Content</div>
            </ProtectedRoute>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Protected Content/i)).toBeTruthy();
  });

  test('redirects to / if the user is a customer', () => {
    const mockContextValue = {
      authenticatedUser: {
        id: 1,
        email: 'testuser@example.com',
        token: 'mockToken',
        rememberMe: true,
      },
      userDetails: {
        role: 'CUSTOMER',
        gender: 'male',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          addressId: 1,
          street: '123 Main St',
          number: '1',
          poBox: 'b',
          postalCode: '12345',
          municipality: 'City',
          country: 'Country',
        },
        phone: '123456789',
        email: 'testuser@example.com',
        password: 'password',
        registrationDate: new Date().toISOString(),
      },
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ProtectedRoute allowedRoles={['MANAGER']}>
              <div>Manager Content</div>
            </ProtectedRoute>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Redirected to \//i)).toBeTruthy();
  });

  test('redirects to /login if userDetails is null', () => {
    const mockContextValue = {
      authenticatedUser: undefined,
      userDetails: null,
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ProtectedRoute allowedRoles={['MANAGER']}>
              <div>Manager Content</div>
            </ProtectedRoute>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Redirected to \/login/i)).toBeTruthy();
  });

  test('renders child components if the user is a manager', () => {
    const mockContextValue = {
      authenticatedUser: {
        id: 2,
        email: 'testuser@example.com',
        token: 'mockToken',
        rememberMe: true,
      },
      userDetails: {
        role: 'MANAGER',
        gender: 'male',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          addressId: 1,
          street: '123 Main St',
          number: '1',
          poBox: 'b',
          postalCode: '12345',
          municipality: 'City',
          country: 'Country',
        },
        phone: '123456789',
        email: 'testuser@example.com',
        password: 'password',
        registrationDate: new Date().toISOString(),
        createdBy: 'admin',
      },
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ProtectedRoute allowedRoles={['MANAGER']}>
              <div>Manager Content</div>
            </ProtectedRoute>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Manager Content/i)).toBeTruthy();
  });

  test('redirects to /producer/my-batch if the user is a producer', () => {
    const mockContextValue = {
      authenticatedUser: {
        id: 3,
        email: 'testproducer@example.com',
        token: 'mockToken',
        rememberMe: true,
      },
      userDetails: {
        role: 'PRODUCER',
        gender: 'male',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          addressId: 1,
          street: '123 Producer St',
          number: '57',
          poBox: 'd',
          postalCode: '46748',
          municipality: 'City',
          country: 'Country',
        },
        phone: '964854367',
        email: 'testproducer@example.com',
        password: 'password',
        registrationDate: new Date().toISOString(),
        companyName: 'Test Company',
      },
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ProtectedRoute allowedRoles={['MANAGER']}>
              <div>Manager Content</div>
            </ProtectedRoute>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(
      screen.getByText(/Redirected to \/producer\/my-batch/i),
    ).toBeTruthy();
  });

  test('redirects to /login if the user is not a producer', () => {
    const mockContextValue = {
      authenticatedUser: {
        id: 1, // Added the missing id property
        email: 'testuser@example.com',
        token: 'mockToken',
        rememberMe: true,
      },
      userDetails: {
        role: 'MANAGER',
        gender: 'male',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          addressId: 1,
          street: '123 Main St',
          number: '1',
          poBox: 'b',
          postalCode: '12345',
          municipality: 'City',
          country: 'Country',
        },
        phone: '123456789',
        email: 'testuser@example.com',
        password: 'password',
        registrationDate: new Date().toISOString(),
      },
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ProtectedRoute allowedRoles={['PRODUCER']}>
              <div>Producer Content</div>
            </ProtectedRoute>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Redirected to \//i)).toBeTruthy();
  });

  test('redirects to /login if userDetails is null', () => {
    const mockContextValue = {
      authenticatedUser: undefined, // Adjusted to match the expected type
      userDetails: null, // No user details
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ProtectedRoute allowedRoles={['PRODUCER']}>
              <div>Producer Content</div>
            </ProtectedRoute>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Redirected to \//i)).toBeTruthy();
  });

  test('renders child components if the user is a producer', () => {
    const mockContextValue = {
      authenticatedUser: {
        id: 1,
        email: 'testuser@example.com',
        token: 'mockToken',
        rememberMe: true,
      },
      userDetails: {
        role: 'PRODUCER',
        gender: 'male',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          addressId: 1,
          street: '123 Main St',
          number: '1',
          poBox: 'b',
          postalCode: '12345',
          municipality: 'City',
          country: 'Country',
        },
        phone: '123456789',
        email: 'testuser@example.com',
        password: 'password',
        registrationDate: new Date().toISOString(),
      },
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <ProtectedRoute allowedRoles={['PRODUCER']}>
              <div>Producer Content</div>
            </ProtectedRoute>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Producer Content/i)).toBeTruthy();
  });

  test('redirects to /login if the volunteer is not authenticated', () => {
    const mockContextValue = {
      token: null, // No token
      loginVolunteer: vi.fn(),
      clearVolunteer: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockContextValue}>
            <ProtectedRoute allowVolunteer={true}>
              <div>Protected Content</div>
            </ProtectedRoute>
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Redirected to \/login/i)).toBeTruthy();
  });

  test('renders child components if the volunteer is authenticated', () => {
    const mockContextValue = {
      token: 'mockToken', // Valid token, so authenticated
      loginVolunteer: vi.fn(),
      clearVolunteer: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockContextValue}>
            <ProtectedRoute allowVolunteer={true}>
              <div>Protected Content</div>
            </ProtectedRoute>
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Protected Content/i)).toBeTruthy();
  });

  test('shows loading screen and renders child components if the user is authenticated', () => {
    const mockUserContext = {
      authenticatedUser: {
        email: 'test@example.com',
        token: 'mockToken',
      } as AuthenticatedUser,
      userDetails: null, // User details are not yet loaded
      clearUser: vi.fn(),
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      changePassword: vi.fn(),
    };
    const mockVolunteerContext = {
      token: null, // No token
      loginVolunteer: vi.fn(),
      clearVolunteer: vi.fn(),
    };

    const { rerender } = render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockUserContext}>
            <VolunteerContext.Provider value={mockVolunteerContext}>
              <ProtectedRoute>
                <div>Protected Content</div>
              </ProtectedRoute>
            </VolunteerContext.Provider>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    // Checks that the loading screen is displayed
    expect(screen.getByText(/Chargement.../i)).toBeTruthy();

    // Simulates loaded user details
    const updatedUserContext = {
      ...mockUserContext,
      userDetails: {
        role: 'MANAGER',
        email: 'test@example.com',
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
        password: 'password',
        registrationDate: new Date().toISOString(),
      },
    };

    rerender(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={updatedUserContext}>
            <VolunteerContext.Provider value={mockVolunteerContext}>
              <ProtectedRoute>
                <div>Protected Content</div>
              </ProtectedRoute>
            </VolunteerContext.Provider>
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    // Checks that the loading screen is no longer displayed
    expect(screen.getByText(/Protected Content/i)).toBeTruthy();
  });
});
