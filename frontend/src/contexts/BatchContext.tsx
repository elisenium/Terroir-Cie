import { createContext, useState, useEffect, ReactNode } from 'react';
import {
  fetchProductTypes as fetchProductTypesService,
  fetchProducts as fetchProductsService,
  createProductType as createProductTypeService,
  updateProductType as updateProductTypeService,
} from '../services/productService';
import {
  fetchUnits as fetchUnitsService,
  fetchPhotos as fetchPhotosService,
  fetchBatches as fetchBatchesService,
  delistBatch as delistBatchService,
} from '../services/batchService';
import { fetchAndSetData } from '../utils/utils.ts';
import {
  ProductType,
  Unit,
  Product,
  Photo,
  BatchContextType,
  Batch,
} from '../types';

const defaultBatchContext: BatchContextType = {
  productTypes: [],
  units: [],
  products: [],
  photos: [],
  years: [],
  fetchProductTypes: async () => {},
  fetchUnits: async () => {},
  fetchProducts: async () => {},
  fetchPhotos: async () => {},
  batches: [],
  fetchBatchData: async () => {},
  fetchOnlyBatches: async () => {},
  fetchYears: async () => {},
  addUnitToContext: () => {},
  createProductType: () => {},
  updateProductType: () => {},
  delistBatchByBatchId: async () => {},
};

const BatchContext = createContext<BatchContextType>(defaultBatchContext);

const BatchContextProvider = ({ children }: { children: ReactNode }) => {
  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [years, setYears] = useState<string[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);

  const fetchProductTypes = async () => {
    await fetchAndSetData(fetchProductTypesService, setProductTypes, (a, b) => {
      if (a.label.toLowerCase() === 'autre') return 1;
      if (b.label.toLowerCase() === 'autre') return -1;
      return a.label.localeCompare(b.label);
    });
  };

  const fetchBatchData = async () => {
    try {
      const [
        fetchedProductTypes,
        fetchedUnits,
        fetchedProducts,
        fetchedPhotos,
        fetchedBatches,
      ] = await Promise.all([
        fetchProductTypesService(),
        fetchUnitsService(),
        fetchProductsService(),
        fetchPhotosService(),
        fetchBatchesService(),
      ]);

      setProductTypes(fetchedProductTypes);
      setUnits(fetchedUnits);
      setProducts(fetchedProducts);
      setPhotos(fetchedPhotos);
      setBatches(fetchedBatches);
    } catch (error) {
      console.error('Error fetching batch data:', error);
    }
  };

  const fetchUnits = async () => {
    await fetchAndSetData(fetchUnitsService, setUnits, (a, b) =>
      a.label.localeCompare(b.label),
    );
  };

  const fetchProducts = async () => {
    await fetchAndSetData(fetchProductsService, setProducts, (a, b) =>
      a.name.localeCompare(b.name),
    );
  };

  const fetchPhotos = async () => {
    await fetchAndSetData(fetchPhotosService, setPhotos);
  };

  const fetchOnlyBatches = async () => {
    try {
      const fetchedBatches = await fetchBatchesService();
      setBatches(fetchedBatches);
    } catch (error) {
      console.error('Erreur lors du chargement des lots :', error);
    }
  };

  const fetchYears = async () => {
    try {
      const batches = await fetchBatchesService();
      const uniqueYears = Array.from(
        new Set(
          batches.map((batch) =>
            new Date(batch.availabilityDate).getFullYear().toString(),
          ),
        ),
      );
      setYears(uniqueYears);
    } catch (error) {
      console.error('Failed to fetch batches', error);
    }
  };

  useEffect(() => {
    fetchOnlyBatches();
    fetchYears();
  }, []);

  const createProductType = async (productType: ProductType) => {
    try {
      const createdType = await createProductTypeService(productType);
      setProductTypes((prev) => [...prev, createdType]);
    } catch (error) {
      console.error('Erreur lors de la création du type de produit :', error);
      throw error;
    }
  };

  const updateProductType = async (oldLabel: string, newLabel: string) => {
    try {
      await updateProductTypeService(oldLabel, newLabel);
      setProductTypes((prev) =>
        prev.map((type) =>
          type.label === oldLabel ? { ...type, label: newLabel } : type,
        ),
      );
    } catch (error) {
      console.error(
        'Erreur lors de la mise à jour du type de produit :',
        error,
      );
      throw error;
    }
  };

  const addUnitToContext = (newUnit: Unit) => {
    setUnits((prevUnits) => [...prevUnits, newUnit]);
  };

  const delistBatchByBatchId = async (batchId: number) => {
    try {
      await delistBatchService(batchId);
      setBatches((prevBatches) =>
        prevBatches.filter((batch) => batch.batchId !== batchId),
      );
    } catch (error) {
      console.error('Erreur lors du retrait du lot :', error);
    }
  };

  return (
    <BatchContext.Provider
      value={{
        productTypes,
        units,
        products,
        photos,
        years,
        fetchProductTypes,
        fetchUnits,
        fetchProducts,
        fetchPhotos,
        batches,
        fetchBatchData,
        fetchYears,
        addUnitToContext,
        createProductType,
        updateProductType,
        delistBatchByBatchId,
        fetchOnlyBatches,
      }}
    >
      {children}
    </BatchContext.Provider>
  );
};

export { BatchContext, BatchContextProvider };
