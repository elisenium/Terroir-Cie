import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import {
  describe,
  test,
  expect,
  vi,
  beforeEach,
  afterEach,
  MockedFunction,
} from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import LoginPage from './LoginPage';
import { UserContext } from '../../../contexts/UserContext';
import theme from '../../../themes';
import { UserContextType } from '../../../types';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

const renderWithUserContext = (context: UserContextType) => {
  return render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <UserContext.Provider value={context}>
          <LoginPage />
        </UserContext.Provider>
      </MemoryRouter>
    </ThemeProvider>,
  );
};

describe('LoginPage', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('renders a form with email and password inputs', () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    const emailInput = screen.getByLabelText(/adresse email/i);
    const passwordInput = screen.getByLabelText(/mot de passe/i);

    expect(emailInput).toBeTruthy();
    expect(passwordInput).toBeTruthy();
  });

  test('calls loginUser and navigates to homePage on successful login', async () => {
    const navigateMock = vi.fn();

    (useNavigate as MockedFunction<typeof useNavigate>).mockReturnValue(
      navigateMock,
    );

    const mockContextValue: UserContextType = {
      authenticatedUser: {
        id: 1,
        email: 'testuser@example.com',
        token: '',
        rememberMe: false,
      },
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: vi.fn(),
      clearUser: vi.fn(),
      changePassword: vi.fn(),
      userDetails: {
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
        role: 'user',
        registrationDate: new Date().toISOString(),
      },
    };

    renderWithUserContext(mockContextValue);

    const emailInput = screen.getByLabelText(/adresse email/i);
    const passwordInput = screen.getByLabelText(/mot de passe/i);
    const submitButton = screen.getByRole('button', { name: /confirmer/i });

    fireEvent.change(emailInput, { target: { value: 'testuser@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/');
    });
  });

  test('displays error message when loginUser throws an error', async () => {
    const loginUserMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Login failed'));
    const mockContextValue = {
      authenticatedUser: undefined,
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: loginUserMock,
      clearUser: vi.fn(),
      changePassword: vi.fn(),
      userDetails: null,
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <LoginPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const emailInput = screen.getByLabelText(/adresse email/i);
    const passwordInput = screen.getByLabelText(/mot de passe/i);
    const submitButton = screen.getByRole('button', { name: /confirmer/i });

    fireEvent.change(emailInput, { target: { value: 'testuser@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Email ou mot de passe incorrect')).toBeTruthy();
    });
  });

  test('calls loginUser with rememberMe set to true when checkbox is checked', async () => {
    const loginUserMock = vi.fn().mockResolvedValue(undefined);
    const navigateMock = vi.fn();

    (useNavigate as MockedFunction<typeof useNavigate>).mockReturnValue(
      navigateMock,
    );

    const mockContextValue = {
      authenticatedUser: undefined,
      registerUser: vi.fn(),
      registerManager: vi.fn(),
      registerProducer: vi.fn(),
      loginUser: loginUserMock,
      clearUser: vi.fn(),
      changePassword: vi.fn(),
      userDetails: {
        gender: 'male',
        lastName: 'Doe',
        firstName: 'John',
        address: {
          addressId: 8,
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
            <LoginPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const emailInput = screen.getByLabelText(/adresse email/i);
    const passwordInput = screen.getByLabelText(/mot de passe/i);
    const rememberMeCheckbox = screen.getByLabelText(/rester connecté/i);
    const submitButton = screen.getByRole('button', { name: /confirmer/i });

    fireEvent.change(emailInput, { target: { value: 'testuser@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password' } });
    fireEvent.click(rememberMeCheckbox);
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(loginUserMock).toHaveBeenCalledWith(
        { email: 'testuser@example.com', password: 'password' },
        true,
      );
    });
  });

  test('displays error message when password is empty', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    const emailInput = screen.getByLabelText(/adresse email/i);
    const submitButton = screen.getByRole('button', { name: /confirmer/i });

    fireEvent.change(emailInput, { target: { value: 'testuser@example.com' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Mot de passe requis')).toBeTruthy();
    });
  });

  test('displays error message when email is empty', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    const passwordInput = screen.getByLabelText(/mot de passe/i);
    const submitButton = screen.getByRole('button', { name: /confirmer/i });

    fireEvent.change(passwordInput, { target: { value: 'password' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Email requis')).toBeTruthy();
    });
  });

  test('displays error message when password and email are empty', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    const submitButton = screen.getByRole('button', { name: /confirmer/i });

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Email et mot de passe requis')).toBeTruthy();
    });
  });

  test('navigates to /register when "Inscrivez-vous" is clicked', () => {
    const navigateMock = vi.fn();
    vi.mocked(useNavigate).mockReturnValue(navigateMock);

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    const registerLink = screen.getByText(/inscrivez-vous/i);

    fireEvent.click(registerLink);

    expect(navigateMock).toHaveBeenCalledWith('/register');
  });

  test('toggles password visibility when the visibility icon is clicked', () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    const visibilityToggleButton = screen.getByRole('button', {
      name: /show password/i,
    });
    const passwordInput = screen.getByLabelText(
      /mot de passe/i,
    ) as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    // Click the visibility toggle button
    fireEvent.click(visibilityToggleButton);

    // After clicking, the password input should be of type "text"
    expect(passwordInput.type).toBe('text');

    // Click the visibility toggle button again
    fireEvent.click(screen.getByRole('button', { name: /hide password/i }));

    // After clicking again, the password input should be of type "password"
    expect(passwordInput.type).toBe('password');
  });
});
