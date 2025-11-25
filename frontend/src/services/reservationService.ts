import { Reservation, ReservationLine } from '../types';
import { getAuthenticatedUser } from '../utils/session';

export const fetchReservations = async (): Promise<Reservation[]> => {
  const response = await fetch('/api/reservations', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(
      `Erreur lors de la récupération des réservations : ${response.status} ${response.statusText}`,
    );
  }

  return await response.json();
};

export const fetchClientReservations = async (
  customerId: number,
): Promise<Reservation[]> => {
  const authenticatedUser = getAuthenticatedUser();

  if (!authenticatedUser || !authenticatedUser.token) {
    throw new Error('Utilisateur non authentifié.');
  }

  const response = await fetch(`/api/reservations/client?id=${customerId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `${authenticatedUser.token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Erreur lors de la récupération des réservations : ${response.status} ${response.statusText}`,
    );
  }

  return await response.json();
};

export const fetchReservationDetails = async (
  reservationNum: number,
): Promise<ReservationLine[]> => {
  const response = await fetch(`/api/reservations/${reservationNum}/lines`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(
      `Erreur lors de la récupération des détails de la réservation : ${response.status} ${response.statusText}`,
    );
  }

  return await response.json();
};

export const addReservation = async (
  customerId: number,
  retrievalDate: string,
): Promise<Reservation> => {
  const authenticatedUser = getAuthenticatedUser();

  if (!authenticatedUser || !authenticatedUser.token) {
    throw new Error('Utilisateur non authentifié.');
  }

  const response = await fetch('/api/reservations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `${authenticatedUser.token}`,
    },
    body: JSON.stringify({
      customerId,
      retrievalDate,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  return await response.json();
};

export const addReservationLine = async (
  batchId: number,
  reservationNum: number,
  quantity: number,
): Promise<ReservationLine> => {
  const authenticatedUser = getAuthenticatedUser();

  if (!authenticatedUser || !authenticatedUser.token) {
    throw new Error('Utilisateur non authentifié.');
  }
  const response = await fetch('/api/reservations/add-line', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `${authenticatedUser.token}`,
    },
    body: JSON.stringify({
      batchId,
      reservationNum,
      quantity,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  return await response.json();
};

export const updateReservationStatus = async (
  reservationNum: number,
  newStatus: 'CANCELLED' | 'RETRIEVED' | 'ABANDONED',
  token: string,
): Promise<void> => {
  if (!token) {
    throw new Error('Utilisateur non authentifié.');
  }

  const response = await fetch(
    `/api/reservations/${reservationNum}/status?newStatus=${newStatus}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `${token}`,
      },
    },
  );

  if (!response || !response.ok) {
    throw new Error(
      `Erreur lors de la mise à jour du statut : ${response.status} ${response.statusText}`,
    );
  }
};
