package be.vinci.ipl.cae.demo.exceptions;

/**
 * Exception métier pour les erreurs spécifiques.
 */
public class BusinessException extends RuntimeException {

  /**
   * Instantiates a new Business exception.
   *
   * @param message the message
   */
  public BusinessException(String message) {
    super(message);
  }

  /**
   * Instantiates a new Business exception.
   *
   * @param message the message
   * @param cause   the cause
   */
  public BusinessException(String message, Throwable cause) {
    super(message, cause);
  }

  /**
   * Instantiates a new Business exception.
   *
   * @param clazz the clazz
   */
  public BusinessException(Class<?> clazz) {
    super("Invalid parameters for " + clazz.getSimpleName());
  }
}