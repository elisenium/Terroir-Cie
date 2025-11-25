package be.vinci.ipl.cae.demo.models.dtos;

import be.vinci.ipl.cae.demo.models.entities.User;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

/**
 * NewManager DTOS.
 */
@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = false)
public class NewManager extends Credentials {

  private User createdBy;
}
