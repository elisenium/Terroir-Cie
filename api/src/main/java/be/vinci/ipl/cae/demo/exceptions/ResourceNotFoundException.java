package be.vinci.ipl.cae.demo.exceptions;

/**
 * ResourceNotFoundException to handle resource not found exceptions.
 */
public class ResourceNotFoundException extends RuntimeException {

  /**
   * Constructor for ResourceNotFoundException.
   */
  public ResourceNotFoundException() {
    super(getDefaultMessage());
  }

  /**
   * Constructor for ResourceNotFoundException.
   *
   * @param message the message.
   */
  public ResourceNotFoundException(String message) {
    super(message);
  }

  /**
   * Instantiates a new Resource not found exception.
   *
   * @param clazz the clazz
   */
  public ResourceNotFoundException(Class<?> clazz) {
    super(clazz.getSimpleName() + " not found");
  }

  private static String getDefaultMessage() {
    String className = ResourceNotFoundException.class.getSimpleName()
        .replace("NotFoundException", "");
    return className + " not found";
  }
}
