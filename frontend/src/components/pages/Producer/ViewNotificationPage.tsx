import { useContext } from 'react';
import { NotificationContext } from '../../../contexts/NotificationContext';
import {
  Popover,
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  IconButton,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { translateStatus } from '../../../utils/utils';
import theme from '../../../themes';
import { UserContext } from '../../../contexts/UserContext';

const ViewNotificationPage = () => {
  const {
    isPopoverOpen,
    anchorEl,
    closePopover,
    notifications,
    updateNotification,
    selectedNotifications,
  } = useContext(NotificationContext);
  const { authenticatedUser } = useContext(UserContext);

  if (!notifications || notifications.length === 0) {
    return (
      <Popover
        open={isPopoverOpen}
        anchorEl={anchorEl}
        onClose={closePopover}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
      >
        <Box sx={{ padding: 2, width: 300 }}>
          <Typography variant="body2">Aucune notification</Typography>
        </Box>
      </Popover>
    );
  }

  const sortedNotifications = [...notifications].sort((a, b) => {
    if (a.status === 'UNREAD' && b.status !== 'UNREAD') return -1;
    if (a.status !== 'UNREAD' && b.status === 'UNREAD') return 1;
    return 0;
  });

  const toggleCheck = async (notificationId: number) => {
    const token = authenticatedUser?.token;

    if (!token) {
      throw new Error('Utilisateur non authentifié.');
    }
    if (!selectedNotifications.includes(notificationId)) {
      try {
        await updateNotification(notificationId, 'READ', token);
        console.log(`Notification ${notificationId} mise à jour avec succès`);
      } catch (error) {
        console.error(
          `Erreur lors de la mise à jour de la notification ${notificationId}:`,
          error,
        );
      }
    }
  };

  const checkAllNotifications = async () => {
    const token = authenticatedUser?.token;

    if (!token) {
      throw new Error('Utilisateur non authentifié.');
    }
    const allNotificationIds = notifications.map(
      (notification) => notification.notificationId,
    );

    try {
      await Promise.all(
        allNotificationIds.map((notificationId) =>
          updateNotification(notificationId, 'READ', token),
        ),
      );
      console.log('Toutes les notifications ont été mises à jour avec succès');
    } catch (error) {
      console.error(
        'Erreur lors de la mise à jour de toutes les notifications :',
        error,
      );
    }
  };

  return (
    <Popover
      open={isPopoverOpen}
      anchorEl={anchorEl}
      onClose={closePopover}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'center',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'center',
      }}
    >
      <Box sx={{ padding: 2, width: 300 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant="h6">Notifications</Typography>
          <IconButton
            onClick={checkAllNotifications}
            disabled={notifications.every(
              (notification) => notification.status === 'READ',
            )}
            sx={{
              color: notifications.every(
                (notification) => notification.status === 'READ',
              )
                ? theme.palette.customColors.green
                : theme.palette.customColors.orange,
              '&.Mui-disabled': {
                color: theme.palette.customColors.green,
              },
            }}
          >
            {notifications.every(
              (notification) => notification.status === 'READ',
            ) ? (
              <CheckCircleIcon />
            ) : (
              <CheckCircleOutlineIcon />
            )}
          </IconButton>
        </Box>
        <List>
          {sortedNotifications.map((notification, index) => (
            <div key={notification.notificationId}>
              <ListItem
                secondaryAction={
                  <IconButton
                    onClick={() => toggleCheck(notification.notificationId)}
                    disabled={selectedNotifications.includes(
                      notification.notificationId,
                    )}
                    sx={{
                      color: selectedNotifications.includes(
                        notification.notificationId,
                      )
                        ? theme.palette.customColors.green
                        : theme.palette.customColors.orange,
                      '&.Mui-disabled': {
                        color: theme.palette.customColors.green,
                      },
                    }}
                  >
                    {selectedNotifications.includes(
                      notification.notificationId,
                    ) ? (
                      <CheckCircleIcon />
                    ) : (
                      <CheckCircleOutlineIcon />
                    )}
                  </IconButton>
                }
              >
                <ListItemText
                  primary={
                    '"Lot de ' +
                    notification.batch?.product?.name +
                    '" ' +
                    translateStatus(notification.batch?.status)
                  }
                  secondary={notification.refusalReason}
                />
              </ListItem>
              {index < notifications.length - 1 && <Divider />}
            </div>
          ))}
        </List>
      </Box>
    </Popover>
  );
};

export default ViewNotificationPage;
