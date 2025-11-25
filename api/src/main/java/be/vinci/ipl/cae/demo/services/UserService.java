package be.vinci.ipl.cae.demo.services;

import be.vinci.ipl.cae.demo.exceptions.BusinessException;
import be.vinci.ipl.cae.demo.models.dtos.AuthenticatedUser;
import be.vinci.ipl.cae.demo.models.entities.Address;
import be.vinci.ipl.cae.demo.models.entities.Manager;
import be.vinci.ipl.cae.demo.models.entities.Producer;
import be.vinci.ipl.cae.demo.models.entities.User;
import be.vinci.ipl.cae.demo.models.entities.User.Gender;
import be.vinci.ipl.cae.demo.models.entities.User.Role;
import be.vinci.ipl.cae.demo.repositories.AddressRepository;
import be.vinci.ipl.cae.demo.repositories.ManagerRepository;
import be.vinci.ipl.cae.demo.repositories.ProducerRepository;
import be.vinci.ipl.cae.demo.repositories.UserRepository;
import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import java.sql.Timestamp;
import java.util.Date;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * User service.
 */
@Service
public class UserService {

  private final String jwtSecret;
  private final long lifetimeJwt;

  private final Algorithm algorithm;

  private final BCryptPasswordEncoder passwordEncoder;
  private final UserRepository userRepository;
  private final AddressRepository addressRepository;
  private final ProducerRepository producerRepository;
  private final ManagerRepository managerRepository;


  /**
   * User service constructor.
   *
   * @param passwordEncoder    the password encoder
   * @param userRepository     the user repository
   * @param addressRepository  the address repository
   * @param producerRepository the producer repository
   * @param managerRepository  the manager repository
   * @param jwtSecret          the jwt secret
   * @param lifetimeJwt        the lifetime jwt
   */
  public UserService(BCryptPasswordEncoder passwordEncoder, UserRepository userRepository,
      AddressRepository addressRepository, ProducerRepository producerRepository,
      ManagerRepository managerRepository, @Value("${jwt.secret}") String jwtSecret,
      @Value("${jwt.lifetime}") long lifetimeJwt) {
    this.passwordEncoder = passwordEncoder;
    this.userRepository = userRepository;
    this.addressRepository = addressRepository;
    this.producerRepository = producerRepository;
    this.managerRepository = managerRepository;
    this.algorithm = Algorithm.HMAC256(jwtSecret);
    this.jwtSecret = jwtSecret;
    this.lifetimeJwt = lifetimeJwt;
  }

  /**
   * Create a JWT token.
   *
   * @param email the email to included in the claim
   * @return the JWT token
   */
  public AuthenticatedUser createJwtToken(String email) {

    String token = JWT.create()
            .withIssuer("auth0")
            .withClaim("email", email)
            .withIssuedAt(new Date())
            .withExpiresAt(new Date(System.currentTimeMillis() + lifetimeJwt))
            .sign(algorithm);

    AuthenticatedUser authenticatedUser = new AuthenticatedUser();
    authenticatedUser.setEmail(email);
    authenticatedUser.setToken(token);

    return authenticatedUser;
  }

  /**
   * Create a minimal JWT token without additional claims.
   *
   * @return the JWT token
   */
  public String createMinimalJwtToken() {
    return JWT.create()
            .withIssuer("auth0") // Token emitter
            .withIssuedAt(new Date()) // Emission date
            .withExpiresAt(new Date(System.currentTimeMillis() + lifetimeJwt)) // Expiration date
            .sign(algorithm); // Signature with HMAC256 algorithm
  }


  /**
   * Verify a JWT token.
   *
   * @param token the token to verify
   * @return the email if the token is valid, null otherwise
   */
  public String verifyJwtToken(String token) {
    try {
      return JWT.require(algorithm).build().verify(token).getClaim("email").asString();
    } catch (Exception e) {
      return null;
    }
  }

  /**
   * Login a user.
   *
   * @param email    the email
   * @param password the password
   * @return the authenticated user if the login is successful, null otherwise
   */
  public AuthenticatedUser login(String email, String password) {
    User user = userRepository.findByemail(email);
    if (user == null) {
      return null;
    }

    if (!passwordEncoder.matches(password, user.getPassword())) {
      return null;
    }

    return createJwtToken(email);
  }

  /**
   * Register a new user.
   *
   * @param gender    the gender
   * @param lastName  the last name
   * @param firstName the first name
   * @param address   the address
   * @param email     the email
   * @param password  the password
   * @param phone     the phone
   * @return true if the registration is successful, false otherwise
   */
  public boolean register(Gender gender, String lastName, String firstName,
                          Address address, String email, String password, String phone) {
    try {
      User user = userRepository.findByemail(email);
      if (user != null) {
        return false;
      }
      createOne(gender, lastName, firstName, address, email, password, phone, Role.CUSTOMER);
      return true;
    } catch (Exception e) {
      throw new BusinessException("Erreur lors de l'inscription", e);
    }
  }

