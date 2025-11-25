package be.vinci.ipl.cae.demo.models.dtos;

import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * AuthenticatedUser DTO.
 */
@Getter
@Data
@NoArgsConstructor
public class AuthenticatedUser {

  private Long id;
  private String email;
  private String token;
}
