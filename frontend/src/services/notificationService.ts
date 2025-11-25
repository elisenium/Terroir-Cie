import { getAuthenticatedUser } from '../utils/session';

export const createNotification = async (
  batchId: number,
  reason: string | null,
) => {
  const body: {
    batchId: number;
    status: string;
    refusalReason: string | null;
  } = {
    batchId,
    status: 'UNREAD',
    refusalReason: reason || null,
  };

  const response = await fetch(`/api/batches/notifications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: `${getAuthenticatedUser()?.token}`,
      }),
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error('Erreur lors de la création de la notification');
  }
};

export const getNotificationsByProducerId = async (producerId: number) => {
  const response = await fetch(`/api/notifications/producer/${producerId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: `${getAuthenticatedUser()?.token}`,
      }),
    },
  });

  if (!response.ok) {
    throw new Error('Erreur lors de la récupération des notifications');
  }

  return await response.json();
};

export const updateNotificationStatus = async (
  notificationNum: number,
  newStatus: string,
) => {
  const response = await fetch(
    `/api/notifications/${notificationNum}/status?newStatus=${newStatus}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(getAuthenticatedUser()?.token && {
          Authorization: `${getAuthenticatedUser()?.token}`,
        }),
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      'Erreur lors de la mise à jour du statut de la notification',
    );
  }
};
