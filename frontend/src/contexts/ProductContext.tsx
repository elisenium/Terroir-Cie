import { createContext, useState, useEffect, ReactNode } from 'react';
import { fetchProductTypes, fetchProducts } from '../services/productService';
import { ProductType, Product, ProductContextType } from '../types';

const defaultProductContext: ProductContextType = {
  productTypes: [],
  products: [],
  fetchProductData: async () => {},
};

const ProductContext = createContext<ProductContextType>(defaultProductContext);

const ProductContextProvider = ({ children }: { children: ReactNode }) => {
  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const fetchProductData = async () => {
    try {
      const [fetchedProductTypes, fetchedProducts] = await Promise.all([
        fetchProductTypes(),
        fetchProducts(),
      ]);

      setProductTypes(fetchedProductTypes);
      setProducts(fetchedProducts);
    } catch (error) {
      console.error('Error fetching product data:', error);
    }
  };

  useEffect(() => {
    fetchProductData();
  }, []);

  return (
    <ProductContext.Provider
      value={{
        productTypes,
        products,
        fetchProductData,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export { ProductContext, ProductContextProvider };
