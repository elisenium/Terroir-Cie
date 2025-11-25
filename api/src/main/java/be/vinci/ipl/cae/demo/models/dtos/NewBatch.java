package be.vinci.ipl.cae.demo.models.dtos;

import java.time.LocalDate;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * New batch DTOS.
 */
@Data
@NoArgsConstructor
public class NewBatch {
  private Long producerId;
  private Double unitPrice;
  private int quantity;
  private String productName;
  private Long productType;
  private String productDescription;
  private Long productUnit;
  private LocalDate availabilityDate;
  private Long photoId;
}
