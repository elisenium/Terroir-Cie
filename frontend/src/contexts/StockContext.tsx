import { createContext, useState, ReactNode, useEffect } from 'react';
import {
  fetchStockByBatchId,
  fetchStocks,
  updateStockQuantity,
} from '../services/stockService';
import { Stock, StockContextType } from '../types';

const defaultStockContext: StockContextType = {
  stocks: [],
  fetchStocksByBatch: async () => Promise.resolve([]),
  fetchAllStocks: async () => Promise.resolve([]),
  updateStockQuantityByBatch: async () => Promise.resolve(),
};

const StockContext = createContext<StockContextType>(defaultStockContext);

const StockContextProvider = ({ children }: { children: ReactNode }) => {
  const [stocks, setStocks] = useState<Stock[]>([]);

  const fetchStocksByBatch = async (batchId: number) => {
    try {
      const fetchedStock = await fetchStockByBatchId(batchId);

      setStocks((prev) => {
        const others = prev.filter((s) => s.batch.batchId !== batchId);
        return [...others, ...fetchedStock];
      });

      return fetchedStock;
    } catch (error) {
      console.error('Erreur lors de la récupération des stocks :', error);
      return [];
    }
  };

  const updateStockQuantityByBatch = async (
    stockId: number,
    quantityToWithdrawn: number,
  ) => {
    try {
      await updateStockQuantity(stockId, quantityToWithdrawn);

      const updatedStocks = await fetchStocks();
      setStocks(updatedStocks);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('Conflit de version')
      ) {
        alert('Conflit détecté. Veuillez recharger les données.');
      } else {
        console.error('Erreur lors de la mise à jour de la quantité :', error);
      }
    }
  };

  const fetchAllStocks = async () => {
    try {
      const fetchedStocks = await fetchStocks();
      setStocks(fetchedStocks);
      return fetchedStocks;
    } catch (error) {
      console.error('Erreur lors de la récupération des stocks :', error);
      return [];
    }
  };

  useEffect(() => {
    fetchAllStocks();
  }, []);

  return (
    <StockContext.Provider
      value={{
        stocks,
        fetchStocksByBatch,
        fetchAllStocks,
        updateStockQuantityByBatch,
      }}
    >
      {children}
    </StockContext.Provider>
  );
};

export { StockContext, StockContextProvider };
