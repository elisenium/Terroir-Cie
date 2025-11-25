package be.vinci.ipl.cae.demo.controllers;

import be.vinci.ipl.cae.demo.models.dtos.NewReservation;
import be.vinci.ipl.cae.demo.models.dtos.NewReservationLine;
import be.vinci.ipl.cae.demo.models.entities.Batch;
import be.vinci.ipl.cae.demo.models.entities.Reservation;
import be.vinci.ipl.cae.demo.models.entities.Reservation.Status;
import be.vinci.ipl.cae.demo.models.entities.ReservationLine;
import be.vinci.ipl.cae.demo.models.entities.Stock;
import be.vinci.ipl.cae.demo.repositories.BatchRepository;
import be.vinci.ipl.cae.demo.repositories.ReservationRepository;
import be.vinci.ipl.cae.demo.repositories.StockRepository;
import be.vinci.ipl.cae.demo.repositories.UserRepository;
import be.vinci.ipl.cae.demo.services.ReservationService;
import be.vinci.ipl.cae.demo.services.UserService;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Controller to handle requests related to reservations.
 */
@RestController
@AllArgsConstructor
@RequestMapping("/reservations")
public class ReservationController {

  private final ReservationService reservationService;
  private final UserService userService;
  private final UserRepository userRepository;
  private final StockRepository stockRepository;
  private final BatchRepository batchRepository;
  private final ReservationRepository reservationRepository;

  /**
   * Gets all reservations.
   *
   * @return the all reservations
   */
  @GetMapping("")
  public Iterable<Reservation> getAllReservations() {
    return reservationService.getAllReservations();
  }

  /**
   * Create a reservation.
   *
   * @param newReservation the new reservation
   * @return the reservation
   */
  @PreAuthorize("hasRole('ROLE_CUSTOMER')")
  @PostMapping("")
  public Reservation addReservation(@RequestBody NewReservation newReservation) {
    if (newReservation.getCustomerId() == null || newReservation.getRetrievalDate() == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid reservation");
    }

    return reservationService.addReservation(newReservation.getCustomerId(),
        newReservation.getRetrievalDate());
  }

  /**
   * Add a reservation line.
   *
   * @param newReservationLine the new reservation line
   * @return the reservation line
   */
  @PreAuthorize("hasRole('ROLE_CUSTOMER')")
  @PostMapping("/add-line")
  public ReservationLine addReservationLine(@RequestBody NewReservationLine newReservationLine) {
    if (newReservationLine.getReservationNum() == null || newReservationLine.getBatchId() == null
        || newReservationLine.getQuantity() < 1) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid reservation line");
    }
    if (!reservationRepository.existsById(newReservationLine.getReservationNum())) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found.");
    }
    Batch batch = batchRepository.findById(newReservationLine.getBatchId()).orElse(null);
    if (batch.getStatus() != Batch.Status.ACCEPTED) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid batch");
    }
    if (stockRepository.findByBatch(batch).getAvailableQuantity()
        < newReservationLine.getQuantity()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Out of stock");
    }
    if (reservationService.findReservationAndBatch(newReservationLine.getReservationNum(),
        newReservationLine.getBatchId())) {
      throw new ResponseStatusException(HttpStatus.CONFLICT,
          "Reservation line with this reservation number & batch id already exists");
    }

    return reservationService.addReservationLine(newReservationLine.getBatchId(),
        newReservationLine.getReservationNum(), newReservationLine.getQuantity());
  }

  /**
   * Gets reservation details by id.
   *
   * @param id the id
   * @return the reservation by id
   */
  @GetMapping("/{id}")
  public Reservation getReservationById(@PathVariable Long id) {
    if (id == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Reservation ID cannot be null");
    }
    if (reservationService.getReservationById(id) == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found");
    }
    return reservationService.getReservationById(id);
  }

  /**
   * Gets reservations list by client id.
   *
   * @param id the client id
   * @return the list of reservations by client id
   */
  @PreAuthorize("hasRole('ROLE_CUSTOMER') or hasRole('ROLE_MANAGER')")
  @GetMapping("/client")
  public List<Reservation> getReservationsByClient(@RequestParam Long id) {
    if (!userRepository.existsById(id)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé");
    }
    return reservationService.getReservationsByClient(id);

  }

  /**
   * Gets reservation lines by reservation id.
   *
   * @param reservationId the id of the reservation
   * @return the list of reservation lines by reservation id
   */
  @GetMapping("/{reservationId}/lines")
  public List<ReservationLine> getReservationLines(@PathVariable Long reservationId) {
    List<ReservationLine> reservationLines = reservationService.findReservationLine(reservationId);
    if (reservationLines == null || reservationLines.isEmpty()) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ligne(s) de réservation non trouvé");
    }
    return reservationLines;
  }

  /**
   * Updates the status of a reservation.
   *
   * @param reservationNum the ID of the reservation to update
   * @param newStatus the new status to set for the reservation
   * @throws ResponseStatusException if the reservation is not found (404 Not Found)
   */
  @PutMapping("/{reservationNum}/status")
  public void updateReservationStatus(
          @PathVariable Long reservationNum,
          @RequestParam Reservation.Status newStatus
  ) {
    if (newStatus.getStatusName() == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status");
    }
    if (reservationService.getReservationById(reservationNum) == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found");
    }

    if (newStatus == Status.CANCELLED || newStatus == Status.ABANDONED
       
        || newStatus == Status.RETRIEVED) {
      List<ReservationLine> reservationLines =
          reservationService
          .findReservationLine(reservationNum);
      for (ReservationLine reservationLine : reservationLines) {
        Stock stock = stockRepository.findByBatch(reservationLine.getBatch());
        if (stock == null) {
          throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to find stock.");
        }

        if (newStatus == Status.CANCELLED || newStatus == Status.ABANDONED) {
          reservationService.cancel(stock, reservationLine.getQuantity());
        } else if (newStatus == Status.RETRIEVED) {
          reservationService.sell(stock, reservationLine.getQuantity());
        }
      }
    }

    reservationService.updateReservationStatus(reservationNum, newStatus);
  }


}
