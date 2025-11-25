package be.vinci.ipl.cae.demo.models.dtos;

import be.vinci.ipl.cae.demo.models.entities.Manager;
import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Manager details DTO.
 */
@Data
@AllArgsConstructor
public class ManagerDetails {
  private UserDetails user;
  private Manager manager;

}
