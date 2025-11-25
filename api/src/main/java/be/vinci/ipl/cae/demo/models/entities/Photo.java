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
 * Photo entity.
 */
@Entity
@Table(name = "photos")
@Data
@NoArgsConstructor
public class Photo {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "photo_id")
  private Long photoId;

  @Column(name = "path", nullable = false, length = 255,
      columnDefinition = "VARCHAR(255) CHECK (trim(path) != '')")
  private String path;

  @Column(name = "gallery", nullable = false, columnDefinition = "BOOLEAN DEFAULT FALSE")
  private boolean gallery;

  @Column(name = "description", length = 120,
      columnDefinition = "VARCHAR(120) CHECK (trim(description) != '') DEFAULT NULL")
  private String description;
}
