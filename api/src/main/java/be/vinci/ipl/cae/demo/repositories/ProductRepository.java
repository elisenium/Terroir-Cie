package be.vinci.ipl.cae.demo.repositories;

import be.vinci.ipl.cae.demo.models.entities.Product;
import java.util.List;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

/**
 * Product repository.
 */
@Repository
public interface ProductRepository extends CrudRepository<Product, Long> {

  /**
   * Find all products.
   *
   * @return the list of products
   */
  @Override
  List<Product> findAll();

  /**
   * Find a product by its name.
   *
   * @param name the name of the product
   * @return the product
   */
  Product findByName(String name);

}

