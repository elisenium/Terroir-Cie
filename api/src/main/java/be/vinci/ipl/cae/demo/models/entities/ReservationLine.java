package be.vinci.ipl.cae.demo.models.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * ReservationLine entity.
 */
@Entity
@Table(name = "reservation_lines", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"reservation", "batch"})
})
@Data
@NoArgsConstructor
public class ReservationLine {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "reservation_line_id")
  private Long id;

  @ManyToOne
  @JoinColumn(name = "batch", referencedColumnName = "batch_id", nullable = false)
  private Batch batch;

  @ManyToOne
  @JoinColumn(name = "reservation", referencedColumnName = "reservation_num", nullable = false)
  private Reservation reservation;

  @Column(name = "quantity", nullable = false)
  private int quantity;
}
