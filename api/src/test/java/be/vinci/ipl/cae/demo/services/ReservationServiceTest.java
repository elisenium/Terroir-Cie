package be.vinci.ipl.cae.demo.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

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
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

  @Mock
  private ReservationRepository reservationRepository;
  @Mock
  private UserRepository userRepository;
  @Mock
  private BatchRepository batchRepository;
  @Mock
  private ReservationLineRepository reservationLineRepository;
  @Mock
  private StockRepository stockRepository;

  @InjectMocks
  private ReservationService reservationService;

  private User user;
  private Batch batch;
  private Stock stock;
  private Reservation reservation;

  @BeforeEach
  void setUp() {
    user = new User();
    user.setUserId(1L);

    batch = new Batch();
    batch.setBatchId(1L);
    batch.setStatus(Status.ACCEPTED);
    batch.setAvailabilityDate(LocalDate.now().minus(3,
        java.time.temporal.ChronoUnit.DAYS));
    batch.setQuantity(200);

    stock = new Stock();
    stock.setStockId(1L);
    stock.setAvailableQuantity(200);
    stock.setBatch(batch);

    reservation = new Reservation();
    reservation.setReservationNum(1L);
    reservation.setStatus(Reservation.Status.RETRIEVED);
  }

  @Test
  void testAddReservationSuccess() {
    Mockito.when(userRepository.findById(1L)).thenReturn(Optional.of(user));
    Mockito.when(reservationRepository.save(any(Reservation.class))).thenReturn(reservation);

    Reservation createdReservation = reservationService.addReservation(1L, LocalDate.now());
    assertAll(
        () -> assertNotNull(createdReservation),
        () -> assertEquals(1L, createdReservation.getReservationNum())
    );
  }

  @Test
  void testAddReservationLineSuccess() {
    Mockito.when(batchRepository.findById(1L)).thenReturn(Optional.of(batch));
    Mockito.when(reservationRepository.findById(1L)).thenReturn(Optional.of(reservation));
    Mockito.when(reservationLineRepository.save(any(ReservationLine.class))).thenReturn(new ReservationLine());
    Mockito.when(stockRepository.findStockByBatch(batch)).thenReturn(Optional.ofNullable(stock)); // Configurer le comportement du stockRepository

    ReservationLine reservationLine = reservationService.addReservationLine(1L, 1L, 10);

    assertNotNull(reservationLine);
  }

  @Test
  void testAddReservationLineBatchNotFound() {
    Mockito.when(batchRepository.findById(1L)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      reservationService.addReservationLine(1L, 1L, 10);
    });

    assertEquals("Batch not found", exception.getMessage());
  }

  @Test
  void testAddReservationLineReservationNotFound() {
    Mockito.when(batchRepository.findById(1L)).thenReturn(Optional.of(batch));
    Mockito.when(reservationRepository.findById(1L)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      reservationService.addReservationLine(1L, 1L, 10);
    });

    assertEquals("Reservation not found", exception.getMessage());
  }

  @Test
  void testUpdateReservationStatusSuccess() {
    Mockito.when(reservationRepository.findById(1L)).thenReturn(Optional.of(reservation));

    reservationService.updateReservationStatus(1L, Reservation.Status.CANCELLED);

    Mockito.verify(reservationRepository, Mockito.times(1)).save(reservation);
    assertEquals(Reservation.Status.CANCELLED, reservation.getStatus());
  }

  @Test
  void testUpdateReservationStatusReservationNotFound() {
    Mockito.when(reservationRepository.findById(1L)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      reservationService.updateReservationStatus(1L, Reservation.Status.CANCELLED);
    });

    assertEquals("Reservation not found", exception.getMessage());
  }

  @Test
  void testUpdateReservationStatusInvalidStatus() {
    BusinessException exception = assertThrows(BusinessException.class, () -> {
      reservationService.updateReservationStatus(1L, null);
    });

    assertEquals("Invalid status", exception.getMessage());
  }

  @Test
  void testGetReservationsByClientSuccess() {
    Mockito.when(userRepository.existsById(1L)).thenReturn(true);
    Mockito.when(reservationRepository.findReservationsByCustomerUserId(1L))
            .thenReturn(List.of(new Reservation()));

    List<Reservation> reservations = reservationService.getReservationsByClient(1L);

    assertNotNull(reservations, "Les réservations ne doivent pas être nulles");
    assertEquals(1, reservations.size(), "Il doit y avoir une réservation");
  }

  @Test
  void testGetReservationLinesSuccess() {
    Mockito.when(reservationLineRepository.findReservationLinesByReservationReservationNum(1L))
            .thenReturn(List.of(new ReservationLine()));

    List<ReservationLine> reservationLines = reservationService.findReservationLine(1L);

    assertNotNull(reservationLines, "Les lignes de réservation ne doivent pas être nulles");
    assertEquals(1, reservationLines.size(), "Il doit y avoir une ligne de réservation");
  }

  @Test
  void testGetAllReservations() {
    Mockito.when(reservationRepository.findAll()).thenReturn(Arrays.asList(reservation));

    List<Reservation> reservations = reservationService.getAllReservations();

    assertAll(
        () -> assertNotNull(reservations, "La liste des réservations ne doit pas être nulle"),
        () -> assertEquals(1, reservations.size(), "Il doit y avoir une réservation"),
        () -> assertEquals(1L, reservations.get(0).getReservationNum(), "L'ID de la réservation doit être 1")
    );

    Mockito.verify(reservationRepository, times(1)).findAll();
  }

  @Test
  void testCancel() {
    Stock stock = new Stock();
    stock.setAvailableQuantity(10);
    stock.setReservedQuantity(5);

    reservationService.cancel(stock, 3);

    assertAll(
        () -> assertEquals(13, stock.getAvailableQuantity(), "La quantité disponible doit être mise à jour"),
        () -> assertEquals(2, stock.getReservedQuantity(), "La quantité réservée doit être mise à jour")
    );
  }

  @Test
  void testFindReservationAndBatchFound() {
    Mockito.when(reservationLineRepository
            .findReservationLineByReservationReservationNumAndBatchBatchId(1L, 2L))
        .thenReturn(new ReservationLine());

    boolean result = reservationService.findReservationAndBatch(1L, 2L);

    assertTrue(result, "La ligne de réservation doit être trouvée");
    Mockito.verify(reservationLineRepository, times(1))
        .findReservationLineByReservationReservationNumAndBatchBatchId(1L, 2L);
  }

  @Test
  void testFindReservationAndBatchNotFound() {
    Mockito.when(reservationLineRepository
            .findReservationLineByReservationReservationNumAndBatchBatchId(1L, 2L))
        .thenReturn(null);

    boolean result = reservationService.findReservationAndBatch(1L, 2L);

    assertFalse(result, "La ligne de réservation ne doit pas être trouvée");
    Mockito.verify(reservationLineRepository, times(1))
        .findReservationLineByReservationReservationNumAndBatchBatchId(1L, 2L);
  }

  @Test
  void testGetReservationByIdFound() {
    Reservation reservation = new Reservation();
    reservation.setReservationNum(1L);

    Mockito.when(reservationRepository.findById(1L)).thenReturn(Optional.of(reservation));

    Reservation result = reservationService.getReservationById(1L);

    assertAll(
        () -> assertNotNull(result, "La réservation doit être trouvée"),
        () -> assertEquals(1L, result.getReservationNum(),
            "L'ID de la réservation doit correspondre")
    );
    Mockito.verify(reservationRepository, times(1)).findById(1L);
  }

  @Test
  void testGetReservationByIdNotFound() {
    Mockito.when(reservationRepository.findById(1L)).thenReturn(Optional.empty());

    Reservation result = reservationService.getReservationById(1L);

    assertNull(result, "La réservation ne doit pas être trouvée");
    Mockito.verify(reservationRepository, times(1)).findById(1L);
  }

  @Test
  void testGetReservationsByClientUserNotFound() {
    Mockito.when(userRepository.existsById(1L)).thenReturn(false);

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      reservationService.getReservationsByClient(1L);
    });

    assertEquals("User not found", exception.getMessage());
    Mockito.verify(userRepository, times(1)).existsById(1L);
  }

  @Test
  void testUserNotFoundThrowsException() {
    Mockito.when(userRepository.findById(1L)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      reservationService.addReservation(1L, LocalDate.now());
    });

    assertEquals("User not found", exception.getMessage());
    Mockito.verify(userRepository, times(1)).findById(1L);
  }

}