package be.vinci.ipl.cae.demo.controllers;

import be.vinci.ipl.cae.demo.models.entities.Stock;
import be.vinci.ipl.cae.demo.repositories.BatchRepository;
import be.vinci.ipl.cae.demo.repositories.StockRepository;
import be.vinci.ipl.cae.demo.services.BatchService;
import be.vinci.ipl.cae.demo.services.StockService;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Controller to handle requests related to stocks.
 */
@RestController
@AllArgsConstructor
@RequestMapping("/stocks")
public class StockController {

  private final StockService stockService;
  private final BatchService batchService;
  private final BatchRepository batchRepository;
  private final StockRepository stockRepository;

  /**
   * Get all stock information for a specific batch.
   *
   * @param batchId the ID of the batch
   * @return a list of stocks associated with the given batch
   */
  @GetMapping("/{batchId}")
  public List<Stock> getStocksByBatch(@PathVariable Long batchId) {
    if (!batchRepository.existsById(batchId)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Batch not found");
    }
    return stockService.getStocksByBatch(batchId);
  }

  /**
   * Controller of the GET /stock request.
   *
   * @return a list of all stocks
   */
  @GetMapping
  public List<Stock> getStocks() {
    return stockService.getAllStocks();
  }

  /**
   * Updates the available quantity of a stock item.
   *
   * @param stockId             The ID of the stock to update.
   * @param quantityToWithdrawn The new quantity to set for the stock.
   * @throws ResponseStatusException if the stock with the given ID is not found. This will update
   *                                 the stock with ID 1 to have an available quantity of 10.
   */
  @Transactional
  @PutMapping("/{stockId}/quantity")
  public void updateStockQuantity(@PathVariable Long stockId,
      @RequestParam int quantityToWithdrawn) {
    Stock stock = stockRepository.findByStockId(stockId)
        .orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Stock not found"));
    batchService.withdrawn(stock, quantityToWithdrawn);
    stockRepository.save(stock);
  }

  /**
   * Register a sale made the store.
   *
   * @param batchId the ID of the batch
   *
   * @param quantity the quantity to register
   */
  @PutMapping("/openSale")
  public void registerOpenSale(@RequestParam Long batchId,
      @RequestParam int quantity) {
    stockService.registerSale(batchId, quantity);
  }
}

