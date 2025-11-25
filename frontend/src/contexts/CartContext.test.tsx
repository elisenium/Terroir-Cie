import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, test, expect, beforeEach } from 'vitest';
import { CartContextProvider, CartContext } from './CartContext';
import { Batch } from '../types';

describe('CartContext', () => {
  const mockBatch: Batch = {
    batchId: 1,
    product: {
      productId: 1,
      name: 'Mock Product',
      type: { productTypeId: 1, label: 'Mock Type' },
      description: 'This is a mock product',
      unit: { unitId: 1, label: 'Kilogram', symbol: 'kg' },
    },
    producer: {
      userId: 1,
      gender: 'Male',
      lastName: 'Doe',
      firstName: 'John',
      address: {
        street: 'Mock Street',
        number: '123',
        postalCode: '12345',
        municipality: 'Mock City',
        country: 'Mock Country',
      },
      phone: '123456789',
      email: 'mock@producer.com',
      role: 'Producer',
      registrationDate: '2025-01-01',
      companyName: 'Mock Company',
    },
    status: 'PENDING',
    unitPrice: 10.0,
    proposalDate: '2025-01-01',
    availabilityDate: '2025-01-10',
    deliveryDate: null,
    manager: undefined,
    photo: { photoId: 1, path: '/mock/path/to/photo.jpg' },
    quantity: 100,
  };

  beforeEach(() => {
    localStorage.clear();
  });

  test('provides default values', () => {
    render(
      <CartContextProvider>
        <CartContext.Consumer>
          {({ cart, getTotalItems }) => (
            <div>
              <div>Cart Items: {cart.length}</div>
              <div>Total Items: {getTotalItems()}</div>
            </div>
          )}
        </CartContext.Consumer>
      </CartContextProvider>,
    );

    expect(screen.getByText(/Cart Items: 0/i)).toBeTruthy();
    expect(screen.getByText(/Total Items: 0/i)).toBeTruthy();
  });

  test('addToCart adds items to the cart', async () => {
    render(
      <CartContextProvider>
        <CartContext.Consumer>
          {({ cart, addToCart }) => (
            <div>
              <button onClick={() => addToCart(mockBatch, 2, 10)}>
                Add Item
              </button>
              <div>Cart Items: {cart.length}</div>
            </div>
          )}
        </CartContext.Consumer>
      </CartContextProvider>,
    );

    expect(screen.getByText(/Cart Items: 0/i)).toBeTruthy();

    fireEvent.click(screen.getByText(/Add Item/i));

    await waitFor(() => {
      expect(screen.getByText(/Cart Items: 1/i)).toBeTruthy();
    });
  });

  test('addToCart updates quantity for existing items', async () => {
    render(
      <CartContextProvider>
        <CartContext.Consumer>
          {({ cart, addToCart }) => (
            <div>
              <button onClick={() => addToCart(mockBatch, 2, 10)}>
                Add Item
              </button>
              <div>
                Quantity: {cart.length > 0 ? cart[0].quantity : 'No Items'}
              </div>
            </div>
          )}
        </CartContext.Consumer>
      </CartContextProvider>,
    );

    fireEvent.click(screen.getByText(/Add Item/i));
    fireEvent.click(screen.getByText(/Add Item/i));

    await waitFor(() => {
      expect(screen.getByText(/Quantity: 4/i)).toBeTruthy();
    });
  });

  test('updateQuantity updates the quantity of an item', async () => {
    render(
      <CartContextProvider>
        <CartContext.Consumer>
          {({ cart, addToCart, updateQuantity }) => (
            <div>
              <button onClick={() => addToCart(mockBatch, 2, 10)}>
                Add Item
              </button>
              <button onClick={() => updateQuantity(1, 5)}>
                Update Quantity
              </button>
              <div>
                Quantity: {cart.length > 0 ? cart[0].quantity : 'No Items'}
              </div>
            </div>
          )}
        </CartContext.Consumer>
      </CartContextProvider>,
    );

    fireEvent.click(screen.getByText(/Add Item/i));
    fireEvent.click(screen.getByText(/Update Quantity/i));

    await waitFor(() => {
      expect(screen.getByText(/Quantity: 5/i)).toBeTruthy();
    });
  });

  test('removeFromCart removes an item from the cart', async () => {
    render(
      <CartContextProvider>
        <CartContext.Consumer>
          {({ cart, addToCart, removeFromCart }) => (
            <div>
              <button onClick={() => addToCart(mockBatch, 2, 10)}>
                Add Item
              </button>
              <button onClick={() => removeFromCart(1)}>Remove Item</button>
              <div>Cart Items: {cart.length}</div>
            </div>
          )}
        </CartContext.Consumer>
      </CartContextProvider>,
    );

    fireEvent.click(screen.getByText(/Add Item/i));

    await waitFor(() => {
      expect(screen.getByText(/Cart Items: 1/i)).toBeTruthy();
    });

    fireEvent.click(screen.getByText(/Remove Item/i));

    await waitFor(() => {
      expect(screen.getByText(/Cart Items: 0/i)).toBeTruthy();
    });
  });

  test('getTotalItems calculates the total number of items in the cart', async () => {
    render(
      <CartContextProvider>
        <CartContext.Consumer>
          {({ addToCart, getTotalItems }) => (
            <div>
              <button onClick={() => addToCart(mockBatch, 2, 10)}>
                Add Item
              </button>
              <button onClick={() => addToCart(mockBatch, 3, 10)}>
                Add Another Item
              </button>
              <div>Total Items: {getTotalItems()}</div>
            </div>
          )}
        </CartContext.Consumer>
      </CartContextProvider>,
    );

    expect(screen.getByText(/Total Items: 0/i)).toBeTruthy();

    fireEvent.click(screen.getByText(/Add Item/i));
    fireEvent.click(screen.getByText(/Add Another Item/i));

    await waitFor(() => {
      expect(screen.getByText(/Total Items: 5/i)).toBeTruthy();
    });
  });

  test('cart state is saved to and restored from localStorage', async () => {
    render(
      <CartContextProvider>
        <CartContext.Consumer>
          {({ addToCart }) => (
            <div>
              <button onClick={() => addToCart(mockBatch, 2, 10)}>
                Add Item
              </button>
            </div>
          )}
        </CartContext.Consumer>
      </CartContextProvider>,
    );

    fireEvent.click(screen.getByText(/Add Item/i));

    await waitFor(() => {
      const storedCart = JSON.parse(localStorage.getItem('cart') || '[]');
      expect(storedCart.length).toBe(1);
      expect(storedCart[0].quantity).toBe(2);
    });
  });

  test('initializes cart from localStorage when data exists', () => {
    const storedCart = [
      {
        batch: mockBatch,
        quantity: 2,
      },
    ];
    localStorage.setItem('cart', JSON.stringify(storedCart));

    render(
      <CartContextProvider>
        <CartContext.Consumer>
          {({ cart }) => <div>Cart Items: {cart.length}</div>}
        </CartContext.Consumer>
      </CartContextProvider>,
    );

    expect(screen.getByText(/Cart Items: 1/i)).toBeTruthy();
  });

  test('initializes cart as empty when localStorage is empty', () => {
    localStorage.clear();

    render(
      <CartContextProvider>
        <CartContext.Consumer>
          {({ cart }) => <div>Cart Items: {cart.length}</div>}
        </CartContext.Consumer>
      </CartContextProvider>,
    );

    expect(screen.getByText(/Cart Items: 0/i)).toBeTruthy();
  });
});
