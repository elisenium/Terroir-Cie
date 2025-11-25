import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import RegisterPage from './RegisterPage';
import { UserContext } from '../../../contexts/UserContext';
import theme from '../../../themes';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe('RegisterPage', () => {
  test('renders a form and submits successfully when all fields are valid', async () => {
    const registerUserMock = vi.fn().mockResolvedValueOnce({});
    const navigateMock = vi.fn();
    const mockContextValue = {
      authenticatedUser: undefined,
      registerUser: registerUserMock,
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
        password: 'password',
        role: 'user',
        registrationDate: new Date().toISOString(),
      },
    };

    vi.mocked(useNavigate).mockReturnValue(navigateMock);

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <RegisterPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByLabelText(/Madame/i));
    fireEvent.change(screen.getByLabelText('Nom*', { selector: 'input' }), {
      target: { value: 'Dubois' },
    });
    fireEvent.change(screen.getByLabelText('Prénom*', { selector: 'input' }), {
      target: { value: 'Marie' },
    });
    fireEvent.change(screen.getByLabelText('Rue*', { selector: 'input' }), {
      target: { value: 'Rue des Acacias' },
    });
    fireEvent.change(screen.getByLabelText('Numéro*', { selector: 'input' }), {
      target: { value: '12' },
    });
    fireEvent.change(
      screen.getByLabelText('Code postal*', { selector: 'input' }),
      {
        target: { value: '6730' },
      },
    );
    fireEvent.change(screen.getByLabelText('Ville*', { selector: 'input' }), {
      target: { value: 'Valmont' },
    });
    fireEvent.change(
      screen.getByLabelText('Numéro de téléphone*', { selector: 'input' }),
      {
        target: { value: '474568932' },
      },
    );
    fireEvent.change(
      screen.getByLabelText('Adresse email*', { selector: 'input' }),
      {
        target: { value: 'marie.dubois89@valmont.be' },
      },
    );
    fireEvent.change(
      screen.getByLabelText('Mot de passe*', { selector: 'input' }),
      {
        target: { value: 'Mdp.123!' },
      },
    );
    fireEvent.change(
      screen.getByLabelText('Confirmation du mot de passe*', {
        selector: 'input',
      }),
      {
        target: { value: 'Mdp.123!' },
      },
    );

    fireEvent.click(screen.getByRole('button', { name: /Confirmer/i }));

    await waitFor(() => {
      expect(registerUserMock).toHaveBeenCalledTimes(1);
      expect(registerUserMock).toHaveBeenCalledWith({
        gender: 'F',
        lastName: 'Dubois',
        firstName: 'Marie',
        address: {
          street: 'Rue des Acacias',
          number: '12',
          poBox: '',
          postalCode: '6730',
          municipality: 'Valmont',
          country: 'Belgique',
        },
        phone: '+32 474 56 89 32',
        email: 'marie.dubois89@valmont.be',
        password: 'Mdp.123!',
        role: 'CUSTOMER',
        registrationDate: expect.any(String),
      });
    });

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/login');
    });
  });

  test('displays validation errors when required fields are missing', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <RegisterPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Confirmer/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Veuillez remplir tous les champs obligatoires/i),
      ).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText('Nom*', { selector: 'input' }), {
      target: { value: 'Leroy' },
    });
    fireEvent.change(screen.getByLabelText('Prénom*', { selector: 'input' }), {
      target: { value: 'Thomas' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirmer/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Veuillez remplir tous les champs obligatoires/i),
      ).toBeTruthy();
    });
  });
});
test('displays error message when registration fails due to email already in use', async () => {
  const registerUserMock = vi
    .fn()
    .mockRejectedValue(new Error('Cet email est déjà utilisé'));
  const mockContextValue = {
    authenticatedUser: undefined,
    registerUser: registerUserMock,
    registerManager: vi.fn(),
    registerProducer: vi.fn(),
    loginUser: vi.fn(),
    clearUser: vi.fn(),
    changePassword: vi.fn(),
    userDetails: null,
  };

  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <UserContext.Provider value={mockContextValue}>
          <RegisterPage />
        </UserContext.Provider>
      </MemoryRouter>
    </ThemeProvider>,
  );

  fireEvent.click(screen.getByLabelText(/Madame/i));
  fireEvent.change(screen.getByLabelText('Nom*', { selector: 'input' }), {
    target: { value: 'Dubois' },
  });
  fireEvent.change(screen.getByLabelText('Prénom*', { selector: 'input' }), {
    target: { value: 'Marie' },
  });
  fireEvent.change(screen.getByLabelText('Rue*', { selector: 'input' }), {
    target: { value: 'Rue des Acacias' },
  });
  fireEvent.change(screen.getByLabelText('Numéro*', { selector: 'input' }), {
    target: { value: '12' },
  });
  fireEvent.change(
    screen.getByLabelText('Code postal*', { selector: 'input' }),
    {
      target: { value: '6730' },
    },
  );
  fireEvent.change(screen.getByLabelText('Ville*', { selector: 'input' }), {
    target: { value: 'Valmont' },
  });
  fireEvent.change(
    screen.getByLabelText('Numéro de téléphone*', { selector: 'input' }),
    {
      target: { value: '+32 474 56 89 32' },
    },
  );
  fireEvent.change(
    screen.getByLabelText('Adresse email*', { selector: 'input' }),
    {
      target: { value: 'marie.dubois89@valmont.be' },
    },
  );
  fireEvent.change(
    screen.getByLabelText('Mot de passe*', { selector: 'input' }),
    {
      target: { value: 'Mdp.123!' },
    },
  );
  fireEvent.change(
    screen.getByLabelText('Confirmation du mot de passe*', {
      selector: 'input',
    }),
    {
      target: { value: 'Mdp.123!' },
    },
  );

  fireEvent.click(screen.getByRole('button', { name: /Confirmer/i }));

  await waitFor(() => {
    expect(screen.getByText('Cet email est déjà utilisé')).toBeTruthy();
  });

  expect(registerUserMock).toHaveBeenCalled();
});
