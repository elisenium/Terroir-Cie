package be.vinci.ipl.cae.demo.controllers;

import be.vinci.ipl.cae.demo.models.dtos.NewBatch;
import be.vinci.ipl.cae.demo.models.dtos.NewNotification;
import be.vinci.ipl.cae.demo.models.entities.Batch;
import be.vinci.ipl.cae.demo.models.entities.Notification;
import be.vinci.ipl.cae.demo.models.entities.Photo;
import be.vinci.ipl.cae.demo.models.entities.Unit;
import be.vinci.ipl.cae.demo.repositories.BatchRepository;
import be.vinci.ipl.cae.demo.repositories.PhotoRepository;
import be.vinci.ipl.cae.demo.repositories.UnitRepository;
import be.vinci.ipl.cae.demo.services.BatchService;
import be.vinci.ipl.cae.demo.services.NotificationService;
import java.util.List;
import java.util.Map;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

/**
 * Controller to handle requests related to batches.
 */
@RestController
@AllArgsConstructor
@RequestMapping("/batches")
public class BatchController {

  private final BatchRepository batchRepository;
  private final BatchService batchService;
  private final UnitRepository unitRepository;
  private final PhotoRepository photoRepository;
  private final NotificationService notificationService;


  /**
   * Controller of the GET /batch request.
   *
   * @return a list of all batches
   */
  @GetMapping
  public List<Batch> getBatches() {
    return batchRepository.findAllByOrderByProposalDateDesc();
  }

  /**
   * Gets batch.
   *
   * @param id the id
   *
   * @return the batch
   */

  @GetMapping("/{id}")
  public Batch getBatch(@PathVariable Long id) {
    if (id == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid batch ID");
    }
    return batchRepository.findById(id).orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Batch not found"));
  }

  /**
   * Retrieve the unit price of a batch by its ID.
   *
   * @param id the ID of the batch
   * @return the unit price of the batch
   */
  @GetMapping("/{id}/unitPrice")
  public Double getUnitPrice(@PathVariable Long id) {
    return batchService.getUnitPrice(id);
  }

  /**
   * Create a batch.
   *
   * @param newBatch the new batch
   * @param image    the image
   * @return the batch
   */

  @PreAuthorize("hasRole('ROLE_PRODUCER')")
  @PostMapping
  public Batch createBatch(
      @RequestPart NewBatch newBatch,
      @RequestPart(value = "image", required = false) MultipartFile image) {
    if (newBatch == null || newBatch.getQuantity() <= 0
        || newBatch.getProducerId() == null || newBatch.getAvailabilityDate() == null
        || newBatch.getUnitPrice() <= 0 || newBatch.getProductName() == null
        || newBatch.getProductType() == null || newBatch.getProductDescription() == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid batch or quantity");
    }

    if (image == null && newBatch.getPhotoId() == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          "Either an image or a photo ID must be provided");
    }

