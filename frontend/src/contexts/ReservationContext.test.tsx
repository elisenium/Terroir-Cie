import { render, waitFor } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest';
import {
  ReservationContext,
  ReservationContextProvider,
} from './ReservationContext';

globalThis.fetch = vi.fn();

vi.mock('../utils/session', () => ({
  getAuthenticatedUser: vi.fn(() => ({
    id: 1,
    token: 'mockToken',
  })),
}));

describe('ReservationContext', () => {
  test('provides default values', () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    render(
      <ReservationContextProvider>
        <ReservationContext.Consumer>
          {({
            reservations,
            loading,
            error,
            refreshReservations,
            updateStatus,
          }) => {
            expect(reservations).toBeNull();
            expect(loading).toBe(true);
            expect(error).toBeNull();
            expect(typeof refreshReservations).toBe('function');
            expect(typeof updateStatus).toBe('function');
            return null;
          }}
        </ReservationContext.Consumer>
      </ReservationContextProvider>,
    );
  });

  test('loads reservations successfully', async () => {
    const mockReservations = [
      {
        reservationNum: 1,
        customer: {
          firstName: 'John',
          lastName: 'Doe',
        },
        retrievalDate: '2025-04-15T10:00:00Z',
        status: 'TO_RETRIEVE',
      },
    ];

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockReservations,
    } as Response);

    render(
      <ReservationContextProvider>
        <ReservationContext.Consumer>
          {({ reservations, loading }) => {
            if (loading) {
              expect(loading).toBe(true);
            } else {
              expect(reservations).toEqual(mockReservations);
            }
            return null;
          }}
        </ReservationContext.Consumer>
      </ReservationContextProvider>,
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/reservations', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
    });
  });

  test('handles errors when loading reservations', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error('Network Error'));

    render(
      <ReservationContextProvider>
        <ReservationContext.Consumer>
          {({ error, loading }) => {
            if (loading) {
              expect(loading).toBe(true);
            } else {
              expect(error).toBe('Erreur lors du chargement des réservations.');
            }
            return null;
          }}
        </ReservationContext.Consumer>
      </ReservationContextProvider>,
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });
  });
  /*
  test('updates reservation status successfully', async () => {
    const mockReservations = [
      {
        reservationNum: 1,
        customer: {
          firstName: 'John',
          lastName: 'Doe',
        },
        retrievalDate: '2025-04-15T10:00:00Z',
        status: 'TO_RETRIEVE',
      },
    ];

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => mockReservations,
    } as Response);
    
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
    } as Response);

    render(
      <ReservationContextProvider>
        <ReservationContext.Consumer>
          {({ updateStatus }) => {
            const update = async () => {
              await updateStatus(1, 'CANCELLED', 'mockToken');
            };

            update();

            return null;
          }}
        </ReservationContext.Consumer>
      </ReservationContextProvider>,
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/reservations/1/status?newStatus=CANCELLED',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'mockToken',
          },
        },
      );
    });
  });
  */
});
