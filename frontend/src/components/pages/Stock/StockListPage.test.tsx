import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import StockListPage from '../Stock/StockListPage';
import { VolunteerContext } from '../../../contexts/VolunteerContext';
import theme from '../../../themes';
import ProtectedRoute from '../../ProtectedRoute/ProtectedRoute';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    Navigate: ({ to }: { to: string }) => <div>Redirected to {to}</div>,
  };
});

describe('StockListPage', () => {
  test('renders the stock list page with the correct title when authenticated', () => {
    const mockContextValue = {
      token: 'mockToken',
      loginVolunteer: vi.fn(),
      clearVolunteer: vi.fn(),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <VolunteerContext.Provider value={mockContextValue}>
            <StockListPage />
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Gestion de stocks/i)).toBeTruthy();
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
              <StockListPage />
            </ProtectedRoute>
          </VolunteerContext.Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText(/Redirected to \/login/i)).toBeTruthy();
  });
});
