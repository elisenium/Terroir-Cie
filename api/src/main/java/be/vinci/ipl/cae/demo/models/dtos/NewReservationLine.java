package be.vinci.ipl.cae.demo.models.dtos;

import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * New reservation line DTOS.
 */
@Data
@NoArgsConstructor
public class NewReservationLine {
  private Long batchId;
  private Long reservationNum;
  private int quantity;
}
