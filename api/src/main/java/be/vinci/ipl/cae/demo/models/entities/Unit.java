package be.vinci.ipl.cae.demo.models.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Unit entity.
 */
@Entity
@Table(name = "units")
@Data
@NoArgsConstructor
public class Unit {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "unit_id")
  private Long unitId;

  @Column(name = "label", nullable = false, unique = true, length = 100)
  private String label;

  @Column(name = "symbol", length = 10,
      columnDefinition = "VARCHAR(10) CHECK (symbol IS NOT NULL OR symbol != '')")
  private String symbol;

}
