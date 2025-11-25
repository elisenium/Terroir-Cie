package be.vinci.ipl.cae.demo.models.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Manager entity.
 */
@Entity
@Table(name = "managers")
@Data
@NoArgsConstructor
public class Manager {

  @Id
  @JoinColumn(name = "user_id", referencedColumnName = "user_id")
  @Column(name = "user_id", nullable = false)
  private Long userId;

  @ManyToOne
  @JoinColumn(name = "created_by", referencedColumnName = "user_id", nullable = true)
  private User createdBy;

}
