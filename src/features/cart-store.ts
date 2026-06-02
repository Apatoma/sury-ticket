import { create } from 'zustand';
import type { Product } from '../types';

export interface CartItem {
  productId: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  photoUrl?: string;
}

interface CartStore {
  items: CartItem[];
  addItem: (product: Product, quantity: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  addItem: (product, quantity) => {
    const totalPrice = Math.round(product.pricePerUnit * quantity * 100) / 100;
    set((state) => {
      const existing = state.items.find((i) => i.productId === product.id);
      if (existing) {
        const newQuantity = existing.quantity + quantity;
        const newTotal = Math.round(product.pricePerUnit * newQuantity * 100) / 100;
        return { items: state.items.map((i) => (i.productId === product.id ? { ...i, quantity: newQuantity, totalPrice: newTotal } : i)) };
      }
      return { items: [...state.items, { productId: product.id, name: product.name, quantity, unit: product.unit, unitPrice: product.pricePerUnit, totalPrice, photoUrl: product.photoUrl ?? undefined }] };
    });
  },
  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      set((state) => ({ items: state.items.filter((i) => i.productId !== productId) }));
      return;
    }
    set((state) => ({
      items: state.items.map((i) => {
        if (i.productId !== productId) return i;
        const newTotal = Math.round(i.unitPrice * quantity * 100) / 100;
        return { ...i, quantity, totalPrice: newTotal };
      }),
    }));
  },
  removeItem: (productId) => set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
  clear: () => set({ items: [] }),
  getTotal: () => Math.round(get().items.reduce((sum, i) => sum + i.totalPrice, 0) * 100) / 100,
  getItemCount: () => get().items.length,
}));
