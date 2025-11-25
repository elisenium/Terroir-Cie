import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import UserPage from './UserPage';
import { UserContext } from '../../../contexts/UserContext';
import theme from '../../../themes';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
    loadAllReservations: vi.fn(),
  };
});

describe('UserPage', () => {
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

  test('displays loading message when userDetails is not available', () => {
    const mockContextWithoutUserDetails = {
      ...mockContextValue,
      userDetails: null,
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextWithoutUserDetails}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(
      screen.getByText(/Chargement des informations utilisateur.../i),
    ).toBeTruthy();
  });

  test('displays correct welcome message based on user gender', () => {
    const mockFemaleUser = {
      ...mockContextValue,
      userDetails: {
        ...mockContextValue.userDetails,
        gender: 'F',
        firstName: 'Jane',
        lastName: 'Doe',
      },
    };

    const mockMaleUser = {
      ...mockContextValue,
      userDetails: {
        ...mockContextValue.userDetails,
        gender: 'M',
        firstName: 'John',
        lastName: 'Doe',
      },
    };

    const mockOtherUser = {
      ...mockContextValue,
      userDetails: {
        ...mockContextValue.userDetails,
        gender: 'O',
        firstName: 'Alex',
        lastName: 'Smith',
      },
    };

    // Test for female user
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockFemaleUser}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );
    expect(screen.getByText(/Bienvenue Madame Jane Doe !/i)).toBeTruthy();

    // Test for male user
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockMaleUser}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );
    expect(screen.getByText(/Bienvenue Monsieur John Doe !/i)).toBeTruthy();

    // Test for other gender
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockOtherUser}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );
    expect(screen.getByText(/Bienvenue Alex Smith !/i)).toBeTruthy();
  });

  test('displays success message when password is changed successfully', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const editPasswordButton = screen.getByRole('button', {
      name: /Modifier le mot de passe/i,
    });
    fireEvent.click(editPasswordButton);

    const oldPasswordInput = screen.getByLabelText(/Ancien mot de passe/i);
    const newPasswordInput = screen.getByLabelText(/Nouveau mot de passe/i);
    const confirmPasswordInput = screen.getByLabelText(
      /Confirmer le mot de passe/i,
    );
    const submitButton = screen.getByRole('button', {
      name: /Enregistrer/i,
    });

    fireEvent.change(oldPasswordInput, {
      target: { value: 'OldPassword123!' },
    });
    fireEvent.change(newPasswordInput, { target: { value: 'Password123!' } });
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'Password123!' },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockChangePassword).toHaveBeenCalledWith(
        'OldPassword123!',
        'Password123!',
        'Password123!',
      );
    });

    expect(
      await screen.findByText(/Mot de passe modifié avec succès./i),
    ).toBeTruthy();
  });

  test('displays error message when password change fails', async () => {
    mockChangePassword.mockRejectedValueOnce(new Error('Erreur API'));

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const editPasswordButton = screen.getByRole('button', {
      name: /Modifier le mot de passe/i,
    });
    fireEvent.click(editPasswordButton);

    const oldPasswordInput = screen.getByLabelText(/Ancien mot de passe/i);
    const newPasswordInput = screen.getByLabelText(/Nouveau mot de passe/i);
    const confirmPasswordInput = screen.getByLabelText(
      /Confirmer le mot de passe/i,
    );
    const submitButton = screen.getByRole('button', {
      name: /Enregistrer/i,
    });

    fireEvent.change(oldPasswordInput, {
      target: { value: 'OldPassword123!' },
    });
    fireEvent.change(newPasswordInput, { target: { value: 'Password123!' } });
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'Password123!' },
    });
    fireEvent.click(submitButton);

    expect(await screen.findByText(/Erreur API/i)).toBeTruthy();
  });

  test('calls changePassword when passwords match and are valid', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const editPasswordButton = screen.getByRole('button', {
      name: /Modifier le mot de passe/i,
    });
    fireEvent.click(editPasswordButton);

    const oldPasswordInput = screen.getByLabelText(/Ancien mot de passe/i);
    const newPasswordInput = screen.getByLabelText(/Nouveau mot de passe/i);
    const confirmPasswordInput = screen.getByLabelText(
      /Confirmer le mot de passe/i,
    );
    const submitButton = screen.getByRole('button', {
      name: /Enregistrer/i,
    });

    fireEvent.change(oldPasswordInput, {
      target: { value: 'OldPassword123!' },
    });
    fireEvent.change(newPasswordInput, { target: { value: 'Password123!' } });
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'Password123!' },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockChangePassword).toHaveBeenCalledWith(
        'OldPassword123!',
        'Password123!',
        'Password123!',
      );
    });
    expect(
      await screen.findByText(/Mot de passe modifié avec succès./i),
    ).toBeTruthy();
  });

  test('displays an error message when passwords do not match', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const editPasswordButton = screen.getByRole('button', {
      name: /Modifier le mot de passe/i,
    });
    fireEvent.click(editPasswordButton);

    const oldPasswordInput = screen.getByLabelText(/Ancien mot de passe/i);
    const newPasswordInput = screen.getByLabelText(/Nouveau mot de passe/i);
    const confirmPasswordInput = screen.getByLabelText(
      /Confirmer le mot de passe/i,
    );
    const submitButton = screen.getByRole('button', {
      name: /Enregistrer/i,
    });

    fireEvent.change(oldPasswordInput, {
      target: { value: 'OldPassword123!' },
    });
    fireEvent.change(newPasswordInput, { target: { value: 'Password123!' } });
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'DifferentPassword123!' },
    });
    fireEvent.click(submitButton);

    expect(
      await screen.findByText(/Les mots de passe ne correspondent pas./i),
    ).toBeTruthy();
  });

  test('displays error when old password is missing', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const editPasswordButton = screen.getByRole('button', {
      name: /Modifier le mot de passe/i,
    });
    fireEvent.click(editPasswordButton);

    const newPasswordInput = screen.getByLabelText(/Nouveau mot de passe/i);
    const confirmPasswordInput = screen.getByLabelText(
      /Confirmer le mot de passe/i,
    );
    const submitButton = screen.getByRole('button', { name: /Enregistrer/i });

    fireEvent.change(newPasswordInput, { target: { value: 'Password123!' } });
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'Password123!' },
    });
    fireEvent.click(submitButton);

    expect(
      await screen.findByText(/Veuillez entrer votre ancien mot de passe./i),
    ).toBeTruthy();
  });

  test('displays error when new password is the same as old password', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const editPasswordButton = screen.getByRole('button', {
      name: /Modifier le mot de passe/i,
    });
    fireEvent.click(editPasswordButton);

    const oldPasswordInput = screen.getByLabelText(/Ancien mot de passe/i);
    const newPasswordInput = screen.getByLabelText(/Nouveau mot de passe/i);
    const confirmPasswordInput = screen.getByLabelText(
      /Confirmer le mot de passe/i,
    );
    const submitButton = screen.getByRole('button', { name: /Enregistrer/i });

    fireEvent.change(oldPasswordInput, { target: { value: 'Password123!' } });
    fireEvent.change(newPasswordInput, { target: { value: 'Password123!' } });
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'Password123!' },
    });
    fireEvent.click(submitButton);

    expect(
      await screen.findByText(
        /Le nouveau mot de passe doit être différent de l'ancien./i,
      ),
    ).toBeTruthy();
  });

  test('displays and updates password validation errors as the user types', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const editPasswordButton = screen.getByRole('button', {
      name: /Modifier le mot de passe/i,
    });
    fireEvent.click(editPasswordButton);

    const newPasswordInput = screen.getByLabelText(/Nouveau mot de passe/i);

    // Step 1 : Focus on the "New Password" field (shows all error messages)
    fireEvent.focus(newPasswordInput);

    expect(
      await screen.findByText(
        /Le mot de passe doit contenir au moins 8 caractères./i,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /Le mot de passe doit contenir au moins une majuscule./i,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /Le mot de passe doit contenir au moins une minuscule./i,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(/Le mot de passe doit contenir au moins un chiffre./i),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /Le mot de passe doit contenir au moins un caractère spécial./i,
      ),
    ).toBeTruthy();

    // Step 2 : Enter an invalid password ('short')
    fireEvent.change(newPasswordInput, { target: { value: 'short' } });

    expect(
      screen.queryByText(
        /Le mot de passe doit contenir au moins 8 caractères./i,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /Le mot de passe doit contenir au moins une majuscule./i,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(/Le mot de passe doit contenir au moins un chiffre./i),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /Le mot de passe doit contenir au moins un caractère spécial./i,
      ),
    ).toBeTruthy();
    expect(
      screen.queryByText(
        /Le mot de passe doit contenir au moins une minuscule./i,
      ),
    ).toBeNull();

    // Step 3 : Enter a partially valid password ('Short123')
    fireEvent.change(newPasswordInput, { target: { value: 'Short123' } });

    expect(
      screen.queryByText(
        /Le mot de passe doit contenir au moins 8 caractères./i,
      ),
    ).toBeNull();
    expect(
      screen.queryByText(
        /Le mot de passe doit contenir au moins une majuscule./i,
      ),
    ).toBeNull();
    expect(
      screen.queryByText(/Le mot de passe doit contenir au moins un chiffre./i),
    ).toBeNull();
    expect(
      screen.getByText(
        /Le mot de passe doit contenir au moins un caractère spécial./i,
      ),
    ).toBeTruthy();

    // Step 4 : Enter a valid password ('Short123!')
    fireEvent.change(newPasswordInput, { target: { value: 'Short123!' } });

    expect(
      screen.queryByText(
        /Le mot de passe doit contenir au moins 8 caractères./i,
      ),
    ).toBeNull();
    expect(
      screen.queryByText(
        /Le mot de passe doit contenir au moins une majuscule./i,
      ),
    ).toBeNull();
    expect(
      screen.queryByText(
        /Le mot de passe doit contenir au moins une minuscule./i,
      ),
    ).toBeNull();
    expect(
      screen.queryByText(/Le mot de passe doit contenir au moins un chiffre./i),
    ).toBeNull();
    expect(
      screen.queryByText(
        /Le mot de passe doit contenir au moins un caractère spécial./i,
      ),
    ).toBeNull();
  });

  test('resets password fields when "Annuler" is clicked', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <UserContext.Provider value={mockContextValue}>
            <UserPage />
          </UserContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const editPasswordButton = screen.getByRole('button', {
      name: /Modifier le mot de passe/i,
    });
    fireEvent.click(editPasswordButton);

    const oldPasswordInput = screen.getByLabelText(/Ancien mot de passe/i);
    const newPasswordInput = screen.getByLabelText(/Nouveau mot de passe/i);
    const confirmPasswordInput = screen.getByLabelText(
      /Confirmer le mot de passe/i,
    );
    const cancelButton = screen.getByRole('button', { name: /Annuler/i });

    fireEvent.change(oldPasswordInput, {
      target: { value: 'OldPassword123!' },
    });
    fireEvent.change(newPasswordInput, {
      target: { value: 'NewPassword123!' },
    });
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'NewPassword123!' },
    });

    fireEvent.click(cancelButton);

    fireEvent.click(editPasswordButton);

    const reopenedOldPasswordInput =
      screen.getByLabelText(/Ancien mot de passe/i);
    const reopenedNewPasswordInput =
      screen.getByLabelText(/Nouveau mot de passe/i);
    const reopenedConfirmPasswordInput = screen.getByLabelText(
      /Confirmer le mot de passe/i,
    );

    expect((reopenedOldPasswordInput as HTMLInputElement).value).toBe('');
    expect((reopenedNewPasswordInput as HTMLInputElement).value).toBe('');
    expect((reopenedConfirmPasswordInput as HTMLInputElement).value).toBe('');
  });
});
