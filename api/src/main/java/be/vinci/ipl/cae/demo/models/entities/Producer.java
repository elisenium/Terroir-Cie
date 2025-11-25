package be.vinci.ipl.cae.demo.models.entities;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Producer entity.
 */
@Entity
@Table(name = "producers")
@Data
@NoArgsConstructor
public class Producer {

  @JoinColumn(name = "user_id", referencedColumnName = "user_id")
  @JsonBackReference
  @Column(name = "user_id", nullable = false)
  @Id
  private Long userId;

  @Column(name = "company_name", nullable = false)
  private String companyName;


}
