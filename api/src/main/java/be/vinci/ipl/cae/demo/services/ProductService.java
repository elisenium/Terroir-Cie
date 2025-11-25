package be.vinci.ipl.cae.demo.services;

import be.vinci.ipl.cae.demo.exceptions.BusinessException;
import be.vinci.ipl.cae.demo.exceptions.ResourceNotFoundException;
import be.vinci.ipl.cae.demo.models.entities.Product;
import be.vinci.ipl.cae.demo.models.entities.ProductType;
import be.vinci.ipl.cae.demo.models.entities.Unit;
import be.vinci.ipl.cae.demo.repositories.PhotoRepository;
import be.vinci.ipl.cae.demo.repositories.ProductRepository;
import be.vinci.ipl.cae.demo.repositories.ProductTypeRepository;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Product service.
 */
@Service
@AllArgsConstructor
public class ProductService {

  private final ProductRepository productRepository;
  private final ProductTypeRepository productTypeRepository;
  private final PhotoRepository photoRepository;


  /**
   * Retrieve all products.
   *
   * @return a list of all products
   */
  public List<Product> getAllProducts() {
    return productRepository.findAll();

  }

  /**
   * Retrieve all product types.
   *
   * @return a list of all product types
   */
  public List<ProductType> getAllProductTypes() {
    return productTypeRepository.findAll();
  }

  /**
   * Gets product by name.
   *
   * @param name the name
   * @return the product by name
   */
  public Product getProductByName(String name) {
    return productRepository.findByName(name);
  }

  /**
   * Gets a product type by name.
   *
   * @param name the name
   * @return the product type by name
   */
  public ProductType getProductTypeByLabel(String name) {
    return productTypeRepository.findByLabel(name);
  }

  /**
   * Create one product.
   *
   * @param name        the name
   * @param type        the type
   * @param description the description
   * @param unit        the unit
   * @return the product
   */
  @Transactional
  public Product createOne(String name, ProductType type, String description, Unit unit) {
    Product product = new Product();
    product.setName(name);
    product.setDescription(description);
    product.setType(type);
    product.setUnit(unit);

    return productRepository.save(product);
  }

  /**
   * Create productType.
   *
   * @param label of the productType to create. Must be unique.
   * @return productType created.
   * @throws BusinessException if the productType already exists.
   */
  @Transactional
  public ProductType createProductType(String label) {
    if (productTypeRepository.findByLabel(label) != null) {
      throw new ResourceNotFoundException("Product type already exists.");
    }

    ProductType productType = new ProductType();
    productType.setLabel(label);
    return productTypeRepository.save(productType);
  }

  /**
   * Update product type.
   *
   * @param oldLabel the old label.
   * @param newLabel the new label.
   * @return updated productType, null if the productType does not exist.
   * @throws BusinessException if the productType already exists.
   */
  @Transactional
  public ProductType updateProductType(String oldLabel, String newLabel) {
    if (oldLabel.equals(newLabel)) {
      return productTypeRepository.findByLabel(oldLabel);
    }
    ProductType productType = productTypeRepository.findByLabel(oldLabel);
    if (productType != null) {
      productType.setLabel(newLabel);
      return productTypeRepository.save(productType);
    }
    return null;
  }

}