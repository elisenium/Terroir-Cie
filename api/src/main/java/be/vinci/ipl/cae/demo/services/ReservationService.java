package be.vinci.ipl.cae.demo.services;

import be.vinci.ipl.cae.demo.exceptions.BusinessException;
import be.vinci.ipl.cae.demo.exceptions.ResourceNotFoundException;
import be.vinci.ipl.cae.demo.models.entities.Batch;
import be.vinci.ipl.cae.demo.models.entities.Batch.Status;
import be.vinci.ipl.cae.demo.models.entities.Reservation;
import be.vinci.ipl.cae.demo.models.entities.ReservationLine;
import be.vinci.ipl.cae.demo.models.entities.Stock;
import be.vinci.ipl.cae.demo.models.entities.User;
import be.vinci.ipl.cae.demo.repositories.BatchRepository;
import be.vinci.ipl.cae.demo.repositories.ReservationLineRepository;
import be.vinci.ipl.cae.demo.repositories.ReservationRepository;
import be.vinci.ipl.cae.demo.repositories.StockRepository;
import be.vinci.ipl.cae.demo.repositories.UserRepository;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Reservation service.
 */
@Service
@AllArgsConstructor
public class ReservationService {

  private final ReservationRepository reservationRepository;
  private final UserRepository userRepository;
  private final BatchRepository batchRepository;
  private final ReservationLineRepository reservationLineRepository;
  private final StockRepository stockRepository;

  /**
   * Retrieve all reservations.
   *
   * @return a list of all reservations
   */
  public List<Reservation> getAllReservations() {
    return reservationRepository.findAll();
  }

  /**
   * Adds a new reservation for a customer.
   *
   * @param customerId    the ID of the customer making the reservation
   * @param retrievalDate the date and time when the reservation is to be retrieved
   * @return the created reservation
   * @throws RuntimeException if the customer is not found
   */
  public Reservation addReservation(Long customerId, LocalDate retrievalDate) {
    User customer = userRepository.findById(customerId)
            .orElseThrow(() -> new ResourceNotFoundException(User.class));

    Reservation reservation = new Reservation();
    reservation.setCustomer(customer);
    reservation.setRetrievalDate(retrievalDate);
    reservation.setReservationDate(Timestamp.valueOf(LocalDateTime.now()));
    reservation.setStatus(Reservation.Status.TO_RETRIEVE);

    return reservationRepository.save(reservation);
  }

  /**
   * Add reservation line.
   *
   * @param batchId        the batch id
   * @param reservationNum the reservation id
   * @param quantity       the quantity
   * @return the reservation line
   */
  @Transactional(timeout = 10)
  public ReservationLine addReservationLine(Long batchId, Long reservationNum, int quantity) {
    Batch batch = batchRepository.findById(batchId)
            .orElseThrow(() -> new ResourceNotFoundException(Batch.class));

    if (batch.getStatus() != Status.ACCEPTED) {
      throw new BusinessException("Reservation impossible.");
    }

    Reservation reservation = reservationRepository.findById(reservationNum)
            .orElseThrow(() -> new ResourceNotFoundException(Reservation.class));

    Stock stock = stockRepository.findStockByBatch(batch)
            .orElseThrow(() -> new ResourceNotFoundException(Stock.class));
    if (stock.getAvailableQuantity() < quantity) {
      throw new BusinessException("The requested item is currently out of stock.");
    }

    ReservationLine reservationLine = new ReservationLine();
    reservationLine.setBatch(batch);
    reservationLine.setReservation(reservation);
    reservationLine.setQuantity(quantity);

    reserve(stock, quantity);

    return reservationLineRepository.save(reservationLine);
  }

  /**
   * Reserve quantity of a products in a batch.
   *
   * @param stock    the stock
   * @param quantity the quantity
   */

  public void reserve(Stock stock, int quantity) {
    stock.setAvailableQuantity(stock.getAvailableQuantity() - quantity);
    stock.setReservedQuantity(stock.getReservedQuantity() + quantity);
  }

  /**
   * Cancel.
   *
   * @param stock    the stock
   * @param quantity the quantity
   */
  public void cancel(Stock stock, int quantity) {
    stock.setReservedQuantity(stock.getReservedQuantity() - quantity);
    stock.setAvailableQuantity(stock.getAvailableQuantity() + quantity);
  }

  /**
   * Sell.
   *
   * @param stock    the stock
   * @param quantity the quantity
   */
  public void sell(Stock stock, int quantity) {
    stock.setReservedQuantity(stock.getReservedQuantity() - quantity);
    stock.setQuantitySold(stock.getQuantitySold() + quantity);
  }

  /**
   * Find reservation & batch.
   *
   * @param reservationId the reservation id
   * @param batchId       the batch id
   * @return the boolean
   */
  public boolean findReservationAndBatch(Long reservationId, Long batchId) {
    ReservationLine reservationLine =
            reservationLineRepository.findReservationLineByReservationReservationNumAndBatchBatchId(
                    reservationId, batchId);

    return reservationLine != null;
  }

  /**
   * Gets reservation by id.
   *
   * @param id the id
   * @return the reservation by id
   */
  public Reservation getReservationById(Long id) {
    return reservationRepository.findById(id).orElse(null);
  }

  /**
   * Gets reservations by client id.
   *
   * @param id the id of the client
   * @return the list of reservations by client id
   */
  public List<Reservation> getReservationsByClient(Long id) {
    if (!userRepository.existsById(id)) {
      throw new ResourceNotFoundException(User.class);
    }
    return reservationRepository.findReservationsByCustomerUserId(id);
  }

  /**
   * Find reservation lines by reservation id.
   *
   * @param reservationId the reservation id
   * @return the list of reservation lines by reservation id. null if not found.
   */
  public List<ReservationLine> findReservationLine(Long reservationId) {
    return reservationLineRepository
        .findReservationLinesByReservationReservationNum(reservationId);
  }

  /**
   * Updates the status of a reservation in the database.
   *
   * @param reservationNum the ID of the reservation to update
   * @param newStatus      the new status to set for the reservation
   * @throws IllegalArgumentException if the provided status is null
   * @throws RuntimeException         if the reservation is not found
   */
  public void updateReservationStatus(Long reservationNum, Reservation.Status newStatus) {
    if (newStatus == null) {
      throw new BusinessException("Invalid status");
    }
    Reservation reservation = reservationRepository.findById(reservationNum)
            .orElseThrow(() -> new ResourceNotFoundException(Reservation.class));

    reservation.setStatus(newStatus);
    reservationRepository.save(reservation);
  }
}
