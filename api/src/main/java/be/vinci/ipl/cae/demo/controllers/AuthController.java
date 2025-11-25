package be.vinci.ipl.cae.demo.controllers;

import be.vinci.ipl.cae.demo.models.dtos.AuthenticatedUser;
import be.vinci.ipl.cae.demo.models.dtos.Credentials;
import be.vinci.ipl.cae.demo.models.dtos.NewManager;
import be.vinci.ipl.cae.demo.models.dtos.NewProducer;
import be.vinci.ipl.cae.demo.models.entities.Address;
import be.vinci.ipl.cae.demo.models.entities.User;
import be.vinci.ipl.cae.demo.services.UserService;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * AuthController to handle user authentication.
 */
@RestController
@RequestMapping("/auths")
@AllArgsConstructor
public class AuthController {

  private final UserService userService;
  // In-memory storage of volunteer codes with their expiration date
  private static final Map<String, CodeDetails> volunteerCodes = new ConcurrentHashMap<>();

  // Inner class to store code details
  private static class CodeDetails {
    String managerEmail;
    LocalDateTime expirationTime;

    CodeDetails(String managerEmail, LocalDateTime expirationTime) {
      this.managerEmail = managerEmail;
      this.expirationTime = expirationTime;
    }
  }

  /**
   * Générer un code pour un bénévole.
   *
   * @param managerEmail l'identifiant du manager
   * @return le code généré
   */
  @PreAuthorize("hasRole('ROLE_MANAGER')")
  @PostMapping("/generate-volunteer-code")
  public ResponseEntity<String> generateVolunteerCode(@RequestBody String managerEmail) {
    String code = UUID.randomUUID().toString().substring(0, 8);
    LocalDateTime expirationTime = LocalDateTime.now().plusHours(24);
    volunteerCodes.put(code, new CodeDetails(managerEmail, expirationTime));
    return ResponseEntity.ok(code);
  }

  /**
   * Is invalid credentials boolean.
   *
   * @param type        the type
   * @param credentials the credentials
   * @return the boolean
   */
  boolean isInvalidCredentials(String type, Credentials credentials) {
    if (credentials == null) {
      return true;
    }

    if ("register".equals(type)) {
      boolean isProducer = credentials instanceof NewProducer;

      return isBlank(credentials.getGender())
              || isBlank(credentials.getLastName())
              || isBlank(credentials.getFirstName())
              || isInvalidAddress(credentials.getAddress())
              || isBlank(credentials.getEmail())
              || isBlank(credentials.getPassword())
              || isBlank(credentials.getPhone())
              || credentials.getRole() == null
              || (isProducer && isBlank(((NewProducer) credentials).getCompanyName()));
    }

    if ("login".equals(type)) {
      return isBlank(credentials.getEmail())
              || isBlank(credentials.getPassword());
    }
    return false;
  }

  private boolean isBlank(Object value) {
    return value == null || (value instanceof String && ((String) value).isBlank());
  }

  private boolean isInvalidAddress(Address address) {
    return address == null
            || isBlank(address.getStreet())
            || address.getNumber() < 1
            || isBlank(address.getPostalCode())
            || isBlank(address.getMunicipality())
            || isBlank(address.getCountry());
  }

  /**
   * Register a new user.
   *
   * @param credentials the user credentials from the request body.
   * @return the authenticated user.
   */
  @PostMapping("/register")
  public boolean register(@RequestBody Credentials credentials) {
    if (isInvalidCredentials("register", credentials)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid credentials provided");
    }

    boolean user = userService.register(credentials.getGender(),
            credentials.getLastName(), credentials.getFirstName(), credentials.getAddress(),
            credentials.getEmail(), credentials.getPassword(), credentials.getPhone());

    if (!user) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "User with this email already exists");
    }

    return true;
  }

  /**
   * Register a new producer.
   *
   * @param newProducer the new producer
   * @return the boolean
   */
  @PreAuthorize("hasRole('ROLE_MANAGER')")
  @PostMapping("/register/producer")
  public boolean registerProducer(@RequestBody NewProducer newProducer) {
    if (isInvalidCredentials("register", newProducer)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid credentials provided");
    }

    boolean userProducer = userService.registerProducer(newProducer.getGender(),
            newProducer.getLastName(), newProducer.getFirstName(), newProducer.getAddress(),
            newProducer.getEmail(), newProducer.getPassword(), newProducer.getPhone(),
            newProducer.getCompanyName());

    if (!userProducer) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "User with this email already exists");
    }

    return true;
  }

  /**
   * Register a new manager.
   *
   * @param newManager the new manager
   * @return the boolean
   */
  @PreAuthorize("hasRole('ROLE_MANAGER')")
  @PostMapping("/register/manager")
  public boolean registerManager(@RequestBody NewManager newManager) {
    if (isInvalidCredentials("register", newManager)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid credentials provided");
    }

    boolean userManager = userService.registerManager(newManager.getGender(),
            newManager.getLastName(), newManager.getFirstName(), newManager.getAddress(),
            newManager.getEmail(), newManager.getPassword(), newManager.getPhone(),
            newManager.getCreatedBy());

    if (!userManager) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "User with this email already exists");
    }

    return true;
  }

  /**
   * Login a user.
   *
   * @param credentials the user credentials from the request body
   * @return the authenticated user.
   */
  @PostMapping("/login")
  public AuthenticatedUser login(@RequestBody Credentials credentials) {
    if (isInvalidCredentials("login", credentials)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid credentials provided");
    }

    if (!userService.existsByEmail(credentials.getEmail())) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }

    User user = userService.readOneFromemail(credentials.getEmail());
    AuthenticatedUser authenticatedUser = userService.login(credentials.getEmail(),
            credentials.getPassword());
    if (authenticatedUser == null) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }
    authenticatedUser.setId(user.getUserId());
    return authenticatedUser;
  }

  /**
   * Login a volunteer.
   *
   * @param code the code provided by the manager
   * @return a JWT token if the code is valid
   */
  @PostMapping("/volunteer-login")
  public ResponseEntity<String> loginVolunteer(@RequestBody String code) {
    code = code.replace("\"", ""); // Remove JSON quotation marks

    // Check if the code exists and not expired
    CodeDetails codeDetails = volunteerCodes.get(code);
    if (codeDetails == null || codeDetails.expirationTime.isBefore(LocalDateTime.now())) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
              .body("Code invalide ou expiré");
    }

    // Generate a minimal token for the volunteer
    String token = userService.createMinimalJwtToken();
    return ResponseEntity.ok(token);
  }


}
