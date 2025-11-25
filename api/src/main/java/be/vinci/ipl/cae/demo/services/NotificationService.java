package be.vinci.ipl.cae.demo.services;

import be.vinci.ipl.cae.demo.exceptions.BusinessException;
import be.vinci.ipl.cae.demo.exceptions.ResourceNotFoundException;
import be.vinci.ipl.cae.demo.models.dtos.NewNotification;
import be.vinci.ipl.cae.demo.models.entities.Batch;
import be.vinci.ipl.cae.demo.models.entities.Notification;
import be.vinci.ipl.cae.demo.models.entities.Notification.Status;
import be.vinci.ipl.cae.demo.repositories.BatchRepository;
import be.vinci.ipl.cae.demo.repositories.NotificationRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;


/**
 * Notification service.
 * */
@Service
public class NotificationService {

  private final NotificationRepository notificationRepository;
  private final BatchRepository batchRepository;
  /**
   * Constructor for NotificationService.
   *
   * @param notificationRepository the notification repository
   * @param batchRepository the batch repository
   */

  public NotificationService(NotificationRepository notificationRepository,
      BatchRepository batchRepository) {
    this.notificationRepository = notificationRepository;
    this.batchRepository = batchRepository;
  }

  /**
   * Retrieve all notifications.
   *
   * @return a list of all notifications
   */

  public List<Notification> getAllNotifications() {
    return notificationRepository.findAll();
  }

  /**
   * Gets notification by id.
   *
   * @param id the id
   * @return the notification by id
   */
  public Notification getNotificationById(Long id) {
    return notificationRepository.findById(id).orElse(null);
  }

  /**
   * Create a new notification.
   *
   * @param newNotification the new notification
   * @param batchId the ID of the batch
   * @return the created notification
   */

  public Notification createNotification(NewNotification newNotification, Long batchId) {
    Notification notification = new Notification();
    Batch batch = batchRepository.findById(batchId)
        .orElseThrow(() -> new ResourceNotFoundException("Batch not found with ID: " + batchId));
    notification.setBatch(batch);
    notification.setRefusalReason(newNotification.getRefusalReason());
    notification.setStatus(Status.UNREAD);
    notification.setNotificationDate(LocalDate.now());
    notificationRepository.save(notification);
    return notification;
  }

  /**
   * Retrieve notifications by producer id.
   *
   * @return a list of all notifications by producer id
   */

  public List<Notification> getNotificationsByProducerId(Long producerId) {
    return notificationRepository.findNotificationsByBatchProducerUserId(producerId);
  }

  /**
   * Updates the status of a notification in the database.
   *
   * @param notificationNum the ID of the notification to update
   * @param newStatus      the new status to set for the reservation
   * @throws IllegalArgumentException if the provided status is null
   * @throws RuntimeException         if the reservation is not found
   */
  public void updateNotificationStatus(Long notificationNum, Notification.Status newStatus) {
    if (newStatus == null) {
      throw new BusinessException("Invalid status");
    }
    Notification notification = notificationRepository.findById(notificationNum)
            .orElseThrow(() -> new ResourceNotFoundException(Notification.class));

    notification.setStatus(newStatus);
    notificationRepository.save(notification);
  }
}