package be.vinci.ipl.cae.demo.models.dtos;

import lombok.Data;

/**
 NewPassword DTOS.*/
@Data
public class NewPassword {

  private String oldPassword;
  private String newPassword;
  private String confirmPassword;
}