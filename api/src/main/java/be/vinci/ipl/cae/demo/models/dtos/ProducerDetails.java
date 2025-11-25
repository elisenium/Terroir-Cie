package be.vinci.ipl.cae.demo.models.dtos;

import be.vinci.ipl.cae.demo.models.entities.Producer;
import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Producer details DTO.
 */
@Data
@AllArgsConstructor
public class ProducerDetails {
  private UserDetails user;
  private Producer producer;
}
