package be.vinci.ipl.cae.demo.exceptions;

/**
 * The type Conflict exception.
 */
public class ConflictException extends RuntimeException {

  /**
   * Instantiates a new Conflict exception.
   */
  public ConflictException() {
    super();
  }

  /**
   * Instantiates a new Conflict exception.
   *
   * @param message the message
   */
  public ConflictException(String message) {
    super(message);
  }

  /**
   * Instantiates a new Conflict exception.
   *
   * @param clazz the clazz
   */
  public ConflictException(Class<?> clazz) {
    super(clazz.getSimpleName() + " already exists");
  }
}