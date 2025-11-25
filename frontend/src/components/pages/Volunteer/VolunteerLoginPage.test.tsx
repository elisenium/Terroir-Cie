import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { describe, test, expect, vi } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import VolunteerLoginPage from './VolunteerLoginPage';
import { VolunteerContext } from '../../../contexts/VolunteerContext';
import theme from '../../../themes';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

describe('VolunteerLoginPage', () => {
  test('renders the volunteer login page correctly', () => {
    const mockContextValue = {
      loginVolunteer: vi.fn(),
      token: null, // Mock token value
      clearVolunteer: vi.fn(), // Mock clearVolunteer function
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockContextValue}>
            <VolunteerLoginPage />
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Portail bénévole/i)).toBeTruthy();

    expect(screen.getByLabelText(/Code/i)).toBeTruthy();

    expect(screen.getByRole('button', { name: /Confirmer/i })).toBeTruthy();
  });

  test('displays an error message if the code is empty', async () => {
    const mockContextValue = {
      loginVolunteer: vi.fn(),
      token: null, // Mock token value
      clearVolunteer: vi.fn(), // Mock clearVolunteer function
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockContextValue}>
            <VolunteerLoginPage />
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Confirmer/i }));

    expect(
      await screen.findByText(/Le code bénévole est requis/i),
    ).toBeTruthy();
  });

  test('displays an error message if the code is invalid', async () => {
    const mockContextValue = {
      loginVolunteer: vi.fn().mockRejectedValue(new Error('Code invalide')),
      token: null, // Mock token value
      clearVolunteer: vi.fn(), // Mock clearVolunteer function
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockContextValue}>
            <VolunteerLoginPage />
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Code/i), {
      target: { value: 'invalidCode' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Confirmer/i }));

    expect(await screen.findByText(/Code invalide/i)).toBeTruthy();
  });

  test('navigates to /volunteer-reservations-list on successful login', async () => {
    const loginVolunteerMock = vi.fn().mockResolvedValue({});
    const navigateMock = vi.fn();

    const mockContextValue = {
      loginVolunteer: loginVolunteerMock,
      token: null, // Mock token value
      clearVolunteer: vi.fn(), // Mock clearVolunteer function
    };

    vi.mocked(useNavigate).mockReturnValue(navigateMock);

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockContextValue}>
            <VolunteerLoginPage />
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Code/i), {
      target: { value: 'validCode' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Confirmer/i }));

    await waitFor(() => {
      expect(loginVolunteerMock).toHaveBeenCalledWith('validCode');
    });

    expect(navigateMock).toHaveBeenCalledWith('/reservations-list');
  });
});
