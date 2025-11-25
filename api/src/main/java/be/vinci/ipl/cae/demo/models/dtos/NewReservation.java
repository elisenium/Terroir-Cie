package be.vinci.ipl.cae.demo.models.dtos;

import be.vinci.ipl.cae.demo.models.entities.Reservation.Status;
import java.sql.Timestamp;
import java.time.LocalDate;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * New reservation DTOS.
 */
@Data
@NoArgsConstructor
public class NewReservation {
  private Long customerId;
  private LocalDate retrievalDate;
  private Timestamp reservationDate;
  private Status status;

}
