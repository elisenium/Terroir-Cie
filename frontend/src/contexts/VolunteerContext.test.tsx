import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { VolunteerContextProvider, VolunteerContext } from './VolunteerContext';

globalThis.fetch = vi.fn();

describe('VolunteerContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('provides default values', () => {
    render(
      <VolunteerContextProvider>
        <VolunteerContext.Consumer>
          {({ token, loginVolunteer, clearVolunteer }) => (
            <div>
              <div>Token: {token ?? 'null'}</div>
              <div>LoginVolunteer: {typeof loginVolunteer}</div>
              <div>ClearVolunteer: {typeof clearVolunteer}</div>
            </div>
          )}
        </VolunteerContext.Consumer>
      </VolunteerContextProvider>,
    );

    expect(screen.getByText(/Token: null/i)).toBeTruthy();
    expect(screen.getByText(/LoginVolunteer: function/i)).toBeTruthy();
    expect(screen.getByText(/ClearVolunteer: function/i)).toBeTruthy();
  });

  test('loginVolunteer sets token and stores it in localStorage', async () => {
    const mockToken = 'mockVolunteerToken';
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      text: async () => mockToken,
    } as Response);

    render(
      <VolunteerContextProvider>
        <VolunteerContext.Consumer>
          {({ token, loginVolunteer }) => (
            <div>
              <button onClick={() => loginVolunteer('validCode')}>Login</button>
              <div>Token: {token ?? 'null'}</div>
            </div>
          )}
        </VolunteerContext.Consumer>
      </VolunteerContextProvider>,
    );

    expect(screen.getByText(/Token: null/i)).toBeTruthy();

    fireEvent.click(screen.getByText(/Login/i));

    await waitFor(() => {
      expect(
        screen.getByText(new RegExp(`Token: ${mockToken}`, 'i')),
      ).toBeTruthy();
    });

    expect(localStorage.getItem('VolunteerToken')).toBe(mockToken);
  });

  test('clearVolunteer clears the token and removes it from localStorage', async () => {
    localStorage.setItem('VolunteerToken', 'mockVolunteerToken');

    render(
      <VolunteerContextProvider>
        <VolunteerContext.Consumer>
          {({ token, clearVolunteer }) => (
            <div>
              <button onClick={clearVolunteer}>Logout</button>
              <div>Token: {token ?? 'null'}</div>
            </div>
          )}
        </VolunteerContext.Consumer>
      </VolunteerContextProvider>,
    );

    expect(screen.getByText(/Token: mockVolunteerToken/i)).toBeTruthy();

    fireEvent.click(screen.getByText(/Logout/i));

    await waitFor(() => {
      expect(screen.getByText(/Token: null/i)).toBeTruthy();
    });

    expect(localStorage.getItem('VolunteerToken')).toBeNull();
  });

  test('loginVolunteer throws an error if the code is invalid', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
    } as Response);

    render(
      <VolunteerContextProvider>
        <VolunteerContext.Consumer>
          {({ loginVolunteer }) => (
            <div>
              <button
                onClick={async () => {
                  try {
                    await loginVolunteer('invalidCode');
                  } catch (err) {
                    expect(err).toEqual(new Error('Code invalide'));
                  }
                }}
              >
                Login
              </button>
            </div>
          )}
        </VolunteerContext.Consumer>
      </VolunteerContextProvider>,
    );

    fireEvent.click(screen.getByText(/Login/i));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/auths/volunteer-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify('invalidCode'),
      });
    });
  });
});
