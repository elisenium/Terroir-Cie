package be.vinci.ipl.cae.demo.controllers;

import be.vinci.ipl.cae.demo.models.entities.Product;
import be.vinci.ipl.cae.demo.models.entities.ProductType;
import be.vinci.ipl.cae.demo.models.entities.Unit;
import be.vinci.ipl.cae.demo.repositories.ProductRepository;
import be.vinci.ipl.cae.demo.services.ProductService;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Controller to handle requests related to products.
 */
@RestController
@AllArgsConstructor
@RequestMapping("/products")
public class ProductController {

  /**
   * Service to handle product-related operations.
   */
  private final ProductService productService;
  private final ProductRepository productRepository;

  /**
   * Controller of the GET /products request.
   *
   * @return a list of all products
   */
  @GetMapping("")
  public List<Product> getAllProducts() {
    return productService.getAllProducts();
  }

  /**
   * Gets product by name.
   *
   * @param label the label
   * @return the product by name
   */
  @GetMapping("/name")
  public Product getProductByName(@RequestParam String label) {
    if (label == null || label.isEmpty()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          "Product name cannot be null or empty");
    }
    Product product = productService.getProductByName(label);
    if (product == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
    }
    return product;
  }

  /**
   * Controller of the GET /products/types request.
   *
   * @return a list of all product types
   */
  @GetMapping("/types")
  public List<ProductType> getAllProductTypes() {
    return productService.getAllProductTypes();
  }

  /**
   * Gets productType by name.
   *
   * @param label the name
   * @return the product type by name
   */
  @GetMapping("/type")
  public ProductType getProductTypeByLabel(@RequestParam String label) {
    if (label == null || label.isEmpty()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          "Product type name cannot be null or empty");
    }
    ProductType productType = productService.getProductTypeByLabel(label);
    if (productType == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product type not found");
    }
    return productType;
  }

  /**
   * Create a product.
   *
   * @param product the product
   * @return the product
   */
  @PreAuthorize("hasRole('ROLE_PRODUCER')")
  @PostMapping
  public Product createProduct(@RequestBody Product product) {
    if (product == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product cannot be null");
    }
    if (productRepository.findByName(product.getName()) != null) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Product already exists");
    }
    ProductType type = product.getType();
    String name = product.getName();
    String description = product.getDescription();
    Unit unit = product.getUnit();

    return productService.createOne(name, type, description, unit);
  }

  /**
   * Get product by ID.
   *
   * @param id the id
   * @return the product
   */
  @GetMapping("/{id}")
  public Product getProduct(@PathVariable Long id) {
    if (id == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product ID cannot be null");
    }
    return productRepository.findById(id).orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Product not found"));
  }

  /**
   * Create a product type.
   *
   * @param productType the product type
   * @return the product type
   */
  @PreAuthorize("hasRole('ROLE_MANAGER')")
  @PostMapping("/types")
  public ProductType createProductType(@RequestBody ProductType productType) {
    if (productType.getLabel() == null || productType.getLabel().isBlank()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product type name cannot be null");
    } else if (productService.getProductTypeByLabel(productType.getLabel()) != null) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Product type already exists");
    }
    return productService.createProductType(productType.getLabel());
  }

  /**
   * Update product type product type.
   *
   * @param label       the label
   * @param productType the product type
   * @return the product type
   */
  @PreAuthorize("hasRole('ROLE_MANAGER')")
  @PutMapping("/types")
  public ProductType updateProductType(@RequestParam String label,
      @RequestBody ProductType productType) {
    if (productType.getLabel() == null || productType.getLabel().isBlank()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Label cannot be empty");
    }

    ProductType existingType = productService.getProductTypeByLabel(label);
    if (existingType == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product type not found");
    }

    if (label.equals(productType.getLabel())) {
      return existingType;
    }

    if (productService.getProductTypeByLabel(productType.getLabel()) != null) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "New label already exists");
    }

    if (existingType.getVersion() != productType.getVersion()) {
      throw new OptimisticLockingFailureException("Product type has been updated by another user");
    }

    return productService.updateProductType(label, productType.getLabel());
  }
}
