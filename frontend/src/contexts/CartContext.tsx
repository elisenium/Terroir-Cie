import { createContext, useState, useEffect, ReactNode } from 'react';
import { Batch, CartItem, CartContextType } from '../types';

const defaultCartContext: CartContextType = {
  cart: [],
  setCart: () => {},
  addToCart: () => {},
  updateQuantity: () => {},
  removeFromCart: () => {},
  getTotalItems: () => 0,
  isMaxQuantityReached: () => false,
};

const CartContext = createContext<CartContextType>(defaultCartContext);

const CartContextProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const storedCart = localStorage.getItem('cart');
    return storedCart ? JSON.parse(storedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (
    batch: Batch,
    quantity: number,
    availableQuantity: number,
  ) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) => item.batch.batchId === batch.batchId,
      );
      if (existingItem) {
        return prevCart.map((item) =>
          item.batch.batchId === batch.batchId
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [...prevCart, { batch, quantity, availableQuantity }];
    });
  };

  const updateQuantity = (batchId: number, quantity: number) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.batch.batchId === batchId
          ? { ...item, quantity: Math.max(quantity, 1) }
          : item,
      ),
    );
  };
  const removeFromCart = (batchId: number) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item.batch.batchId !== batchId),
    );
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const isMaxQuantityReached = (batchId: number): boolean => {
    const item = cart.find((item) => item.batch.batchId === batchId);
    if (!item) return false;
    return item.quantity >= item.availableQuantity;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        setCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        getTotalItems,
        isMaxQuantityReached,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export { CartContextProvider, CartContext };
