package be.vinci.ipl.cae.demo.repositories;

import be.vinci.ipl.cae.demo.models.entities.ReservationLine;
import java.util.List;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

/**
 * ReservationLine repository.
 */
@Repository
public interface ReservationLineRepository extends CrudRepository<ReservationLine, Long> {

  /**
   * Find reservation line by reservation num and batch id reservation line.
   *
   * @param reservationReservationNum the reservation reservation num
   * @param batchBatchId              the batch batch id
   * @return the reservation line
   */
  ReservationLine findReservationLineByReservationReservationNumAndBatchBatchId(
      Long reservationReservationNum, Long batchBatchId);

  /**
   * Find reservation lines by reservation num.
   *
   * @param reservationReservationNum the reservation reservation num
   * @return the list of reservation lines
   */
  List<ReservationLine> findReservationLinesByReservationReservationNum(
      Long reservationReservationNum);
}
