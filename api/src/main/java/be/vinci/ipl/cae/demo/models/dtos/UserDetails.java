package be.vinci.ipl.cae.demo.models.dtos;

import be.vinci.ipl.cae.demo.models.entities.Address;
import java.sql.Timestamp;
import lombok.AllArgsConstructor;
import lombok.Data;


/**
 * User details DTO.
 */
@Data
@AllArgsConstructor
public class UserDetails {

  private Long userId;
  private String lastName;
  private String firstName;
  private be.vinci.ipl.cae.demo.models.entities.User.Gender gender;
  private String email;
  private Timestamp registrationDate;
  private be.vinci.ipl.cae.demo.models.entities.User.Role role;
  private Address address;
  private String phone;

}