  /**
   * Register a producer.
   *
   * @param gender      the gender
   * @param lastName    the last name
   * @param firstName   the first name
   * @param address     the address
   * @param email       the email
   * @param password    the password
   * @param phone       the phone
   * @param companyName the company name
   * @return the boolean
   */
  public boolean registerProducer(Gender gender, String lastName, String firstName,
                                  Address address, String email, String password,
                                  String phone, String companyName) {
    User user = userRepository.findByemail(email);
    if (user != null) {
      return false;
    }
    createProducer(gender, lastName, firstName, address, email, password, phone, companyName);
    return true;
  }

  /**
   * Register a manager.
   *
   * @param gender    the gender
   * @param lastName  the last name
   * @param firstName the first name
   * @param address   the address
   * @param email     the email
   * @param password  the password
   * @param phone     the phone
   * @param createdBy the created by
   * @return the boolean
   */
  public boolean registerManager(Gender gender, String lastName, String firstName,
                                 Address address, String email, String password,
                                 String phone, User createdBy) {

    User user = userRepository.findByemail(email);
    if (user != null) {
      return false;
    }
    createManager(gender, lastName, firstName, address, email, password, phone, createdBy);
    return true;
  }

  /**
   * Read a user from its email.
   *
   * @param email the email
   * @return the user if it exists, null otherwise
   */
  public User readOneFromemail(String email) {
    return userRepository.findByemail(email);
  }

  /**
   * Exists by email boolean.
   *
   * @param email the email
   * @return the boolean
   */
  public boolean existsByEmail(String email) {
    return userRepository.existsByEmail(email);
  }

  /**
   * Create a new user.
   *
   * @param gender    the gender
   * @param lastName  the last name
   * @param firstName the first name
   * @param address   the address
   * @param email     the email
   * @param password  the password
   * @param phone     the phone
   * @param role      the role
   */
  public void createOne(Gender gender, String lastName, String firstName,
                        Address address, String email, String password,
                        String phone, User.Role role) {

    User user = createUser(gender, lastName, firstName, address, email, password, phone, role);

    addressRepository.save(address);
    userRepository.save(user);
  }

  /**
   * Create a user without role in parameter (role is customer by default).
   *
   * @param gender    the gender
   * @param lastName  the last name
   * @param firstName the first name
   * @param address   the address
   * @param email     the email
   * @param password  the password
   * @param phone     the phone
   * @param role      the role
   * @return the user
   */
  public User createUser(Gender gender, String lastName, String firstName,
                         Address address, String email, String password,
                         String phone, User.Role role) {
    String hashedPassword = passwordEncoder.encode(password);

    User user = new User();
    user.setGender(gender);
    user.setLastName(lastName);
    user.setFirstName(firstName);
    user.setAddress(address);
    user.setEmail(email);
    user.setPassword(hashedPassword);
    user.setPhone(phone);
    user.setRole(role);
    user.setRegistrationDate(new Timestamp(System.currentTimeMillis()));

    return user;
  }

  /**
   * Create a producer.
   *
   * @param gender      the gender
   * @param lastName    the last name
   * @param firstName   the first name
   * @param address     the address
   * @param email       the email
   * @param password    the password
   * @param phone       the phone
   * @param companyName the company name
   */
  public void createProducer(Gender gender, String lastName, String firstName,
                             Address address, String email, String password,
                             String phone, String companyName) {

    User user = createUser(gender, lastName, firstName, address, email,
            password, phone, Role.PRODUCER);

    addressRepository.save(address);
    userRepository.save(user);

    Producer producer = new Producer();
    producer.setUserId(user.getUserId());
    producer.setCompanyName(companyName);

    producerRepository.save(producer);
  }

  /**
   * Create a manager.
   *
   * @param gender    the gender
   * @param lastName  the last name
   * @param firstName the first name
   * @param address   the address
   * @param email     the email
   * @param password  the password
   * @param phone     the phone
   * @param createdBy the created by
   */
  public void createManager(Gender gender, String lastName, String firstName,
                            Address address, String email, String password,
                            String phone, User createdBy) {

    User user = createUser(gender, lastName, firstName, address, email,
            password, phone, Role.MANAGER);

    addressRepository.save(address);
    userRepository.save(user);

    Manager manager = new Manager();
    manager.setUserId(user.getUserId());
    manager.setCreatedBy(createdBy);

    managerRepository.save(manager);
  }

  /**
   * Update the user's password.
   *
   * @param email       the user's email.
   * @param oldPassword the old password
   * @param newPassword the new password.
   * @return true if the password was successfully updated, false otherwise.
   */
  public boolean updatePassword(String email, String oldPassword, String newPassword) {
    User user = userRepository.findByemail(email);
    if (user == null) {
      return false;
    }

    if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
      return false;
    }
    if (newPassword == null || newPassword.trim().isEmpty()) {
      return false;
    }

    String hashedPassword = passwordEncoder.encode(newPassword);
    user.setPassword(hashedPassword);

    userRepository.save(user);
    return true;
  }
}