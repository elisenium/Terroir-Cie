package be.vinci.ipl.cae.demo.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;

import be.vinci.ipl.cae.demo.exceptions.BusinessException;
import be.vinci.ipl.cae.demo.exceptions.ConflictException;
import be.vinci.ipl.cae.demo.exceptions.ResourceNotFoundException;
import be.vinci.ipl.cae.demo.models.dtos.NewBatch;
import be.vinci.ipl.cae.demo.models.entities.Batch;
import be.vinci.ipl.cae.demo.models.entities.Manager;
import be.vinci.ipl.cae.demo.models.entities.Photo;
import be.vinci.ipl.cae.demo.models.entities.Producer;
import be.vinci.ipl.cae.demo.models.entities.Product;
import be.vinci.ipl.cae.demo.models.entities.ProductType;
import be.vinci.ipl.cae.demo.models.entities.Stock;
import be.vinci.ipl.cae.demo.models.entities.Unit;
import be.vinci.ipl.cae.demo.repositories.*;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.multipart.MultipartFile;

@ExtendWith(MockitoExtension.class)
class BatchServiceTest {

  @Mock
  private BatchRepository batchRepository;
  @Mock
  private StockRepository stockRepository;
  @Mock
  private ProductRepository productRepository;
  @Mock
  private ProducerRepository producerRepository;
  @Mock
  private PhotoRepository photoRepository;
  @Mock
  private UnitRepository unitRepository;
  @Mock
  private AzureBlobUploader azureBlobUploader;
  @Mock
  private ManagerRepository managerRepository;
  @Mock
  private NotificationRepository notificationRepository;
  @Mock
  private ProductTypeRepository productTypeRepository;
  @Mock
  private Batch batch;
  @Mock
  private Batch batch1;
  @Mock
  private Batch batch2;
  @Mock
  private Photo photo;
  @Mock
  Unit unit1;
  @Mock
  Unit unit2;
  @Mock
  Unit unit3;

  private BatchService batchService;

  @BeforeEach
  void setUp() {
    batch = new Batch();
    batch.setBatchId(1L);
    batch.setUnitPrice(10.0);
    batch = new Batch();
    batch.setBatchId(1L);
    batch.setUnitPrice(10.0);
    batch.setQuantity(100);
    batch.setStatus(Batch.Status.PENDING);
    batch.setProposalDate(LocalDate.of(2023, 1, 1));
    batch.setAvailabilityDate(LocalDate.of(2023, 12, 31));

    batch1 = new Batch();
    batch1.setBatchId(11L);
    batch1.setUnitPrice(10.0);

    batch2 = new Batch();
    batch2.setBatchId(2L);
    batch2.setUnitPrice(15.0);

    unit1 = new Unit();
    unit1.setSymbol("kg");
    unit1.setLabel("Kilogramme");

    unit2 = new Unit();
    unit2.setSymbol("L");
    unit2.setLabel("Litre");

    unit3 = new Unit();
    unit3.setSymbol("pot");
    unit3.setLabel("Pot");

    photo = new Photo();
    photo.setPhotoId(1L);
    photo.setPath("../photo.jpg");

    batchService = new BatchService(batchRepository, stockRepository, productRepository,
        producerRepository, photoRepository, unitRepository, azureBlobUploader, productTypeRepository, managerRepository, notificationRepository);
  }

  @Test
  void testGetUnitPriceSuccess() {
    Mockito.when(batchRepository.findById(1L)).thenReturn(Optional.of(batch));

    Double unitPrice = batchService.getUnitPrice(1L);
    assertAll(
        () -> assertNotNull(unitPrice),
        () -> assertEquals(10.0, unitPrice)
    );
  }

  @Test
  void testGetUnitPriceBatchNotFound() {
    Mockito.when(batchRepository.findById(1L)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      batchService.getUnitPrice(1L);
    });

