import { vi, describe, it, expect, afterEach, beforeEach } from 'vitest';
import {
  createNotification,
  getNotificationsByProducerId,
  updateNotificationStatus,
} from './notificationService';
import { getAuthenticatedUser } from '../utils/session';

vi.mock('../utils/session', () => ({
  getAuthenticatedUser: vi.fn(),
}));

globalThis.fetch = vi.fn();

describe('notificationService', () => {
  const mockToken = 'mockToken';
  const mockAuthenticatedUser = {
    id: 1,
    email: 'user@example.com',
    token: mockToken,
    rememberMe: true,
  };

  beforeEach(() => {
    vi.mocked(getAuthenticatedUser).mockReturnValue(mockAuthenticatedUser);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('createNotification', () => {
    it('should create a notification successfully', async () => {
      const batchId = 1;
      const reason = 'Out of stock';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await createNotification(batchId, reason);

      expect(fetch).toHaveBeenCalledWith('/api/batches/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `${mockToken}`,
        },
        body: JSON.stringify({
          batchId,
          status: 'UNREAD',
          refusalReason: reason,
        }),
      });
    });

    it('should create a notification without a reason', async () => {
      const batchId = 1;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await createNotification(batchId, null);

      expect(fetch).toHaveBeenCalledWith('/api/batches/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `${mockToken}`,
        },
        body: JSON.stringify({
          batchId,
          status: 'UNREAD',
          refusalReason: null,
        }),
      });
    });

    it('should throw an error if the response is not ok', async () => {
      const batchId = 1;
      const reason = 'Out of stock';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(createNotification(batchId, reason)).rejects.toThrow(
        'Erreur lors de la création de la notification',
      );
    });
  });

  describe('getNotificationsByProducerId', () => {
    it('should fetch notifications successfully', async () => {
      const producerId = 1;
      const mockNotifications = [
        { notificationId: 1, status: 'UNREAD', refusalReason: null },
        { notificationId: 2, status: 'READ', refusalReason: 'Out of stock' },
      ];

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockNotifications,
      } as Response);

      const result = await getNotificationsByProducerId(producerId);

      expect(fetch).toHaveBeenCalledWith(
        `/api/notifications/producer/${producerId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `${mockToken}`,
          },
        },
      );

      expect(result).toEqual(mockNotifications);
    });

    it('should throw an error if the response is not ok', async () => {
      const producerId = 1;

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as Response);

      await expect(getNotificationsByProducerId(producerId)).rejects.toThrow(
        'Erreur lors de la récupération des notifications',
      );
    });
  });

  describe('updateNotificationStatus', () => {
    it('should update the notification status successfully', async () => {
      const notificationNum = 1;
      const newStatus = 'READ';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await updateNotificationStatus(notificationNum, newStatus);

      expect(fetch).toHaveBeenCalledWith(
        `/api/notifications/${notificationNum}/status?newStatus=${newStatus}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `${mockToken}`,
          },
        },
      );
    });

    it('should throw an error if the response is not ok', async () => {
      const notificationNum = 1;
      const newStatus = 'READ';

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(
        updateNotificationStatus(notificationNum, newStatus),
      ).rejects.toThrow(
        'Erreur lors de la mise à jour du statut de la notification',
      );
    });
  });
});
