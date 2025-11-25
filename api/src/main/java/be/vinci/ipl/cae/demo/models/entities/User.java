package be.vinci.ipl.cae.demo.models.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.sql.Timestamp;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;


/**
 * User entity.
 */
@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
public class User {

  @jakarta.persistence.Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "user_id")
  private Long userId;

  /**
   * The enum Role.
   */
  @Getter
  @RequiredArgsConstructor
  public enum Role {
    /**
     * Manager role.
     */
    MANAGER("manager"),
    /**
     * Customer role.
     */
    CUSTOMER("customer"),
    /**
     * Producer role.
     */
    PRODUCER("producer");

    private final String roleName;
  }

  /**
   * The enum Gender.
   */
  public enum Gender {
    /**
     * M gender.
     */
    M,
    /**
     * F gender.
     */
    F,
    /**
     * O gender.
     */
    O,
  }

  @Column(name = "last_name", nullable = false, length = 100,
          columnDefinition = "VARCHAR(100) CHECK (trim(last_name) != '')")
  private String lastName;

  @Column(name = "first_name", nullable = false, length = 100,
          columnDefinition = "VARCHAR(100) CHECK (trim(first_name) != '')")
  private String firstName;

  @Enumerated(EnumType.STRING)
  @Column(name = "gender", nullable = false, columnDefinition = "CHAR(1)")
  private Gender gender;

  @Column(nullable = false, unique = true, length = 100,
          columnDefinition = "VARCHAR(100) CHECK (trim(email) != '')")
  private String email;

  @Column(nullable = false, length = 60,
          columnDefinition = "VARCHAR(60) CHECK (trim(password) != '')")
  private String password;

  @Column(name = "registration_date", updatable = false,
          columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
  private Timestamp registrationDate;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, columnDefinition = "VARCHAR(10) DEFAULT 'CUSTOMER'", length = 10)
  private Role role;

  @ManyToOne
  @JoinColumn(name = "address", referencedColumnName = "address_id")
  private Address address;

  @Column(nullable = false, length = 20,
          columnDefinition = "VARCHAR(20) CHECK (trim(phone) != '')")
  private String phone;

}