    assertEquals("Batch not found", exception.getMessage());
  }

  @Test
  void testGetAllBatches() {
    Mockito.when(batchRepository.findAll()).thenReturn(Arrays.asList(batch1, batch2));

    List<Batch> batches = batchService.getAllBatches();

    assertAll(
        () -> assertNotNull(batches),
        () -> assertEquals(2, batches.size()),
        () -> assertEquals(10.0, batches.get(0).getUnitPrice()),
        () -> assertEquals(15.0, batches.get(1).getUnitPrice())
    );
  }

  @Test
  void testGetAllUnits() {
    Mockito.when(batchService.getAllUnits()).thenReturn(Arrays.asList(unit1, unit2, unit3));

    List<Unit> unitsList = batchService.getAllUnits();
    assertAll(
        () -> assertNotNull(unitsList),
        () -> assertEquals(3, unitsList.size())
    );
  }

  @Test
  void testUpdatePhotoBatchNotFound() {
    Long batchId = 1L;
    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      batchService.updatePhoto(batchId, null, 1L);
    });

    assertEquals("Batch not found", exception.getMessage());
  }

  @Test
  void testReceiveBatchSuccess() {
    Mockito.when(batchRepository.findById(1L)).thenReturn(Optional.of(batch));
    Mockito.when(stockRepository.findByBatch(batch)).thenReturn(null);

    batch.setStatus(Batch.Status.ACCEPTED);
    batchService.receiveBatch(1L);

    assertNotNull(batch.getDeliveryDate());
  }

  @Test
  void testReceiveBatchNotAccepted() {
    Long batchId = 1L;
    Batch batch = new Batch();
    batch.setBatchId(batchId);
    batch.setStatus(Batch.Status.PENDING);
    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.of(batch));

    BusinessException exception = assertThrows(BusinessException.class, () -> {
      batchService.receiveBatch(batchId);
    });

    assertEquals("Batch is not accepted", exception.getMessage());
  }

  @Test
  void testReceiveBatchAlreadyReceived() {
    Long batchId = 1L;
    Batch batch = new Batch();
    batch.setBatchId(batchId);
    batch.setStatus(Batch.Status.ACCEPTED);
    batch.setDeliveryDate(LocalDate.now());
    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.of(batch));

    BusinessException exception = assertThrows(BusinessException.class, () -> {
      batchService.receiveBatch(batchId);
    });

    assertEquals("Batch is already received", exception.getMessage());
  }

  @Test
  void testCreateUnitSuccess() {
    Unit newUnit = new Unit();
    newUnit.setSymbol("L");
    newUnit.setLabel("Litre");

    Mockito.when(unitRepository.save(any(Unit.class))).thenReturn(newUnit);

    Unit createdUnit = batchService.createUnit(newUnit.getLabel(), newUnit.getSymbol());

    assertAll(
        () -> assertNotNull(createdUnit),
        () -> assertEquals("L", createdUnit.getSymbol()),
        () -> assertEquals("Litre", createdUnit.getLabel())
    );

    Mockito.verify(unitRepository).save(any(Unit.class));
  }

  @Test
  void testRejectBatchSuccess() {
    Long batchId = 1L;
    Long userId = 2L;

    Batch batch = new Batch();
    batch.setBatchId(batchId);
    batch.setStatus(Batch.Status.PENDING);

    Manager manager = new Manager();
    manager.setUserId(userId);

    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.of(batch));
    Mockito.when(managerRepository.findById(userId)).thenReturn(Optional.of(manager));

    boolean result = batchService.rejectBatch(batchId, userId);

    assertAll(
        () -> assertTrue(result),
        () -> assertEquals(Batch.Status.DENIED, batch.getStatus()),
        () -> assertEquals(manager, batch.getManager())
    );

    Mockito.verify(batchRepository).save(batch);
  }

  @Test
  void testRejectBatchBatchNotFound() {
    Long batchId = 1L;
    Long userId = 2L;

    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.empty());

    boolean result = batchService.rejectBatch(batchId, userId);

    assertFalse(result);
    Mockito.verify(batchRepository, Mockito.never()).save(any(Batch.class));
  }

  @Test
  void testRejectBatchManagerNotFound() {
    Long batchId = 1L;
    Long userId = 2L;

    Batch batch = new Batch();
    batch.setBatchId(batchId);

    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.of(batch));
    Mockito.when(managerRepository.findById(userId)).thenReturn(Optional.empty());

    boolean result = batchService.rejectBatch(batchId, userId);

    assertFalse(result);
    Mockito.verify(batchRepository, Mockito.never()).save(any(Batch.class));
  }

  @Test
  void testAcceptBatchSuccess() {
    Long batchId = 1L;
    Long userId = 2L;

    Batch batch = new Batch();
    batch.setBatchId(batchId);
    batch.setStatus(Batch.Status.PENDING);

    Manager manager = new Manager();
    manager.setUserId(userId);

    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.of(batch));
    Mockito.when(managerRepository.findById(userId)).thenReturn(Optional.of(manager));

    batchService.acceptBatch(batchId, userId);

    assertAll(
        () -> assertEquals(Batch.Status.ACCEPTED, batch.getStatus()),
        () -> assertEquals(manager, batch.getManager())
    );

    Mockito.verify(batchRepository).save(batch);
  }

  @Test
  void testAcceptBatchBatchNotFound() {
    Long batchId = 1L;
    Long userId = 2L;

    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      batchService.acceptBatch(batchId, userId);
    });

    assertEquals("Batch not found", exception.getMessage());
    Mockito.verify(batchRepository, Mockito.never()).save(any(Batch.class));
  }

  @Test
  void testAcceptBatchManagerNotFound() {
    Long batchId = 1L;
    Long userId = 2L;

    Batch batch = new Batch();
    batch.setBatchId(batchId);

    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.of(batch));
    Mockito.when(managerRepository.findById(userId)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      batchService.acceptBatch(batchId, userId);
    });

    assertEquals("Manager not found", exception.getMessage());
    Mockito.verify(batchRepository, Mockito.never()).save(any(Batch.class));
  }

  @Test
  void testReceiveBatchNotFound() {
    Long batchId = 1L;
    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      batchService.receiveBatch(batchId);
    });

    assertEquals("Batch not found", exception.getMessage());
  }

  @Test
  void testReceiveBatchStockAlreadyExists() {
    Long batchId = 1L;
    Batch batch = new Batch();
    batch.setBatchId(batchId);
    batch.setStatus(Batch.Status.ACCEPTED);
    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.of(batch));
    Mockito.when(stockRepository.findByBatch(batch)).thenReturn(new Stock());

    ConflictException exception = assertThrows(ConflictException.class, () -> {
      batchService.receiveBatch(batchId);
    });

    assertEquals("Stock already exists for this batch", exception.getMessage());
  }

  @Test
  void testUpdatePhotoWithNewPhoto() {
    Long batchId = 1L;
    MultipartFile newPhoto = mock(MultipartFile.class);
    Mockito.when(newPhoto.isEmpty()).thenReturn(false);

    // Valeur retournée par le mock AzureBlobUploader
    String mockBlobUrl = "https://mocked-url.com/test-image.jpg";
    Mockito.when(azureBlobUploader.uploadImageToBlob(newPhoto)).thenReturn(mockBlobUrl);

    Photo savedPhoto = new Photo();
    savedPhoto.setPhotoId(1L);
    savedPhoto.setPath(mockBlobUrl);

    // Simule le batch existant
    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.of(batch));
    Mockito.when(photoRepository.save(any(Photo.class))).thenReturn(savedPhoto);

    Batch updatedBatchMock = new Batch();
    updatedBatchMock.setBatchId(batchId);
    updatedBatchMock.setPhoto(savedPhoto);

    Mockito.when(batchRepository.save(any(Batch.class))).thenReturn(updatedBatchMock);

    Batch updatedBatch = batchService.updatePhoto(batchId, newPhoto, null);

    assertAll(
        () -> assertNotNull(updatedBatch.getPhoto()),
        () -> assertEquals(mockBlobUrl, updatedBatch.getPhoto().getPath())
    );

    Mockito.verify(azureBlobUploader).uploadImageToBlob(newPhoto); // ✅ vérifie l’appel au mock
    Mockito.verify(photoRepository).save(any(Photo.class));
    Mockito.verify(batchRepository).save(any(Batch.class));
  }


  @Test
  void testUpdatePhotoWithExistingPhotoId() {
    Long batchId = 1L;
    Long photoId = 2L;

    Photo existingPhoto = new Photo();
    existingPhoto.setPhotoId(photoId);
    existingPhoto.setPath("https://mocked-url.com/existing-photo.jpg");

    MultipartFile emptyPhoto = mock(MultipartFile.class);

    Batch existingBatch = new Batch();
    existingBatch.setBatchId(batchId);
    existingBatch.setPhoto(existingPhoto);

    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.of(existingBatch));
    Mockito.when(photoRepository.findById(photoId)).thenReturn(Optional.of(existingPhoto));
    Mockito.when(batchRepository.save(any(Batch.class))).thenAnswer(invocation -> invocation.getArgument(0));

    Batch updatedBatch = batchService.updatePhoto(batchId, emptyPhoto, photoId);

    assertAll(
        () -> assertNotNull(updatedBatch),
        () -> assertNotNull(updatedBatch.getPhoto()),
        () -> assertEquals(photoId, updatedBatch.getPhoto().getPhotoId()),
        () -> assertEquals("https://mocked-url.com/existing-photo.jpg", updatedBatch.getPhoto().getPath())
    );

    Mockito.verify(batchRepository).save(existingBatch);
  }

  @Test
  void testUpdatePhotoPhotoNotFound() {
    Long batchId = 1L;
    Long photoId = 2L;

    Batch batch = new Batch();
    batch.setBatchId(batchId);

    Mockito.when(batchRepository.findById(batchId)).thenReturn(Optional.of(batch));
    Mockito.when(photoRepository.findById(photoId)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      batchService.updatePhoto(batchId, null, photoId);
    });

    assertEquals("Photo not found", exception.getMessage());
  }

  @Test
  void testGetBatchesByProducer() {
    Producer producer = mock(Producer.class);

    Batch batch1 = new Batch();
    batch1.setBatchId(1L);
    batch1.setUnitPrice(10.0);
    batch1.setProducer(producer);

    Batch batch2 = new Batch();
    batch2.setBatchId(2L);
    batch2.setUnitPrice(15.0);
    batch2.setProducer(producer);

    List<Batch> mockBatches = Arrays.asList(batch2, batch1);
    Mockito.when(batchRepository.findByProducerUserIdOrderByBatchIdDesc(producer.getUserId()))
        .thenReturn(mockBatches);

    List<Batch> result = batchService.getBatchesByProducer(producer.getUserId());

    assertAll(
        () -> assertNotNull(result),
        () -> assertEquals(2, result.size()),
        () -> assertEquals(2L, result.get(0).getBatchId()),
        () -> assertEquals(1L, result.get(1).getBatchId())
    );

    Mockito.verify(batchRepository).findByProducerUserIdOrderByBatchIdDesc(producer.getUserId());
  }

  @Test
  void testCreateBatchSuccess() {
    NewBatch newBatch = new NewBatch();
    newBatch.setProductType(1L);
    newBatch.setProductUnit(2L);
    newBatch.setProducerId(4L);
    newBatch.setProductName("Test Product");
    newBatch.setProductDescription("Test Description");
    newBatch.setUnitPrice(10.0);
    newBatch.setAvailabilityDate(LocalDate.of(2025, 12, 31));
    newBatch.setQuantity(100);

    ProductType productType = new ProductType();
    Unit productUnit = new Unit();
    Producer producer = new Producer();
    Product product = new Product();
    Photo savedPhoto = new Photo();
    Batch savedBatch = new Batch();

    MultipartFile photo = mock(MultipartFile.class);
    Mockito.when(photo.isEmpty()).thenReturn(false);

    Mockito.when(productTypeRepository.findById(1L)).thenReturn(Optional.of(productType));
    Mockito.when(unitRepository.findById(2L)).thenReturn(Optional.of(productUnit));
    Mockito.when(producerRepository.findById(4L)).thenReturn(Optional.of(producer));
    Mockito.when(productRepository.findByName("Test Product")).thenReturn(null);
    Mockito.when(productRepository.save(any(Product.class))).thenReturn(product);
    Mockito.when(photoRepository.save(any(Photo.class))).thenReturn(savedPhoto);
    Mockito.when(batchRepository.save(any(Batch.class))).thenReturn(savedBatch);

    Mockito.when(azureBlobUploader.uploadImageToBlob(any(MultipartFile.class)))
        .thenReturn("https://mocked-url.com/test.jpg");

    Batch result = batchService.createBatch(newBatch, photo);

    assertNotNull(result);
    Mockito.verify(azureBlobUploader).uploadImageToBlob(photo);
    Mockito.verify(photoRepository).save(any(Photo.class));
    Mockito.verify(batchRepository).save(any(Batch.class));
  }

  @Test
  void testCreateBatchProductTypeNotFound() {
    NewBatch newBatch = new NewBatch();
    newBatch.setProductType(1L);

    Mockito.when(productTypeRepository.findById(1L)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      batchService.createBatch(newBatch, null);
    });

    assertEquals("Product type not found", exception.getMessage());
  }

  @Test
  void testCreateBatchUnitNotFound() {
    NewBatch newBatch = new NewBatch();
    newBatch.setProductType(1L);
    newBatch.setProductUnit(2L);

    Mockito.when(productTypeRepository.findById(1L)).thenReturn(Optional.of(new ProductType()));
    Mockito.when(unitRepository.findById(2L)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      batchService.createBatch(newBatch, null);
    });

    assertEquals("Unit not found", exception.getMessage());
  }

  @Test
  void testCreateBatchProducerNotFound() {
    NewBatch newBatch = new NewBatch();
    newBatch.setProductType(1L);
    newBatch.setProductUnit(2L);
    newBatch.setProducerId(4L);

    Mockito.when(productTypeRepository.findById(1L)).thenReturn(Optional.of(new ProductType()));
    Mockito.when(unitRepository.findById(2L)).thenReturn(Optional.of(new Unit()));
    Mockito.when(producerRepository.findById(4L)).thenReturn(Optional.empty());

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
      batchService.createBatch(newBatch, null);
    });

    assertEquals("Producer not found", exception.getMessage());
  }


}