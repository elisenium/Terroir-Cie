package be.vinci.ipl.cae.demo.models.dtos;

import be.vinci.ipl.cae.demo.models.entities.Address;
import be.vinci.ipl.cae.demo.models.entities.User.Gender;
import be.vinci.ipl.cae.demo.models.entities.User.Role;
import java.sql.Timestamp;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Credentials DTO.
 */

@Data
@NoArgsConstructor
public class Credentials {

  private Gender gender;
  private String lastName;
  private String firstName;
  private Address address;
  private String email;
  private String password;
  private Role role;
  private Timestamp registrationDate;
  private String phone;
}
