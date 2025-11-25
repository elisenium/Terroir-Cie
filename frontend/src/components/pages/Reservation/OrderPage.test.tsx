import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import OrderPage from './OrderPage';
import theme from '../../../themes';
import { CartContextProvider } from '../../../contexts/CartContext';
import { ReservationContextProvider } from '../../../contexts/ReservationContext';
import { UserContextProvider } from '../../../contexts/UserContext';

vi.mock('../../../services/reservationService', () => ({
  addReservation: vi.fn(),
  addReservationLine: vi.fn(),
}));

describe('OrderPage', () => {
  test('renders the empty cart message', () => {
    render(
      <UserContextProvider>
        <ReservationContextProvider>
          <CartContextProvider>
            <ThemeProvider theme={theme}>
              <MemoryRouter>
                <OrderPage />
              </MemoryRouter>
            </ThemeProvider>
          </CartContextProvider>
        </ReservationContextProvider>
      </UserContextProvider>,
    );

    const emptyCartMessage = screen.getByText(/Panier vide/i);
    expect(emptyCartMessage).toBeTruthy();
  });
});
