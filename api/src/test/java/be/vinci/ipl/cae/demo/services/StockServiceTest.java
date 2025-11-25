package be.vinci.ipl.cae.demo.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import be.vinci.ipl.cae.demo.exceptions.BusinessException;
import be.vinci.ipl.cae.demo.exceptions.ResourceNotFoundException;
import be.vinci.ipl.cae.demo.models.entities.Batch;
import be.vinci.ipl.cae.demo.models.entities.Stock;
import be.vinci.ipl.cae.demo.repositories.BatchRepository;
import be.vinci.ipl.cae.demo.repositories.StockRepository;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class StockServiceTest {

  @Mock
  private StockRepository stockRepository;
  @Mock
  private BatchRepository batchRepository;

  @InjectMocks
  private StockService stockService;

  private Stock stock1;
  private Stock stock2;

  @BeforeEach
  void setUp() {
    stock1 = new Stock();
    stock1.setStockId(1L);
    stock1.setAvailableQuantity(10);

    stock2 = new Stock();
    stock2.setStockId(2L);
    stock2.setAvailableQuantity(20);
  }

  @Test
  void testGetStocksByBatchSuccess() {
    Long batchId = 1L;
    Mockito.when(stockRepository.findAllByBatchBatchId(batchId)).thenReturn(Arrays.asList(stock1, stock2));

    List<Stock> stocks = stockService.getStocksByBatch(batchId);

    assertAll(
        () -> assertNotNull(stocks),
        () -> assertEquals(2, stocks.size()),
        () -> assertEquals(10, stocks.get(0).getAvailableQuantity()),
        () -> assertEquals(20, stocks.get(1).getAvailableQuantity())
    );

    Mockito.verify(stockRepository, times(1)).findAllByBatchBatchId(batchId);
  }

  @Test
  void testGetStocksByBatchEmpty() {
    Long batchId = 1L;
    Mockito.when(stockRepository.findAllByBatchBatchId(batchId)).thenReturn(Arrays.asList());

    List<Stock> stocks = stockService.getStocksByBatch(batchId);

    assertAll(
        () -> assertNotNull(stocks),
        () -> assertTrue(stocks.isEmpty())
    );

    Mockito.verify(stockRepository, times(1)).findAllByBatchBatchId(batchId);
  }

  @Test
  void testGetAllStocks() {
    // Arrange
    Mockito.when(stockRepository.findAll()).thenReturn(Arrays.asList(stock1, stock2));

    // Act
    List<Stock> stocks = stockService.getAllStocks();

    // Assert
    assertAll(
        () -> assertNotNull(stocks),
        () -> assertEquals(2, stocks.size()),
        () -> assertEquals(10, stocks.get(0).getAvailableQuantity()),
        () -> assertEquals(20, stocks.get(1).getAvailableQuantity())
    );

    Mockito.verify(stockRepository, times(1)).findAll();
  }

  @Test
  void testRegisterSaleSuccess() {
    // Arrange
    Long batchId = 1L;
    int quantity = 5;

    Batch batch = new Batch();
    batch.setBatchId(batchId);

    Stock stock = new Stock();
    stock.setBatch(batch);
    stock.setAvailableQuantity(10);
    stock.setQuantitySold(0);

    when(batchRepository.findById(batchId)).thenReturn(java.util.Optional.of(batch));
    when(stockRepository.findByBatch(batch)).thenReturn(stock);

    // Act
    stockService.registerSale(batchId, quantity);

    // Assert
    assertAll(
        () -> assertEquals(5, stock.getAvailableQuantity()),
        () -> assertEquals(5, stock.getQuantitySold())
    );

    verify(batchRepository, times(1)).findById(batchId);
    verify(stockRepository, times(1)).findByBatch(batch);
    verify(stockRepository, times(1)).save(stock);
  }

  @Test
  void testRegisterSaleBatchNotFound() {
    // Arrange
    Long batchId = 1L;
    int quantity = 5;

    when(batchRepository.findById(batchId)).thenReturn(java.util.Optional.empty());

    // Act & Assert
    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> stockService.registerSale(batchId, quantity));
    assertEquals("Batch not found", exception.getMessage());

    verify(batchRepository, times(1)).findById(batchId);
    verify(stockRepository, never()).findByBatch(any());
    verify(stockRepository, never()).save(any());
  }

  @Test
  void testRegisterSaleQuantityOutOfBounds() {
    // Arrange
    Long batchId = 1L;
    int quantity = 15;

    Batch batch = new Batch();
    batch.setBatchId(batchId);

    Stock stock = new Stock();
    stock.setBatch(batch);
    stock.setAvailableQuantity(10);
    stock.setQuantitySold(0);

    when(batchRepository.findById(batchId)).thenReturn(java.util.Optional.of(batch));
    when(stockRepository.findByBatch(batch)).thenReturn(stock);

    // Act & Assert
    BusinessException exception = assertThrows(BusinessException.class, () -> stockService.registerSale(batchId, quantity));
    assertEquals("Quantity out of bounds", exception.getMessage());

    verify(batchRepository, times(1)).findById(batchId);
    verify(stockRepository, times(1)).findByBatch(batch);
    verify(stockRepository, never()).save(any());
  }

  @Test
  void testRegisterSaleNegativeQuantity() {
    // Arrange
    Long batchId = 1L;
    int quantity = -5;

    Batch batch = new Batch();
    batch.setBatchId(batchId);

    Stock stock = new Stock();
    stock.setBatch(batch);
    stock.setAvailableQuantity(10);
    stock.setQuantitySold(0);

    when(batchRepository.findById(batchId)).thenReturn(java.util.Optional.of(batch));
    when(stockRepository.findByBatch(batch)).thenReturn(stock);

    // Act & Assert
    BusinessException exception = assertThrows(BusinessException.class, () -> stockService.registerSale(batchId, quantity));
    assertEquals("Quantity out of bounds", exception.getMessage());

    verify(batchRepository, times(1)).findById(batchId);
    verify(stockRepository, times(1)).findByBatch(batch);
    verify(stockRepository, never()).save(any());
  }
}