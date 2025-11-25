package be.vinci.ipl.cae.demo.services;

import be.vinci.ipl.cae.demo.exceptions.BusinessException;
import be.vinci.ipl.cae.demo.exceptions.ConflictException;
import be.vinci.ipl.cae.demo.exceptions.ResourceNotFoundException;
import be.vinci.ipl.cae.demo.models.dtos.NewBatch;
import be.vinci.ipl.cae.demo.models.entities.Batch;
import be.vinci.ipl.cae.demo.models.entities.Batch.Status;
import be.vinci.ipl.cae.demo.models.entities.Manager;
import be.vinci.ipl.cae.demo.models.entities.Notification;
import be.vinci.ipl.cae.demo.models.entities.Photo;
import be.vinci.ipl.cae.demo.models.entities.Producer;
import be.vinci.ipl.cae.demo.models.entities.Product;
import be.vinci.ipl.cae.demo.models.entities.ProductType;
import be.vinci.ipl.cae.demo.models.entities.Stock;
import be.vinci.ipl.cae.demo.models.entities.Unit;
import be.vinci.ipl.cae.demo.repositories.BatchRepository;
import be.vinci.ipl.cae.demo.repositories.ManagerRepository;
import be.vinci.ipl.cae.demo.repositories.NotificationRepository;
import be.vinci.ipl.cae.demo.repositories.PhotoRepository;
import be.vinci.ipl.cae.demo.repositories.ProducerRepository;
import be.vinci.ipl.cae.demo.repositories.ProductRepository;
import be.vinci.ipl.cae.demo.repositories.ProductTypeRepository;
import be.vinci.ipl.cae.demo.repositories.StockRepository;
import be.vinci.ipl.cae.demo.repositories.UnitRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

/**
 * Batch service.
 */
@Service
public class BatchService {

  private final BatchRepository batchRepository;
  private final StockRepository stockRepository;
  private final ProductRepository productRepository;
  private final ProducerRepository producerRepository;
  private final PhotoRepository photoRepository;
  private final UnitRepository unitRepository;
  private final ProductTypeRepository productTypeRepository;
  private final NotificationRepository notificationRepository;
  private final AzureBlobUploader azureBlobUploader;


  private final ManagerRepository managerRepository;

  /**
   * Batch service constructor.
   *
   * @param batchRepository        the batch repository
   * @param stockRepository        the stock repository
   * @param productRepository      the product repository
   * @param producerRepository     the producer repository
   * @param photoRepository        the photo repository
   * @param unitRepository         the unit repository
   * @param productTypeRepository  the product type repository
   * @param notificationRepository the notification repository
   * @param managerRepository      the manager repository
   */
  public BatchService(BatchRepository batchRepository,
      StockRepository stockRepository,
      ProductRepository productRepository,
      ProducerRepository producerRepository,
      PhotoRepository photoRepository,
      UnitRepository unitRepository,
      AzureBlobUploader azureBlobUploader,
      ProductTypeRepository productTypeRepository,
      ManagerRepository managerRepository,
      NotificationRepository notificationRepository) {

    this.batchRepository = batchRepository;
    this.stockRepository = stockRepository;
    this.productRepository = productRepository;
    this.producerRepository = producerRepository;
    this.photoRepository = photoRepository;
    this.unitRepository = unitRepository;
    this.azureBlobUploader = azureBlobUploader;
    this.productTypeRepository = productTypeRepository;
    this.managerRepository = managerRepository;
    this.notificationRepository = notificationRepository;
  }

  /**
   * Retrieve the unit price of a batch by its ID.
   *
   * @param batchId the ID of the batch
   * @return the unit price of the batch
   * @throws BusinessException if the batch is not found
   */
  public Double getUnitPrice(Long batchId) {
    Batch batch = batchRepository.findById(batchId).orElse(null);
    if (batch == null) {
      throw new ResourceNotFoundException(Batch.class);
    }
    return batch.getUnitPrice();
  }

  /**
   * Retrieve all batches.
   *
   * @return a list of all batches
   */
  public List<Batch> getAllBatches() {
    return batchRepository.findAll();
  }

  /**
   * Gets all units.
   *
   * @return the all units
   */
  public List<Unit> getAllUnits() {
    return (List<Unit>) unitRepository.findAll();
  }

  /**
   * Create a new unit.
   *
   * @param label  the label
   * @param symbol the symbol
   * @return the unit
   */
  @Transactional
  public Unit createUnit(String label, String symbol) {
    Unit unit = new Unit();
    unit.setLabel(label);
    unit.setSymbol(symbol);

    return unitRepository.save(unit);
  }


  /**
   * Create batch batch.
   *
   * @param newBatch the new batch
   * @param photo    the photo
   * @return the batch
   */
  public Batch createBatch(NewBatch newBatch, MultipartFile photo) {

    ProductType productTypeEnum = productTypeRepository.findById(newBatch.getProductType())
        .orElseThrow(() -> new ResourceNotFoundException("Product type not found"));
    Unit productUnitFound = unitRepository.findById(newBatch.getProductUnit())
        .orElseThrow(() -> new ResourceNotFoundException(Unit.class));
    Producer producer = producerRepository.findById(newBatch.getProducerId())
        .orElseThrow(() -> new ResourceNotFoundException(Producer.class));

    Product product = productRepository.findByName(newBatch.getProductName());

    if (product == null) {
      product = new Product();
      product.setName(newBatch.getProductName());
      product.setType(productTypeEnum);
      product.setDescription(newBatch.getProductDescription());
      product.setUnit(productUnitFound);
      Product newProduct;
      newProduct = productRepository.save(product);
      product.setProductId(newProduct.getProductId());
    } else if (!product.getType().equals(productTypeEnum)) {
      throw new BusinessException("Product type mismatch");
    }

    Batch batch = new Batch();
    batch.setProducer(producer);
    batch.setProduct(product);
    batch.setUnitPrice(newBatch.getUnitPrice());
    batch.setAvailabilityDate(newBatch.getAvailabilityDate());
    batch.setStatus(Batch.Status.PENDING);
    batch.setProposalDate(LocalDate.now());
    batch.setQuantity(newBatch.getQuantity());

    Photo newPhoto = null;
    if (newBatch.getPhotoId() != null) {
      newPhoto = photoRepository.findById(newBatch.getPhotoId())
          .orElseThrow(() -> new ResourceNotFoundException(Photo.class));

    } else if (photo != null && !photo.isEmpty()) {
      String blobUrl = azureBlobUploader.uploadImageToBlob(photo);
      newPhoto = new Photo();
      newPhoto.setPath(blobUrl);
      newPhoto = photoRepository.save(newPhoto);
    }
    batch.setPhoto(newPhoto);

    return batchRepository.save(batch);
  }

