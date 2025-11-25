package be.vinci.ipl.cae.demo.controllers;

import be.vinci.ipl.cae.demo.models.entities.Notification;
import be.vinci.ipl.cae.demo.services.NotificationService;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;



/**
 * Controller to handle requests related to notifications.
 */
@RestController
@AllArgsConstructor
@RequestMapping("/notifications")
public class NotificationController {
  private final NotificationService notificationService;

  /**
   * Gets all notifications.
   *
   * @return the all notifications
   */
  @GetMapping("")
  public Iterable<Notification> getAllNotifications() {
    return notificationService.getAllNotifications();
  }

  /**
   * Gets all notifications by producer.
   *
   * @return the all notifications
   */
  @GetMapping("/producer/{producerId}")
  public List<Notification> getNotificationsByProducerId(@PathVariable Long producerId) {
    return notificationService.getNotificationsByProducerId(producerId);
  }

  /**
   * Updates the status of a notification.
   *
   * @param notificationNum the ID of the notification to update
   * @param newStatus the new status to set for the notification
   * @throws ResponseStatusException if the notification is not found (404 Not Found)
   */
  @PutMapping("/{notificationNum}/status")
  public void updateNotificationStatus(
          @PathVariable Long notificationNum,
          @RequestParam Notification.Status newStatus
  ) {
    if (notificationService.getNotificationById(notificationNum) == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found");
    }
    notificationService.updateNotificationStatus(notificationNum, newStatus);
  }


}
