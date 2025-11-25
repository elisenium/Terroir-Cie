package be.vinci.ipl.cae.demo.repositories;

import be.vinci.ipl.cae.demo.models.entities.Batch;
import java.util.List;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

/**
 * Batch repository.
 */
@Repository
public interface BatchRepository extends CrudRepository<Batch, Long> {

  /**
   * Find all batches.
   *
   * @return the list of batches
   */
  @Override
  List<Batch> findAll();

  /**
   * Find all batches for a given producer. param producerId the ID of the producer
   *
   * @param producerId the producer id
   * @return the list of batches
   */
  List<Batch> findByProducerUserIdOrderByBatchIdDesc(Long producerId);

  /**
   * Find all batches ordered by their delivery date descending.
   *
   * @return the list of batches
   */
  List<Batch> findAllByOrderByProposalDateDesc();

}
