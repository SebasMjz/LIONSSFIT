import { useCallback, useState } from 'react';
import type { Product } from '../data/catalog';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  drop: string;
  qty: number;
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  const add = useCallback((p: Product) => {
    setItems((prev) => {
      if (p.stock <= 0) return prev;
      const found = prev.find((i) => i.id === p.id);
      if (found) return prev.map((i) => (i.id === p.id ? { ...i, qty: Math.min(p.stock, i.qty + 1) } : i));
      return [...prev, { id: p.id, name: p.name, price: p.price, image: p.image, drop: p.drop, qty: 1 }];
    });
  }, []);

  const updateQty = useCallback((id: string, delta: number) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i)).filter((i) => i.qty > 0));
  }, []);

  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  return { items, add, updateQty, remove, clear, count, total };
}
