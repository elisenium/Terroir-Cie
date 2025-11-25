package be.vinci.ipl.cae.demo.models.dtos;

import be.vinci.ipl.cae.demo.models.entities.Notification.Status;
import java.time.LocalDate;
import lombok.Data;
import lombok.NoArgsConstructor;


/**
 * New notification DTO.
 */
@Data
@NoArgsConstructor
public class NewNotification {
  private Long notificationId;
  private Long batchId;
  private String refusalReason;
  private LocalDate notificationDate;
  private Status status;

}
