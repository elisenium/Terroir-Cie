package be.vinci.ipl.cae.demo.services;


import be.vinci.ipl.cae.demo.exceptions.BusinessException;
import be.vinci.ipl.cae.demo.exceptions.ResourceNotFoundException;
import be.vinci.ipl.cae.demo.models.entities.Batch;
import be.vinci.ipl.cae.demo.models.entities.Stock;
import be.vinci.ipl.cae.demo.repositories.BatchRepository;
import be.vinci.ipl.cae.demo.repositories.StockRepository;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Stock service.
 */
@Service
@AllArgsConstructor
public class StockService {
  private final StockRepository stockRepository;
  private final BatchRepository batchRepository;

  /**
   * Retrieve all stock information for a specific batch.
   *
   * @param batchId the ID of the batch
   * @return a list of stocks associated with the specified batch
   */
  public List<Stock> getStocksByBatch(Long batchId) {
    return stockRepository.findAllByBatchBatchId(batchId);
  }

  /**
   * Retrieve all stocks.
   *
   * @return a list of all stocks
   */
  public List<Stock> getAllStocks() {
    return stockRepository.findAll();
  }

  /**
   * register a sale of a specific quantity of a stock.
   *
   * @param batchId the id of the batch
   * @param quantity the quantity
   */
  @Transactional
  public void registerSale(Long batchId, int quantity) {
    Batch batch = batchRepository.findById(batchId)
        .orElseThrow(() -> new ResourceNotFoundException(Batch.class));

    Stock stock = stockRepository.findByBatch(batch);
    if (quantity <= 0 || quantity > stock.getAvailableQuantity()) {
      throw new BusinessException("Quantity out of bounds");
    }

    stock.setAvailableQuantity(stock.getAvailableQuantity() - quantity);
    stock.setQuantitySold(stock.getQuantitySold() + quantity);
    stockRepository.save(stock);
  }
}
