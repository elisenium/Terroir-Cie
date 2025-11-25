import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import HomePage from './HomePage';
import theme from '../../../themes';
import { CartContextProvider } from '../../../contexts/CartContext';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

describe('HomePage', () => {
  test('renders the main heading', async () => {
    render(
      <CartContextProvider>
        <ThemeProvider theme={theme}>
          <MemoryRouter>
            <HomePage />
          </MemoryRouter>
        </ThemeProvider>
      </CartContextProvider>,
    );

    await waitFor(() => {
      const heading = screen.getByText(/Du champ à votre panier !/i);
      expect(heading).toBeTruthy();
    });
  });

  test('renders the body text', async () => {
    render(
      <CartContextProvider>
        <ThemeProvider theme={theme}>
          <MemoryRouter>
            <HomePage />
          </MemoryRouter>
        </ThemeProvider>
      </CartContextProvider>,
    );

    await waitFor(() => {
      const bodyText = screen.getByText(
        /Réservez aujourd’hui, récupérez en toute simplicité dans notre magasin/i,
      );
      expect(bodyText).toBeTruthy();
    });
  });

  test('renders the previous and next buttons', async () => {
    render(
      <CartContextProvider>
        <ThemeProvider theme={theme}>
          <MemoryRouter>
            <HomePage />
          </MemoryRouter>
        </ThemeProvider>
      </CartContextProvider>,
    );

    await waitFor(() => {
      const prevButton = screen.getByRole('button', { name: /back/i });
      const nextButton = screen.getByRole('button', { name: /forward/i });

      expect(prevButton).toBeTruthy();
      expect(nextButton).toBeTruthy();
    });
  });
});