    if (newBatch.getPhotoId() != null) {
      image = null;
    }
    MultipartFile batchImage = (newBatch.getPhotoId() == null) ? image : null;
    return batchService.createBatch(newBatch, batchImage);
  }

  /**
   * Gets all units.
   *
   * @return the all units
   */
  @GetMapping("/units")
  public List<Unit> getAllUnits() {
    return batchService.getAllUnits();
  }

  /**
   * Create a unit.
   *
   * @param newUnit the new unit
   * @return the unit
   */

  @PreAuthorize("hasRole('ROLE_PRODUCER')")
  @PostMapping("/units")
  public Unit createUnit(@RequestBody Unit newUnit) {
    if (newUnit == null || newUnit.getLabel() == null || newUnit.getSymbol() == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid unit");
    }
    if (unitRepository.findUnitByLabelAndSymbol(newUnit.getLabel(), newUnit.getSymbol()) != null
        || unitRepository.findUnitByLabel(newUnit.getLabel()) != null) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Unit already exists");
    }

    Unit unit = batchService.createUnit(newUnit.getLabel(), newUnit.getSymbol());
    newUnit.setUnitId(unit.getUnitId());
    return newUnit;
  }

  /**
   * Gets all photos.
   *
   * @return the all photos
   */
  @GetMapping("/photos")
  public List<Photo> getAllGalleryPhotos() {
    return photoRepository.findPhotosByGalleryOrderByDescriptionAsc(true);
  }

  /**
   * Get all batches for a specific producer.
   *
   * @param producerId the ID of the producer
   * @return a list of batches
   */
  @PreAuthorize("hasRole('ROLE_PRODUCER') or hasRole('ROLE_MANAGER')")
  @GetMapping("/producer/{producerId}")
  public List<Batch> getBatchesByProducer(@PathVariable Long producerId) {
    return batchService.getBatchesByProducer(producerId);
  }

  /**
   * Update photo batch.
   *
   * @param batchId the batch id
   * @param photoId the photo id
   * @param image   the image
   * @return the batch
   */
  @PreAuthorize("hasRole('ROLE_PRODUCER')")
  @PutMapping("/photo")
  public Batch updatePhoto(
      @RequestParam Long batchId,
      @RequestParam(required = false) Long photoId,
      @RequestPart(value = "image", required = false) MultipartFile image) {
    if (photoId == null && image == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No photos in request");
    }
    return batchService.updatePhoto(batchId, image, photoId);
  }


  /**
   * Validates that the provided batch ID and user ID are not null.
   *
   * @param batchId the ID of the batch to validate
   * @param userId  the ID of the user to validate
   * @throws ResponseStatusException if either the batch ID or user ID is null
   */
  private void validateBatchAndUserIds(Long batchId, Long userId) {
    if (batchId == null || userId == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Batch ID or User ID is null");
    }
  }

  /**
   * Reject a batch.
   *
   * @param batchId the ID of the batch to reject
   * @param body    the request body containing the user ID
   */
  @PreAuthorize("hasRole('ROLE_MANAGER')")
  @PostMapping("/{batchId}/reject")
  public ResponseEntity<Void> rejectBatch(@PathVariable Long batchId,
      @RequestBody Map<String, Long> body) {
    Long userId = body.get("userId");
    validateBatchAndUserIds(batchId, userId);
    batchService.rejectBatch(batchId, userId);
    return ResponseEntity.ok().build();
  }

  /**
   * Create a notification.
   *
   * @param newNotification the new notification
   * @return the created notification
   */

  @PreAuthorize("hasRole('ROLE_MANAGER')")
  @PostMapping("/notifications")
  public ResponseEntity<Notification> createNotification(
      @RequestBody NewNotification newNotification) {
    notificationService.createNotification(newNotification, newNotification.getBatchId());
    return ResponseEntity.ok().build();
  }

  /**
   * Accepts a batch by updating its status to ACCEPTED and assigning a manager to it.
   *
   * @param batchId the ID of the batch to accept
   * @param body    the request body containing the user ID of the manager accepting the batch
   * @return a ResponseEntity with HTTP status 200 if the batch was successfully accepted
   * @throws ResponseStatusException if the batch ID or user ID is null
   */
  @PreAuthorize("hasRole('ROLE_MANAGER')")
  @PostMapping("/{batchId}/accept")
  public ResponseEntity<Void> acceptBatch(@PathVariable Long batchId,
      @RequestBody Map<String, Long> body) {
    Long userId = body.get("userId");
    validateBatchAndUserIds(batchId, userId);
    batchService.acceptBatch(batchId, userId);
    return ResponseEntity.ok().build();
  }

  /**
   * Receive a batch by updating its delivery date and initializing its stock.
   *
   * @param batchId the ID of the batch to receive
   * @throws ResponseStatusException if the batch ID is null or the batch is not found
   */
  @PreAuthorize("hasRole('ROLE_MANAGER')")
  @PostMapping("/{batchId}/receive")
  public ResponseEntity<Void> receiveBatch(@PathVariable Long batchId) {
    if (batchId == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Batch ID cannot be null");
    }
    batchService.receiveBatch(batchId);
    return ResponseEntity.ok().build();
  }

  /**
   * Delist a batch.
   *
   * @param batchId the ID of the batch to delist
   */
  @PostMapping("/{batchId}/delist")
  public ResponseEntity<Void> delistBatch(@PathVariable Long batchId) {
    batchService.delistBatch(batchId);
    return ResponseEntity.ok().build();
  }
}
