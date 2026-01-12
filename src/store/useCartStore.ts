import { create } from "zustand";

export type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];

  addToCart: (product: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;

  // derived state
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;

  calculateTotals: () => void;
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addToCart: (product) => {
    const items = get().items;
    const existing = items.find(item => item.id === product.id);

    let updatedItems: CartItem[];

    if (existing) {
      updatedItems = items.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      updatedItems = [...items, { ...product, quantity: 1 }];
    }

    set({ items: updatedItems });
    get().calculateTotals();
  },

  removeFromCart: (id) => {
    set({
      items: get().items.filter(item => item.id !== id),
    });
    get().calculateTotals();
  },

  clearCart: () => {
    set({ items: [] });
    get().calculateTotals();
  },

  subtotal: 0,
  tax: 0,
  shipping: 0,
  total: 0,

  calculateTotals: () => {
    const items = get().items;

    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const tax = subtotal * 0.07; // 7%
    const shipping = subtotal > 0 ? 50 : 0;
    const total = subtotal + tax + shipping;

    set({ subtotal, tax, shipping, total });
  },
}));
