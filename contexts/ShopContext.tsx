import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { storageService } from '../services/storageService';
import { Shop, MenuItem, CartItem } from '../types';

const CART_KEY = 'wa_menu_cart';

interface ShopContextType {
  shop: Shop | null;
  menuItems: MenuItem[];
  cart: CartItem[];
  loading: boolean;
  setShopBySlug: (slug: string) => Promise<void>;
  updateCart: (item: MenuItem, delta: number) => void;
  clearCart: () => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

// A corrupted or hand-edited value in storage must not crash the app.
const loadCart = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [shop, setShop] = useState<Shop | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  // Starts true so the menu page shows "Loading" instead of flashing "not found".
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
      // Storage can be full or blocked (private mode). The cart still works in memory.
      console.warn('Could not save the cart:', error);
    }
  }, [cart]);

  const setShopBySlug = useCallback(async (slug: string) => {
    setLoading(true);
    try {
      const found = await storageService.getShopBySlug(slug);
      if (!found) {
        setShop(null);
        setMenuItems([]);
        return;
      }

      const items = await storageService.getMenuItems(found.id);
      setShop(found);
      setMenuItems(items);

      // Keep a saved cart in sync with the current menu: drop lines from other
      // shops, items that were deleted or marked sold out, and refresh prices.
      setCart(prev =>
        prev.flatMap(line => {
          const current = items.find(i => i.id === line.id);
          return line.shopId === found.id && current?.isAvailable
            ? [{ ...current, quantity: line.quantity }]
            : [];
        })
      );
    } catch (error) {
      console.error('Error loading shop:', error);
      setShop(null);
      setMenuItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateCart = (item: MenuItem, delta: number) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        const newQty = existing.quantity + delta;
        if (newQty <= 0) return prev.filter(i => i.id !== item.id);
        return prev.map(i => (i.id === item.id ? { ...i, quantity: newQty } : i));
      }
      if (delta > 0) return [...prev, { ...item, quantity: 1 }];
      return prev;
    });
  };

  const clearCart = () => setCart([]);

  return (
    <ShopContext.Provider
      value={{ shop, menuItems, cart, loading, setShopBySlug, updateCart, clearCart }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (context === undefined) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
