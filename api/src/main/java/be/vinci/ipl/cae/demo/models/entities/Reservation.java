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
import java.sql.Timestamp;
import java.time.LocalDate;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;

/**
 * Reservation entity.
 */
@Entity
@Table(name = "reservations")
@Data
@NoArgsConstructor
public class Reservation {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "reservation_num")
  private Long reservationNum;

  /**
   * The enum Status.
   */
  @Getter
  @RequiredArgsConstructor
  public enum Status {
    /**
     * To retrieve status.
     */
    TO_RETRIEVE("to_retrieve"),
    /**
     * Retrieved status.
     */
    RETRIEVED("retrieved"),
    /**
     * Cancelled status.
     */
    CANCELLED("cancelled"),
    /**
     * Abandoned status.
     */
    ABANDONED("abandoned");

    private final String statusName;
  }

  @ManyToOne
  @JoinColumn(name = "customer", referencedColumnName = "user_id", nullable = false)
  private User customer;

  @Column(name = "retrieval_date", nullable = false)
  private LocalDate retrievalDate;

  @Column(name = "reservation_date", nullable = false,
      columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
  private Timestamp reservationDate;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, columnDefinition = "VARCHAR(11) DEFAULT 'TO_RETRIEVE'", length = 11)
  private Reservation.Status status;
}
