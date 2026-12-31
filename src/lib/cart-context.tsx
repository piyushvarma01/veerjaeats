import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";

import { DELIVERY_FEE } from "./shop-data";

export type CartItem = {
  key: string;
  productId: string;
  name: string;
  sizeId: string;
  sizeLabel: string;
  price: number;
  mrp?: number;
  quantity: number;
  image: string;
};

export type PlacedOrder = {
  orderNumber: string;
  customerName: string;
  total: number;
  items: CartItem[];
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  delivery: number;
  total: number;
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  order: PlacedOrder | null;
  addItem: (item: Omit<CartItem, "key">) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
  openCheckout: () => Promise<void>;
  closeCheckout: () => void;
  placeOrder: (customerName: string, orderNumber?: string) => PlacedOrder;
  dismissOrder: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "veerja-cart";
const RESUME_KEY = "veerja-resume-checkout";

function readSavedCart(): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((i): i is CartItem => Boolean(i) && typeof i.key === "string" && typeof i.productId === "string" && typeof i.sizeId === "string" && typeof i.price === "number" && Number.isInteger(i.quantity) && i.quantity > 0);
  } catch { return []; }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  const [loaded, setLoaded] = useState(false);
  const navigate = useNavigate();

  // The cart is kept on this device so it survives sign-in and moving between pages.
  useEffect(() => {
    const saved = readSavedCart();
    setItems(saved);
    setLoaded(true);
    if (!sessionStorage.getItem(RESUME_KEY)) return;
    sessionStorage.removeItem(RESUME_KEY);
    void supabase.auth.getSession().then(({ data }) => { if (data.session && saved.length) setCheckoutOpen(true); });
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }, [items, loaded]);

  // Ordering needs an account: signed-out shoppers sign in first and come straight back to checkout.
  const openCheckout = useCallback(async () => {
    setCartOpen(false);
    const { data } = await supabase.auth.getSession();
    if (data.session) { setCheckoutOpen(true); return; }
    sessionStorage.setItem(RESUME_KEY, "1");
    await navigate({ to: "/auth", search: { redirect: window.location.pathname, reason: "checkout" } });
  }, [navigate]);

  const addItem = useCallback((item: Omit<CartItem, "key">) => {
    const key = `${item.productId}-${item.sizeId}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + item.quantity } : i,
        );
      }
      return [...prev, { ...item, key }];
    });
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.key !== key)
        : prev.map((i) => (i.key === key ? { ...i, quantity } : i)),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const delivery = items.length ? DELIVERY_FEE : 0;
    return {
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal,
      delivery,
      total: subtotal + delivery,
      isCartOpen,
      isCheckoutOpen,
      order,
      addItem,
      setQuantity,
      removeItem,
      clear: () => setItems([]),
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      openCheckout,
      closeCheckout: () => setCheckoutOpen(false),
      placeOrder: (customerName: string, confirmedOrderNumber?: string) => {
        const placed: PlacedOrder = {
          orderNumber: confirmedOrderNumber ?? `VE${Date.now().toString().slice(-8)}`,
          customerName,
          total: subtotal + delivery,
          items,
        };
        setOrder(placed);
        setItems([]);
        setCheckoutOpen(false);
        return placed;
      },
      dismissOrder: () => setOrder(null),
    };
  }, [items, isCartOpen, isCheckoutOpen, order, addItem, setQuantity, removeItem, openCheckout]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
