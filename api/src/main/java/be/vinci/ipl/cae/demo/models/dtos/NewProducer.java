package be.vinci.ipl.cae.demo.models.dtos;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

/**
 * NewProducer DTOS.
 */
@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = false)
public class NewProducer extends Credentials {

  private String companyName;
}
