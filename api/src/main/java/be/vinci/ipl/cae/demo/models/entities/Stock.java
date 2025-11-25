package be.vinci.ipl.cae.demo.models.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * Stock entity.
 */
@Entity
@Table(name = "stocks")
@Data
@Getter
@NoArgsConstructor
public class Stock {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "stock_id")
  private Long stockId;

  @OneToOne
  @JoinColumn(name = "batch", referencedColumnName = "batch_id", nullable = false, unique = true)
  private Batch batch;

  @Column(name = "available_quantity", nullable = false,
      columnDefinition = "INTEGER CHECK (available_quantity >= 0)")
  private int availableQuantity;

  @Column(name = "reserved_quantity", nullable = false,
      columnDefinition = "INTEGER CHECK (reserved_quantity >= 0) DEFAULT 0")
  private int reservedQuantity;

  @Column(name = "quantity_sold", nullable = false,
      columnDefinition = "INTEGER CHECK (quantity_sold >= 0) DEFAULT 0")
  private int quantitySold;

  @Column(name = "quantity_withdrawn", nullable = false,
      columnDefinition = "INTEGER CHECK (quantity_withdrawn >= 0) DEFAULT 0")
  private int quantityWithdrawn;

}