package be.vinci.ipl.cae.demo.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import be.vinci.ipl.cae.demo.exceptions.BusinessException;
import be.vinci.ipl.cae.demo.models.dtos.AuthenticatedUser;
import be.vinci.ipl.cae.demo.models.entities.Address;
import be.vinci.ipl.cae.demo.models.entities.Manager;
import be.vinci.ipl.cae.demo.models.entities.Producer;
import be.vinci.ipl.cae.demo.models.entities.User;
import be.vinci.ipl.cae.demo.models.entities.User.Gender;
import be.vinci.ipl.cae.demo.repositories.AddressRepository;
import be.vinci.ipl.cae.demo.repositories.ManagerRepository;
import be.vinci.ipl.cae.demo.repositories.ProducerRepository;
import be.vinci.ipl.cae.demo.repositories.UserRepository;
import com.auth0.jwt.JWT;
import java.util.Date;

import com.auth0.jwt.interfaces.DecodedJWT;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

  @Mock
  private UserRepository userRepository;
  @Mock
  private AddressRepository addressRepository;
  @Mock
  private BCryptPasswordEncoder passwordEncoder;
  @Mock
  private User user;
  @Mock
  private Address address;
  @Mock
  private ProducerRepository producerRepository;
  @Mock
  private ManagerRepository managerRepository;

  private UserService userService;

  @BeforeEach
  void setUp() {
    user = Mockito.mock(User.class);
    user.setUserId(1L);
    user.setEmail("test@example.com");

    String jwtSecret = "testSecret";
    long lifetimeJwt = 86400000L;
    userService = new UserService(passwordEncoder, userRepository, addressRepository,
        producerRepository, managerRepository, jwtSecret, lifetimeJwt);

  }

  @Test
  void testCreateJwtToken() {
    String email = "test@example.com";

    AuthenticatedUser result = userService.createJwtToken(email);
    assertAll(
            () -> assertNotNull(result),
            () -> assertEquals(email, result.getEmail()),
            () -> assertNotNull(result.getToken())
    );

  }

  @Test
  void testVerifyJwtTokenSuccess() {
    String email = "test@example.com";
    AuthenticatedUser authenticatedUser = userService.createJwtToken(email);
    String token = authenticatedUser.getToken();

    String result = userService.verifyJwtToken(token);

    assertEquals(email, result);
  }

  @Test
  void testVerifyJwtTokenFailure() {
    String token = "invalidToken";

    String result = userService.verifyJwtToken(token);

    assertNull(result);
  }

  @Test
  void testLoginSuccess() {
    String email = "test@example.com";
    String password = "password";
    user.setEmail(email);
    user.setPassword("hashedPassword");

    Mockito.when(userRepository.findByemail(email)).thenReturn(user);
    Mockito.when(passwordEncoder.matches(password, user.getPassword())).thenReturn(true);

    AuthenticatedUser result = userService.login(email, password);
    assertAll(
            () -> assertNotNull(result),
            () -> assertEquals(email, result.getEmail())
    );
  }

  @Test
  void testLoginUserNotFound() {
    String email = "test@example.com";
    String password = "password";

    Mockito.when(userRepository.findByemail(email)).thenReturn(null);

    AuthenticatedUser result = userService.login(email, password);

    assertNull(result);
  }

  @Test
  void testLoginPasswordMismatch() {
    // Arrange
    String email = "test@example.com";
    String password = "password";
    user.setEmail(email);
    user.setPassword("hashedPassword");

    Mockito.when(userRepository.findByemail(email)).thenReturn(user);
    Mockito.when(passwordEncoder.matches(password, user.getPassword())).thenReturn(false);

    AuthenticatedUser result = userService.login(email, password);

    assertNull(result);
  }

  @Test
  void testRegisterSuccess() {
    String email = "test@example.com";
    String password = "password";
    User.Gender gender = Gender.M;
    String lastName = "Doe";
    String firstName = "John";
    String phone = "+32 123 456 789";

    Address address = Mockito.mock(Address.class);
    boolean result = userService.register(gender, lastName, firstName, address, email, password, phone);
    Mockito.when(userRepository.existsByEmail(email)).thenReturn(true);
    boolean existsResult = userService.existsByEmail(email);

    assertAll(
            () -> assertTrue(result),
            () -> assertTrue(existsResult)
    );
    Mockito.verify(userRepository, Mockito.times(1)).save(any(User.class));
    Mockito.verify(addressRepository, Mockito.times(1)).save(any(Address.class));
    Mockito.verify(userRepository, Mockito.times(1)).existsByEmail(email);
  }

  @Test
  void testRegisterUserAlreadyExists() {
    String email = "test@example.com";
    String password = "password";
    User.Gender gender = Gender.M;
    String lastName = "Doe";
    String firstName = "John";
    Address address = Mockito.mock(Address.class);
    String phone = "+32 123 456 789";

    user.setEmail(email);

    Mockito.when(userRepository.findByemail(email)).thenReturn(user);

    boolean result = userService.register(gender, lastName, firstName, address, email, password, phone);

    assertAll(
            () -> assertFalse(result)
    );
    Mockito.verify(userRepository, never()).save(any(User.class));
  }

  @Test
  void testRegisterThrowsBusinessException () {
    // Arrange
    String email = "test@example.com";
    String password = "password";
    User.Gender gender = Gender.M;
    String lastName = "Doe";
    String firstName = "John";
    Address address = Mockito.mock(Address.class);
    String phone = "+32 123 456 789";

    Mockito.when(userRepository.findByemail(email)).thenThrow(new BusinessException ("Database error"));

    // Act & Assert
    BusinessException exception = assertThrows(BusinessException .class, () ->
            userService.register(gender, lastName, firstName, address, email, password, phone)
    );

    assertEquals("Erreur lors de l'inscription", exception.getMessage());
  }

  @Test
  void testReadOneFromEmailSuccess() {
    String email = "test@example.com";

    Mockito.when(user.getEmail()).thenReturn(email);
    Mockito.when(userRepository.findByemail(email)).thenReturn(user);

    User result = userService.readOneFromemail(email);

    assertAll(
        () -> assertNotNull(result),
        () -> assertEquals(email, result.getEmail())
    );
  }

  @Test
  void testReadOneFromEmailNotFound() {
    String email = "test@example.com";

    Mockito.when(userRepository.findByemail(email)).thenReturn(null);

    User result = userService.readOneFromemail(email);

    assertNull(result);
  }

  @Test
  void testCreateJwtTokenWithoutRememberMe() {
    String email = "test@example.com";
    AuthenticatedUser authenticatedUser = userService.createJwtToken(email);

    assertAll(
            () -> assertNotNull(authenticatedUser),
            () -> assertEquals(email, authenticatedUser.getEmail()),
            () -> assertNotNull(authenticatedUser.getToken())
    );

    Date expirationDate = JWT.decode(authenticatedUser.getToken()).getExpiresAt();
    assertNotNull(expirationDate);
  }

  @Test
  void createMinimalJwtToken_returnsValidToken() {
    String token = userService.createMinimalJwtToken();

    DecodedJWT decodedJWT = JWT.decode(token);

    assertAll(
        () ->assertNotNull(token),
        () -> assertNotNull(decodedJWT.getIssuer()),
        () -> assertTrue(decodedJWT.getExpiresAt().getTime() > System.currentTimeMillis()),
        () -> assertTrue(decodedJWT.getIssuedAt().getTime() <= System.currentTimeMillis())
    );
  }

  @Test
  void testUpdatePasswordSuccess() {
    User user = new User();
    user.setEmail("test@example.com");
    user.setPassword("HashedOldPassword123!"); 

    Mockito.when(userRepository.findByemail("test@example.com")).thenReturn(user);
    Mockito.when(passwordEncoder.matches("OldPassword123!", "HashedOldPassword123!")).thenReturn(true);
    Mockito.when(passwordEncoder.encode("NewPassword123!")).thenReturn("HashedPassword123!");

    boolean result = userService.updatePassword("test@example.com", "OldPassword123!", "NewPassword123!");

    assertAll(
        () -> assertTrue(result),
        () -> assertEquals("HashedPassword123!", user.getPassword())
    );

    Mockito.verify(userRepository).save(user);
  }

  @Test
  void testUpdatePasswordUserNotFound() {
    Mockito.when(userRepository.findByemail("test@example.com")).thenReturn(null);

    boolean result = userService.updatePassword("test@example.com", "OldPassword123!", "NewPassword123!");

    assertAll(
        () -> assertFalse(result)
    );
    Mockito.verify(userRepository, never()).save(any());
  }
  @Test
  void testUpdatePasswordIncorrectOldPassword() {
    User user = new User();
    user.setEmail("test@example.com");
    user.setPassword("HashedOldPassword123!");

    Mockito.when(userRepository.findByemail("test@example.com")).thenReturn(user);
    Mockito.when(passwordEncoder.matches("WrongOldPassword123!", "HashedOldPassword123!")).thenReturn(false);

    boolean result = userService.updatePassword("test@example.com", "WrongOldPassword123!", "NewPassword123!");

    assertAll(
        () -> assertFalse(result)
    );
    Mockito.verify(userRepository, never()).save(any());
  }

  @Test
  void testUpdatePasswordInvalidNewPassword() {
    User user = new User();
    user.setEmail("test@example.com");
    user.setPassword("HashedOldPassword123!");

    Mockito.when(userRepository.findByemail("test@example.com")).thenReturn(user);
    Mockito.when(passwordEncoder.matches("OldPassword123!", "HashedOldPassword123!")).thenReturn(true); 

    boolean resultNullPassword = userService.updatePassword("test@example.com", "OldPassword123!", null);
    boolean resultEmptyPassword = userService.updatePassword("test@example.com", "OldPassword123!", "");
    boolean resultWhitespacePassword = userService.updatePassword("test@example.com", "OldPassword123!", "   ");

    assertAll(
        () -> assertFalse(resultNullPassword, "Le mot de passe null devrait être invalide"),
        () -> assertFalse(resultEmptyPassword, "Le mot de passe vide devrait être invalide"),
        () -> assertFalse(resultWhitespacePassword, "Le mot de passe avec uniquement des espaces devrait être invalide")
    );

    Mockito.verify(userRepository, never()).save(any());
  }

  @Test
  void testCreateProducer() {
    String companyName = "Test Company";
    Mockito.when(passwordEncoder.encode(anyString())).thenReturn("hashedPassword");

    userService.createProducer(Gender.M, "Doe", "John", address, "test@example.com", "password", "+32 123 456 789", companyName);

    Mockito.verify(addressRepository).save(address);
    Mockito.verify(userRepository).save(any(User.class));
    Mockito.verify(producerRepository).save(any(Producer.class));
  }

  @Test
  void testCreateManager() {
    User createdBy = new User();
    createdBy.setUserId(2L);
    Mockito.when(passwordEncoder.encode(anyString())).thenReturn("hashedPassword");

    userService.createManager(Gender.M, "Doe", "John", address, "test@example.com", "password", "+32 123 456 789", createdBy);

    Mockito.verify(addressRepository).save(address);
    Mockito.verify(userRepository).save(any(User.class));
    Mockito.verify(managerRepository).save(any(Manager.class));
  }

  @Test
  void testRegisterProducer() {
    String companyName = "Test Company";
    Mockito.when(userRepository.findByemail("test@example.com")).thenReturn(null);

    boolean result = userService.registerProducer(Gender.M, "Doe", "John", address, "test@example.com", "password", "+32 123 456 789", companyName);

    assertAll(
        () -> assertTrue(result)
    );
    Mockito.verify(userRepository).save(any(User.class));
    Mockito.verify(producerRepository).save(any(Producer.class));
  }

  @Test
  void testRegisterManager() {
    User createdBy = new User();
    createdBy.setUserId(2L);
    Mockito.when(userRepository.findByemail("test@example.com")).thenReturn(null);

    boolean result = userService.registerManager(Gender.M, "Doe", "John", address, "test@example.com", "password", "+32 123 456 789", createdBy);

    assertAll(
        () -> assertTrue(result)
    );
    Mockito.verify(userRepository).save(any(User.class));
    Mockito.verify(managerRepository).save(any(Manager.class));
  }

  @Test
  void testUserAlreadyExists() {
    User manager = new User();
    User producer = new User();
    user.setEmail("test@example.com");
    manager.setEmail("producer@example.com");
    Mockito.when(userRepository.findByemail("test@example.com")).thenReturn(manager);
    Mockito.when(userRepository.findByemail("producer@example.com")).thenReturn(producer);

    boolean resultManager = userService.registerManager(Gender.M, "Doe", "John", address, "test@example.com", "password", "+32 123 456 789", null);
    boolean resultProducer = userService.registerProducer(Gender.M, "Smith", "Bob", address, "producer@example.com", "password123", "+32 123 456 789", "Producer Corp.");

    assertAll(
        () -> assertFalse(resultManager),
        () -> assertFalse(resultProducer)
    );
  }
}