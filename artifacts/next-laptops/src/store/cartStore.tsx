import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type CartItem = {
  productId: number;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  ram?: string;
  storage?: string;
  ramType?: string;
  ramTypeOther?: string;
  storageType?: string;
  storageTypeOther?: string;
};

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'price' | 'slug' | 'name' | 'image'>, productDetails: { price: number; slug: string; name: string; image: string }) => void;
  updateQuantity: (productId: number, quantity: number, ram?: string, storage?: string) => void;
  removeItem: (productId: number, ram?: string, storage?: string) => void;
  clearCart: () => void;
  totalItems: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem('next-cart');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('next-cart', JSON.stringify(items));
  }, [items]);

  const addItem = (item: Omit<CartItem, 'price' | 'slug' | 'name' | 'image'>, productDetails: { price: number; slug: string; name: string; image: string }) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === item.productId && i.ram === item.ram && i.storage === item.storage);
      if (existing) {
        return prev.map(i => i === existing ? {
          ...i,
          quantity: i.quantity + item.quantity,
          ramType: item.ramType,
          ramTypeOther: item.ramTypeOther,
          storageType: item.storageType,
          storageTypeOther: item.storageTypeOther,
        } : i);
      }
      return [...prev, { ...item, ...productDetails }];
    });
  };

  const updateQuantity = (productId: number, quantity: number, ram?: string, storage?: string) => {
    setItems(prev => prev.map(i => {
      if (i.productId === productId && i.ram === ram && i.storage === storage) {
        return { ...i, quantity: Math.max(1, quantity) };
      }
      return i;
    }));
  };

  const removeItem = (productId: number, ram?: string, storage?: string) => {
    setItems(prev => prev.filter(i => !(i.productId === productId && i.ram === ram && i.storage === storage)));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, totalItems }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
