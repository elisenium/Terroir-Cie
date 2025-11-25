import { createContext, useState, useEffect, ReactNode } from 'react';
import {
  getNotificationsByProducerId,
  createNotification,
  updateNotificationStatus,
} from '../services/notificationService';
import { Notification, NotificationContextType } from '../types';
import { getAuthenticatedUser } from '../utils/session';

const defaultNotificationContext: NotificationContextType = {
  notifications: null,
  fetchNotifications: async () => {},
  addNotification: async () => {},
  selectedNotifications: [],
  updateNotification: async () => {},
  isPopoverOpen: false,
  anchorEl: null,
  openPopover: () => {},
  closePopover: () => {},
  getUnreadNotificationsCount: () => 0,
};

const NotificationContext = createContext<NotificationContextType>(
  defaultNotificationContext,
);

const NotificationContextProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[] | null>(
    null,
  );
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [selectedNotifications, setSelectedNotifications] = useState<number[]>(
    [],
  );

  const fetchNotifications = async () => {
    try {
      const user = getAuthenticatedUser();
      if (user?.id) {
        const data = await getNotificationsByProducerId(user.id);
        setNotifications(data);
        const readNotifications = data
          .filter(
            (notification: { status: string }) =>
              notification.status === 'READ',
          )
          .map(
            (notification: { notificationId: number }) =>
              notification.notificationId,
          );
        setSelectedNotifications(readNotifications);
      }
    } catch (error) {
      console.error(
        'Erreur lors de la récupération des notifications :',
        error,
      );
    }
  };

  const addNotification = async (batchId: number, reason: string | null) => {
    try {
      const newNotification = await createNotification(batchId, reason);
      if (newNotification !== undefined && newNotification !== null) {
        setNotifications((prevNotifications) =>
          prevNotifications
            ? [...prevNotifications, newNotification]
            : [newNotification],
        );
        await fetchNotifications();
      }
    } catch (error) {
      console.error('Erreur lors de la création de la notification :', error);
    }
  };

  const updateNotification = async (
    notificationNum: number,
    newStatus: string,
  ) => {
    try {
      await updateNotificationStatus(notificationNum, newStatus);
      setNotifications((prevNotifications) =>
        prevNotifications
          ? prevNotifications.map((notif) =>
              notif.notificationId === notificationNum
                ? { ...notif, status: newStatus }
                : notif,
            )
          : null,
      );
      if (newStatus === 'READ') {
        setSelectedNotifications((prev) => [...prev, notificationNum]);
        console.log(selectedNotifications);
      }
      await fetchNotifications();
    } catch (error) {
      console.error(
        'Erreur lors de la mise à jour du statut de la notification :',
        error,
      );
    }
  };

  const openPopover = (anchor: HTMLElement) => {
    setAnchorEl(anchor);
    setIsPopoverOpen(true);
  };

  const closePopover = () => {
    setAnchorEl(null);
    setIsPopoverOpen(false);
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const getUnreadNotificationsCount = () => {
    return notifications
      ? notifications.filter((notif) => notif.status === 'UNREAD').length
      : 0;
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        selectedNotifications,
        fetchNotifications,
        addNotification,
        updateNotification,
        isPopoverOpen,
        anchorEl,
        openPopover,
        closePopover,
        getUnreadNotificationsCount,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export { NotificationContextProvider, NotificationContext };
