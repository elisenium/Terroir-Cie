package be.vinci.ipl.cae.demo.repositories;

import be.vinci.ipl.cae.demo.models.entities.Batch;
import be.vinci.ipl.cae.demo.models.entities.Stock;
import io.micrometer.common.lang.NonNull;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

/**
 * The interface Stock repository.
 */
@Repository
public interface StockRepository extends CrudRepository<Stock, Long> {

  /**
   * Find by batch stock.
   *
   * @param batch the batch
   * @return the stock
   */
  Stock findByBatch(Batch batch);

  /**
   * Find all stocks associated with a given batch ID.
   *
   * @param batchId the ID of the batch
   * @return a list of stocks associated with the given batch ID
   */
  List<Stock> findAllByBatchBatchId(Long batchId);

  /**
   * Find all stocks.
   *
   * @return a list of stocks
   */
  @Override
  List<Stock> findAll();

  /**
   * Find a stock by its id.
   *
   * @param stockId the id
   * @return the stock
   */
  @NonNull
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  Optional<Stock> findByStockId(@NonNull Long stockId);

  /**
   * Find a stock by batch.
   *
   * @param batch the id
   * @return the stock
   */
  @NonNull
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  Optional<Stock> findStockByBatch(@NonNull Batch batch);
}