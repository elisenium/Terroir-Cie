package be.vinci.ipl.cae.demo.repositories;

import be.vinci.ipl.cae.demo.models.entities.Notification;
import java.util.List;
import org.springframework.data.repository.CrudRepository;

/**
 * Repository for managing notifications.
*/

public interface NotificationRepository extends CrudRepository<Notification, Long> {
  /**
   * Find all notifications.
   *
   * @return the list of notifications
  */
  @Override
  List<Notification> findAll();

  /**
   * Find all notifications for producer.
   *
   * @param producerId id of the producer
   * @return the list of notifications
   */
  List<Notification> findNotificationsByBatchProducerUserId(Long producerId);

}
