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
 * Address entity.
 */
@Entity
@Table(name = "addresses")
@Data
@NoArgsConstructor
public class Address {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "address_id")
  private Long addressId;

  @Column(nullable = false, length = 100,
      columnDefinition = "VARCHAR(100) CHECK (trim(street) != '')")
  private String street;

  @Column(nullable = false, length = 5, columnDefinition = "INTEGER CHECK (number > 0)")
  private int number;

  @Column(name = "po_box", nullable = true, length = 15)
  private String poBox;

  @Column(name = "postal_code", nullable = false, length = 10,
      columnDefinition = "VARCHAR(10) CHECK (trim(postal_code) != '')")
  private String postalCode;

  @Column(nullable = false, length = 100,
      columnDefinition = "VARCHAR(100) CHECK (trim(municipality) != '')")
  private String municipality;

  @Column(nullable = false, length = 50,
      columnDefinition = "VARCHAR(50) CHECK (trim(country) != '')")
  private String country;

}