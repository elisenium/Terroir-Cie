package be.vinci.ipl.cae.demo.models.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;



/**
 * Notification entity.
 */
@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
public class Notification {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "notification_id")
private Long notificationId;
  /**
   * The enum Status.
  */

  @Getter
  @RequiredArgsConstructor
  public enum Status {
    /**
     * Read status.
     */
    READ("read"),
    /**
     * Unread status.
     */
    UNREAD("unread");

    private final String statusName;
  }

  @ManyToOne
  @JoinColumn(name = "batch", referencedColumnName = "batch_id", nullable = false, unique = true)
private Batch batch;

  @Column(name = "refusal_reason", length = 255, columnDefinition = "TEXT")
private String refusalReason;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, columnDefinition = "VARCHAR(6) DEFAULT 'UNREAD'", length = 6)
private Status status;

  @Column(name = "notification_date", nullable = false)
private LocalDate notificationDate;

}
