package be.vinci.ipl.cae.demo.models.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * ProductType entity.
 */
@Entity
@Table(name = "product_types")
@Data
@NoArgsConstructor
public class ProductType {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "product_type_id")
  private Long productTypeId;

  @Column(name = "label", nullable = false, unique = true, length = 100,
      columnDefinition = "VARCHAR(100) CHECK (trim(label) != '')")
  private String label;

  @Version
  @Column(name = "version", nullable = false, columnDefinition = "BIGINT DEFAULT 0")
  private long version;
}
