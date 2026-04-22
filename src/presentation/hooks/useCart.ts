import { useState, useCallback } from 'react';
import { type Product, type CartItem, type Sale } from '../../domain/entities';
import { SaleRepository } from '../../data/repositories';

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);

  const addItem = useCallback((product: Product) => {
    setItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems(prev => prev.filter(item => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems(prev => prev.map(item => 
      item.id === productId ? { ...item, quantity } : item
    ));
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    setDiscount(0);
  }, []);

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = Math.max(0, subtotal - discount);

  const checkout = async (paymentMethod: 'cash' | 'card'): Promise<Sale> => {
    if (items.length === 0) throw new Error('Cart is empty');

    const sale: Sale = {
      items: [...items],
      subtotal,
      discount,
      total,
      paymentMethod,
      timestamp: Date.now()
    };

    await SaleRepository.save(sale);
    clearCart();
    return sale;
  };

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    discount,
    setDiscount,
    total,
    checkout
  };
}
