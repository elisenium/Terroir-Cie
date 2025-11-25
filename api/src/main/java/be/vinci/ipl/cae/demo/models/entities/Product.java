package be.vinci.ipl.cae.demo.models.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Product entity.
 */
@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
public class Product {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "product_id")
  private Long productId;

  @Column(nullable = false, length = 100,
      columnDefinition = "VARCHAR(100) CHECK (trim(name) != '')", unique = true)
  private String name;

  @ManyToOne
  @JoinColumn(name = "product_type", referencedColumnName = "product_type_id", nullable = false)
  private ProductType type;

  @Column(name = "description", nullable = false,
      columnDefinition = "TEXT")
  private String description;

  @ManyToOne
  @JoinColumn(name = "unit", referencedColumnName = "unit_id", nullable = false)
  private Unit unit;

}