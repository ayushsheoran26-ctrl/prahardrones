"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CheckCircle2, Info } from "lucide-react";
import type { CartItem, Product } from "@/lib/types";
import {
  calculateGstBreakdown,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from "@/lib/format";

interface ToastMessage {
  id: number;
  text: string;
  tone: "blue" | "orange";
}

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: Product, quantity?: number) => void;
  addMultipleItems: (products: Product[]) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  itemCount: number;
  itemsTotal: number;
  shippingFee: number;
  grandTotal: number;
  gstBreakdown: ReturnType<typeof calculateGstBreakdown>;
  toasts: ToastMessage[];
}

const STORAGE_KEY = "prahar_drones_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

function productToCartItem(product: Product, quantity = 1): CartItem {
  return {
    productId: product.id,
    slug: product.slug,
    sku: product.sku,
    hsnCode: product.hsnCode,
    name: product.name,
    brand: product.brand,
    price: product.price,
    mrp: product.mrp,
    gstRate: product.gstRate,
    imageUrl: product.imageUrl,
    stock: product.stock,
    quantity: Math.min(quantity, Math.max(1, product.stock)),
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const pushToast = useCallback((text: string, tone: "blue" | "orange" = "blue") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const addItem = useCallback(
    (product: Product, quantity = 1) => {
      if (product.stock <= 0) {
        pushToast(`${product.name} is currently out of stock.`, "orange");
        return;
      }
      setItems((prev) => {
        const existing = prev.find((i) => i.productId === product.id);
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, product.stock);
          return prev.map((i) =>
            i.productId === product.id ? { ...i, quantity: nextQty, stock: product.stock } : i
          );
        }
        return [...prev, productToCartItem(product, quantity)];
      });
      pushToast(`Added "${product.name}" to your cart`, "blue");
    },
    [pushToast]
  );

  const addMultipleItems = useCallback(
    (products: Product[]) => {
      const valid = products.filter((p) => p.stock > 0);
      if (valid.length === 0) return;
      setItems((prev) => {
        const next = [...prev];
        for (const product of valid) {
          const idx = next.findIndex((i) => i.productId === product.id);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              quantity: Math.min(next[idx].quantity + 1, product.stock),
              stock: product.stock,
            };
          } else {
            next.push(productToCartItem(product, 1));
          }
        }
        return next;
      });
      setIsDrawerOpen(true);
      pushToast(`Added ${valid.length} custom build parts to your cart`, "blue");
    },
    [pushToast]
  );

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.productId !== productId);
      }
      return prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(quantity, Math.max(1, i.stock)) }
          : i
      );
    });
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const itemsTotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items]
  );

  const shippingFee = useMemo(
    () =>
      itemsTotal === 0 || itemsTotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE,
    [itemsTotal]
  );

  const grandTotal = itemsTotal + shippingFee;
  const gstBreakdown = useMemo(
    () => calculateGstBreakdown(itemsTotal, 18),
    [itemsTotal]
  );

  const value: CartContextValue = {
    items,
    isDrawerOpen,
    openDrawer: () => setIsDrawerOpen(true),
    closeDrawer: () => setIsDrawerOpen(false),
    addItem,
    addMultipleItems,
    updateQuantity,
    removeItem,
    clearCart,
    itemCount,
    itemsTotal,
    shippingFee,
    grandTotal,
    gstBreakdown,
    toasts,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      {toasts.length > 0 && !isDrawerOpen && (
        <div className="no-print fixed bottom-5 right-5 z-40 flex flex-col gap-2 pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-lg ${
                t.tone === "orange" ? "border-amber-300" : "border-[#475a39]/30"
              }`}
            >
              {t.tone === "orange" ? (
                <Info className="h-4 w-4 shrink-0 text-amber-500" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#475a39]" />
              )}
              <span>{t.text}</span>
            </div>
          ))}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
