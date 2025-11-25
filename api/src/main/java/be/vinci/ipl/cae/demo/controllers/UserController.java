package be.vinci.ipl.cae.demo.controllers;

import be.vinci.ipl.cae.demo.models.dtos.AuthenticatedUser;
import be.vinci.ipl.cae.demo.models.dtos.ManagerDetails;
import be.vinci.ipl.cae.demo.models.dtos.NewPassword;
import be.vinci.ipl.cae.demo.models.dtos.ProducerDetails;
import be.vinci.ipl.cae.demo.models.dtos.UserDetails;
import be.vinci.ipl.cae.demo.models.entities.Manager;
import be.vinci.ipl.cae.demo.models.entities.Producer;
import be.vinci.ipl.cae.demo.models.entities.User;
import be.vinci.ipl.cae.demo.repositories.ManagerRepository;
import be.vinci.ipl.cae.demo.repositories.ProducerRepository;
import be.vinci.ipl.cae.demo.services.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Controller to handle requests related to users.
 */
@RestController
@RequestMapping("/users")
public class UserController {

  private final UserService userService;
  private final ProducerRepository producerRepository;
  private final ManagerRepository managerRepository;


  /**
   * Constructor for UserController.
   *
   * @param userService is the injected service.
   */
  public UserController(UserService userService,
      ProducerRepository producerRepository, ManagerRepository managerRepository) {
    this.userService = userService;
    this.producerRepository = producerRepository;
    this.managerRepository = managerRepository;
  }


  private UserDetails setUserDetails(User user) {

    return new  UserDetails(user.getUserId(), user.getLastName(),
            user.getFirstName(), user.getGender(), user.getEmail(), user.getRegistrationDate(),
            user.getRole(), user.getAddress(), user.getPhone());

  }


  /**
   * Controller of the GET /users/me request.
   *
   * @return response 200 if the user is authenticated, else 401.
   */
  @GetMapping("/me")
  @PreAuthorize("isAuthenticated()")
  public ResponseEntity<AuthenticatedUser> getAuthenticatedUser() {
    AuthenticatedUser authenticatedUser =
        (AuthenticatedUser) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

    return ResponseEntity.ok(authenticatedUser);
  }

  /**
   * Controller of the GET /users/details request.
   *
   * @return the user details if authenticated, else 401 or 404.
   */
  @PreAuthorize("hasAnyRole('ROLE_MANAGER', 'ROLE_CUSTOMER', 'ROLE_PRODUCER')")
  @GetMapping("/details")
  public ResponseEntity<Object> getUserDetails() {
    User userDetails = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();


    if (userDetails.getRole() == User.Role.PRODUCER) {
      Producer producer = producerRepository.findById(userDetails.getUserId())
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
              "Producer not found"));

      ProducerDetails producerDetails = new ProducerDetails(setUserDetails(userDetails), producer);
      return ResponseEntity.ok(producerDetails);
    }

    if (userDetails.getRole() == User.Role.MANAGER) {
      Manager manager = managerRepository.findById(userDetails.getUserId())
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
              "Manager not found"));
      ManagerDetails managerDetails = new ManagerDetails(setUserDetails(userDetails), manager);
      return ResponseEntity.ok(managerDetails);
    }

    return ResponseEntity.ok(userDetails);
  }

  /**
   * Endpoint to change the user's password.
   *
   * @param token                 the JWT token from the Authorization header.
   * @param passwordChangeRequest the request containing the new password and its confirmation.
   * @return ResponseEntity indicating success or failure.
   */
  @PreAuthorize("hasAnyRole('ROLE_MANAGER', 'ROLE_CUSTOMER', 'ROLE_PRODUCER')")
  @PutMapping("/change-password")
  public ResponseEntity<String> changePassword(
      @RequestHeader("Authorization") String token,
      @RequestBody NewPassword passwordChangeRequest) {

    String email = userService.verifyJwtToken(token.replace("Bearer ", ""));
    if (email == null) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Token invalide.");
    }

    boolean success = userService.updatePassword(
        email,
        passwordChangeRequest.getOldPassword(),
        passwordChangeRequest.getNewPassword()
    );

    if (!success) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST)
          .body("L'ancien mot de passe est incorrect.");
    }

    return ResponseEntity.ok("Mot de passe modifié avec succès.");
  }
  /**
   * Endpoint to get user details by ID.
   *
   * @param userId the ID of the user.
   * @return ResponseEntity containing user details or an error message.
   */

  @PreAuthorize("hasRole('ROLE_MANAGER')")
  @GetMapping("/{userId}")
  public ResponseEntity<Object> getUserDetailsById(@PathVariable Long userId) {
    User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

    if (user.getRole() == User.Role.PRODUCER) {
      Producer producer = producerRepository.findById(userId)
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
              "Producer not found"));
      return ResponseEntity.ok(new ProducerDetails(setUserDetails(user), producer));
    }

    return ResponseEntity.ok(user);
  }
}

