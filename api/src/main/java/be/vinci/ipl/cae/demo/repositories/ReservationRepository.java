package be.vinci.ipl.cae.demo.repositories;

import be.vinci.ipl.cae.demo.models.entities.Reservation;
import java.util.List;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

/**
 * Reservation repository.
 */
@Repository
public interface ReservationRepository extends CrudRepository<Reservation, Long> {

  /**
   * Find all reservation.
   *
   * @return the list of reservations
   */
  @Override
  List<Reservation> findAll();

  /**
   * Find all reservations by customer id.
   *
   * @return the list of reservations
   */
  List<Reservation> findReservationsByCustomerUserId(Long customerUserId);

}
