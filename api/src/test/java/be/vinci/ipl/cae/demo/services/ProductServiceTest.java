package be.vinci.ipl.cae.demo.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import be.vinci.ipl.cae.demo.exceptions.ResourceNotFoundException;
import be.vinci.ipl.cae.demo.models.entities.Product;
import be.vinci.ipl.cae.demo.models.entities.ProductType;
import be.vinci.ipl.cae.demo.models.entities.Unit;
import be.vinci.ipl.cae.demo.repositories.ProductRepository;
import be.vinci.ipl.cae.demo.repositories.ProductTypeRepository;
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
class ProductServiceTest {

  @Mock
  private ProductRepository productRepository;
  @Mock
  private ProductTypeRepository productTypeRepository;

  @InjectMocks
  private ProductService productService;

  private Product product;
  private ProductType productType;
  private Unit unit;

  @BeforeEach
  void setUp() {
    product = new Product();
    product.setProductId(1L);
    product.setName("Test Product");

    productType = new ProductType();
    productType.setProductTypeId(1L);
    productType.setLabel("Test Type");

    unit = new Unit();
    unit.setUnitId(1L);
    unit.setLabel("Kilogrammme");
    unit.setSymbol("kg");
  }

  @Test
  void testGetAllProducts() {
    Mockito.when(productRepository.findAll()).thenReturn(Arrays.asList(product));

    List<Product> products = productService.getAllProducts();

      assertAll(
          () -> assertNotNull(products),
          () -> assertEquals(1, products.size()),
          () -> assertEquals("Test Product", products.get(0).getName())
      );
    Mockito.verify(productRepository, times(1)).findAll();
  }

  @Test
  void testGetAllProductTypes() {
    Mockito.when(productTypeRepository.findAll()).thenReturn(Arrays.asList(productType));

    List<ProductType> productTypes = productService.getAllProductTypes();

    assertAll(
        () -> assertNotNull(productTypes),
        () -> assertEquals(1, productTypes.size()),
        () -> assertEquals("Test Type", productTypes.get(0).getLabel())
    );

    Mockito.verify(productTypeRepository, times(1)).findAll();
  }

  @Test
  void testGetProductByName() {
    Mockito.when(productRepository.findByName("Test Product")).thenReturn(product);

    Product result = productService.getProductByName("Test Product");

    assertAll(
        () -> assertNotNull(result),
        () -> assertEquals("Test Product", result.getName())
    );

    Mockito.verify(productRepository, times(1)).findByName("Test Product");
  }

  @Test
  void testGetProductTypeByLabel() {
    Mockito.when(productTypeRepository.findByLabel("Test Type")).thenReturn(productType);

    ProductType result = productService.getProductTypeByLabel("Test Type");

    assertAll(
        () -> assertNotNull(result),
        () -> assertEquals("Test Type", result.getLabel())
    );

    Mockito.verify(productTypeRepository, times(1)).findByLabel("Test Type");
  }

  @Test
  void testCreateOne() {
    Mockito.when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

    Product result = productService.createOne("Test Product", productType, "Description", unit);

    assertAll(
        () -> assertNotNull(result),
        () -> assertEquals("Test Product", result.getName()),
        () -> assertEquals("Description", result.getDescription()),
        () -> assertEquals(productType, result.getType()),
        () -> assertEquals(unit, result.getUnit())
    );

    Mockito.verify(productRepository, times(1)).save(any(Product.class));
  }

  @Test
  void testCreateProductTypeSuccess() {
    String label = "Nouveau Type";
    ProductType newType = new ProductType();
    newType.setLabel(label);

    Mockito.when(productTypeRepository.findByLabel(label)).thenReturn(null);
    Mockito.when(productTypeRepository.save(any(ProductType.class))).thenReturn(newType);

    ProductType result = productService.createProductType(label);

    assertAll(
        () -> assertNotNull(result),
        () -> assertEquals(label, result.getLabel())
    );

    Mockito.verify(productTypeRepository).findByLabel(label);
    Mockito.verify(productTypeRepository).save(any(ProductType.class));
  }

  @Test
  void testCreateProductTypeAlreadyExists() {
    String label = "Type Existant";
    ProductType existingType = new ProductType();
    existingType.setLabel(label);

    Mockito.when(productTypeRepository.findByLabel(label)).thenReturn(existingType);

    ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () ->
        productService.createProductType(label)
    );

    assertEquals("Product type already exists.", exception.getMessage());
    Mockito.verify(productTypeRepository).findByLabel(label);
    Mockito.verify(productTypeRepository, never()).save(any(ProductType.class));
  }

  @Test
  void testUpdateProductTypeSameLabel() {
    String label = "Type Existant";
    ProductType existingType = new ProductType();
    existingType.setLabel(label);

    Mockito.when(productTypeRepository.findByLabel(label)).thenReturn(existingType);

    ProductType result = productService.updateProductType(label, label);

    assertAll(
        () -> assertNotNull(result),
        () -> assertEquals(label, result.getLabel())
    );

    Mockito.verify(productTypeRepository).findByLabel(label);
    Mockito.verify(productTypeRepository, never()).save(any(ProductType.class));
  }

  @Test
  void testUpdateProductTypeSuccess() {
    String oldLabel = "Ancien Type";
    String newLabel = "Nouveau Type";
    ProductType existingType = new ProductType();
    existingType.setLabel(oldLabel);

    ProductType updatedType = new ProductType();
    updatedType.setLabel(newLabel);

    Mockito.when(productTypeRepository.findByLabel(oldLabel)).thenReturn(existingType);
    Mockito.when(productTypeRepository.save(any(ProductType.class))).thenReturn(updatedType);

    ProductType result = productService.updateProductType(oldLabel, newLabel);

    assertAll(
        () -> assertNotNull(result),
        () -> assertEquals(newLabel, result.getLabel())
    );

    Mockito.verify(productTypeRepository).findByLabel(oldLabel);
    Mockito.verify(productTypeRepository).save(any(ProductType.class));
  }

  @Test
  void testUpdateProductTypeNotFound() {
    String oldLabel = "Type Inexistant";
    String newLabel = "Nouveau Type";

    Mockito.when(productTypeRepository.findByLabel(oldLabel)).thenReturn(null);

    ProductType result = productService.updateProductType(oldLabel, newLabel);

    assertNull(result);

    Mockito.verify(productTypeRepository).findByLabel(oldLabel);
    Mockito.verify(productTypeRepository, never()).save(any(ProductType.class));
  }

}