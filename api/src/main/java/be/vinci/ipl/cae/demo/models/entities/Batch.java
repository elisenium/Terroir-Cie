package be.vinci.ipl.cae.demo.models.entities;

import com.fasterxml.jackson.annotation.JsonFormat;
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
import jakarta.persistence.Version;
import java.time.LocalDate;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;

/**
 * Batch entity.
 */
@Entity
@Table(name = "batches")
@Data
@NoArgsConstructor
public class Batch {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "batch_id")
  private Long batchId;

  /**
   * The enum Status.
   */
  @Getter
  @RequiredArgsConstructor
  @JsonFormat(shape = JsonFormat.Shape.STRING)
  public enum Status {
    /**
     * Pending status.
     */
    PENDING("pending"),
    /**
     * Accepted status.
     */
    ACCEPTED("accepted"),
    /**
     * Denied status.
     */
    DENIED("denied"),
    /**
     * Delisted status.
     */
    DELISTED("delisted");

    private final String statusName;
  }

  @ManyToOne
  @JoinColumn(name = "product", referencedColumnName = "product_id", nullable = false)
  private Product product;

  @ManyToOne
  @JoinColumn(name = "producer_id", referencedColumnName = "user_id", nullable = false)
  private Producer producer;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, columnDefinition = "VARCHAR(10) DEFAULT 'PENDING'", length = 10)
  private Status status;

  @Column(name = "unit_price", nullable = false,
      columnDefinition = "DOUBLE PRECISION CHECK (unit_price > 0)")
  private Double unitPrice;

  @Column(name = "proposal_date", nullable = false,
      columnDefinition = "DATE DEFAULT CURRENT_DATE")
  private LocalDate proposalDate;

  @Column(name = "availability_date", nullable = false)
  private LocalDate availabilityDate;

  @Column(name = "delivery_date", nullable = true)
  private LocalDate deliveryDate;

  @ManyToOne
  @JoinColumn(name = "manager_id", referencedColumnName = "user_id", nullable = true)
  private Manager manager;

  @ManyToOne
  @JoinColumn(name = "photo", referencedColumnName = "photo_id")
  private Photo photo;

  @Column(name = "quantity", nullable = false,
      columnDefinition = "DOUBLE PRECISION CHECK (quantity > 0)")
  private double quantity;

  @Version
  @Column(name = "version", nullable = false, columnDefinition = "BIGINT DEFAULT 0")
  private long version;

}