  /**
   * Retrieve all batches for a specific producer.
   *
   * @param producerId the ID of the producer
   * @return a list of batches
   */
  public List<Batch> getBatchesByProducer(Long producerId) {
    return batchRepository.findByProducerUserIdOrderByBatchIdDesc(producerId);

  }

  /**
   * Update a batch with a new photo.
   *
   * @param batchId  the ID of the batch to update
   * @param newPhoto the new photo to upload
   * @param photoId  the photo id
   * @return the updated batch
   */
  public Batch updatePhoto(Long batchId, MultipartFile newPhoto, Long photoId) {
    // Find the batch by ID
    Batch batch = batchRepository.findById(batchId)
        .orElseThrow(() -> new ResourceNotFoundException(Batch.class));

    // Upload the new photo
    Photo toEdit = null;
    if (photoId != null) {
      toEdit = photoRepository.findById(photoId)
          .orElseThrow(() -> new ResourceNotFoundException(Photo.class));

    } else if (newPhoto != null && !newPhoto.isEmpty()) {
      String blobUrl = azureBlobUploader.uploadImageToBlob(newPhoto);
      toEdit = new Photo();
      toEdit.setPath(blobUrl);
      toEdit = photoRepository.save(toEdit);
    }
    batch.setPhoto(toEdit);

    // Save the updated batch
    return batchRepository.save(batch);
  }

  /**
   * Reject a batch.
   *
   * @param batchId the ID of the batch
   * @param userId  the user id
   * @return true if the batch was denied, false otherwise
   */
  public boolean rejectBatch(Long batchId, Long userId) {
    Batch batch = batchRepository.findById(batchId).orElse(null);
    Manager manager = managerRepository.findById(userId).orElse(null);
    if (batch == null || manager == null) {
      return false;
    }
    batch.setStatus(Status.DENIED);
    batch.setManager(manager);
    batchRepository.save(batch);
    return true;
  }

  /**
   * Accepts a batch by updating its status to ACCEPTED and assigning a manager to it.
   *
   * @param batchId the ID of the batch to accept
   * @param userId  the ID of the manager accepting the batch
   */
  public void acceptBatch(Long batchId, Long userId) {
    Batch batch = batchRepository.findById(batchId)
        .orElseThrow(() -> new ResourceNotFoundException(Batch.class));

    Manager manager = managerRepository.findById(userId)
        .orElseThrow(() -> new ResourceNotFoundException(Manager.class));

    batch.setStatus(Status.ACCEPTED);
    batch.setManager(manager);
    batchRepository.save(batch);

    Notification notification = new Notification();
    notification.setBatch(batch);
    notification.setStatus(Notification.Status.UNREAD);
    notification.setRefusalReason(null);
    notification.setNotificationDate(LocalDate.now());
    notificationRepository.save(notification);

  }

  /**
   * Accepts a batch by updating its status to ACCEPTED and assigning a manager to it.
   *
   * @param batchId the ID of the batch to accept
   */
  public void receiveBatch(Long batchId) {
    Batch batch = batchRepository.findById(batchId).orElse(null);
    if (batch == null) {
      throw new ResourceNotFoundException(Batch.class);
    }
    if (batch.getStatus() != Status.ACCEPTED) {
      throw new BusinessException("Batch is not accepted");
    }
    if (batch.getDeliveryDate() != null) {
      throw new BusinessException("Batch is already received");
    }

    if (stockRepository.findByBatch(batch) != null) {
      throw new ConflictException("Stock already exists for this batch");
    }

    batch.setDeliveryDate(LocalDate.now());
    Batch savedBatch = batchRepository.save(batch);
    Stock stock = new Stock();
    stock.setBatch(batch);
    stock.setAvailableQuantity((int) batch.getQuantity());
    stock.setReservedQuantity(0);
    stock.setQuantitySold(0);
    stock.setQuantityWithdrawn(0);
    stock.setBatch(savedBatch);
    stockRepository.save(stock);
  }

  /**
   * withdrawn.
   *
   * @param stock    the stock
   * @param quantity the quantity
   */
  @Transactional(timeout = 10)
  public void withdrawn(Stock stock, int quantity) {
    stock.setAvailableQuantity(stock.getAvailableQuantity() - quantity);
    stock.setQuantityWithdrawn(stock.getQuantityWithdrawn() + quantity);
  }

  /**
   * Delist a batch.
   *
   * @param batchId the ID of the batch
   */
  @Transactional
  public void delistBatch(Long batchId) {
    Batch batch = batchRepository.findById(batchId).orElse(null);
    if (batch == null) {
      throw new ResourceNotFoundException(Batch.class);
    }
    batch.setStatus(Status.DELISTED);
    batchRepository.save(batch);
  }

}
