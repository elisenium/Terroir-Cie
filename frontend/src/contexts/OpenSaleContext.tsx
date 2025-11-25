import {
  createContext,
  useState,
  useEffect,
  useContext,
  ReactNode,
} from 'react';
import { OpenSaleContextType, OpenSaleItem, Batch } from '../types';
import { registerOpenSale } from '../services/stockService';
import { StockContext } from './StockContext';
import { fetchBatches as fetchBatchService } from '../services/batchService';

const defaultOpenSaleContext: OpenSaleContextType = {
  sales: [],
  addSale: () => {},
  updateQuantity: () => {},
  removeSale: () => {},
  confirmSales: async () => {},
  fetchBatchesOrderedByProductName: async () => {},
  batches: [],
};

const OpenSaleContext = createContext<OpenSaleContextType>(
  defaultOpenSaleContext,
);

const OpenSaleProvider = ({ children }: { children: ReactNode }) => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [sales, setSales] = useState<OpenSaleItem[]>(() => {
    const storedSales = localStorage.getItem('openSales');
    return storedSales ? JSON.parse(storedSales) : [];
  });
  const { stocks, fetchStocksByBatch } = useContext(StockContext);
  useEffect(() => {
    localStorage.setItem('openSales', JSON.stringify(sales));
  }, [sales]);

  const addSale = (batch: Batch, quantity: number) => {
    const stock = stocks.find((s) => s.batch.batchId === batch.batchId);
    if (!stock || quantity <= 0 || quantity > stock.availableQuantity) {
      return;
    }

    setSales((prev) => {
      const existing = prev.find(
        (item) => item.batch.batchId === batch.batchId,
      );
      if (existing) {
        return prev.map((item) =>
          item.batch.batchId === batch.batchId
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      } else {
        return [...prev, { batch, quantity }];
      }
    });
  };

  const updateQuantity = (batchId: number, quantity: number) => {
    if (quantity < 0) return;

    setSales((prev) =>
      prev.map((item) =>
        item.batch.batchId === batchId ? { ...item, quantity } : item,
      ),
    );
  };

  const removeSale = (batchId: number) => {
    setSales((prev) => prev.filter((item) => item.batch.batchId !== batchId));
  };

  const confirmSales = async () => {
    try {
      for (const { batch, quantity } of sales) {
        await registerOpenSale(batch.batchId, quantity);
        fetchStocksByBatch(batch.batchId);
      }
      setSales([]);
    } catch (err) {
      console.error(err);
    }
  };
  const fetchBatchesOrderedByProductName = async () => {
    try {
      const data = await fetchBatchService();
      const batches = data.sort((a, b) =>
        a.product.name.localeCompare(b.product.name),
      );
      setBatches(batches);
    } catch (error) {
      console.error(
        'Erreur lors de la récupération des lots triés par date :',
        error,
      );
    }
  };

  return (
    <OpenSaleContext.Provider
      value={{
        sales,
        addSale,
        updateQuantity,
        removeSale,
        confirmSales,
        fetchBatchesOrderedByProductName,
        batches,
      }}
    >
      {children}
    </OpenSaleContext.Provider>
  );
};

export { OpenSaleContext, OpenSaleProvider };
