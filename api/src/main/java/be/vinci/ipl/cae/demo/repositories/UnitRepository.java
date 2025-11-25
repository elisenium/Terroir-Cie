package be.vinci.ipl.cae.demo.repositories;

import be.vinci.ipl.cae.demo.models.entities.Unit;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

/**
 * The interface Unit repository.
 */
@Repository
public interface UnitRepository extends CrudRepository<Unit, Long> {
  /**
   * Find all units.
   *
   * @return the list of units
   */
  @Override
  Iterable<Unit> findAll();

  /**
   * Find a unit by its name.
   *
   * @param label the name of the unit
   * @return the unit
   */
  Unit findByLabel(String label);

  /**
   * Find unit by label & symbol boolean.
   *
   * @param label  the label
   * @param symbol the symbol
   * @return the boolean
   */
  Unit findUnitByLabelAndSymbol(String label, String symbol);

  /**
   * Find unit by label unit.
   *
   * @param label the label
   * @return the unit
   */
  Unit findUnitByLabel(String label);
}
