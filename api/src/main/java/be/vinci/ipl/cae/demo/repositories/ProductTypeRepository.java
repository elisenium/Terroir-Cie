package be.vinci.ipl.cae.demo.repositories;

import be.vinci.ipl.cae.demo.models.entities.ProductType;
import java.util.List;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

/**
 * Product repository.
 */
@Repository
public interface ProductTypeRepository extends CrudRepository<ProductType, Long> {

  /**
   * Find all product type.
   *
   * @return the list of product types
   */
  @Override
  List<ProductType> findAll();

  /**
   * Find a product type by its name.
   *
   * @param label the name of the product type
   * @return the product type
   */
  ProductType findByLabel(String label);

}
