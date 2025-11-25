package be.vinci.ipl.cae.demo.services;

import static org.junit.jupiter.api.Assertions.*;

import be.vinci.ipl.cae.demo.exceptions.BusinessException;
import be.vinci.ipl.cae.demo.exceptions.ResourceNotFoundException;
import be.vinci.ipl.cae.demo.models.dtos.NewNotification;
import be.vinci.ipl.cae.demo.models.entities.Batch;
import be.vinci.ipl.cae.demo.models.entities.Notification;
import be.vinci.ipl.cae.demo.repositories.BatchRepository;
import be.vinci.ipl.cae.demo.repositories.NotificationRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {
  @Mock
  private NotificationRepository notificationRepository;

  @Mock
  private BatchRepository batchRepository;

  @InjectMocks
  private NotificationService notificationService;

  private Batch batch;

  @BeforeEach
  void setUp() {
    batch = Mockito.mock(Batch.class);
    batch.setBatchId(1L);

  }

  @Test
  void testCreateNotificationSuccess() {
    NewNotification newNotification = new NewNotification();
    newNotification.setBatchId(1L);
    newNotification.setRefusalReason("Reason");

    Mockito.when(batchRepository.findById(1L)).thenReturn(Optional.of(batch));

    Notification notification = notificationService.createNotification(newNotification, 1L);

    assertAll(
        () -> assertNotNull(notification),
        () -> assertEquals("Reason", notification.getRefusalReason())
    );

    Mockito.verify(notificationRepository, Mockito.times(1)).save(notification);
  }

  @Test
  void testCreateNotificationBatchNotFound() {
    NewNotification newNotification = new NewNotification();
    newNotification.setBatchId(2L);
    newNotification.setRefusalReason("Reason");

    Mockito.when(batchRepository.findById(2L)).thenReturn(Optional.empty());

    assertAll(
        () -> assertThrows(ResourceNotFoundException.class, () ->
            notificationService.createNotification(newNotification, 2L))
    );

  }

}