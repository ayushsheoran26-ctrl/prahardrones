"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  formatINR,
  formatINRDecimal,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/format";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    itemsTotal,
    shippingFee,
    grandTotal,
    gstBreakdown,
  } = useCart();

  if (!isDrawerOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - itemsTotal);
  const freeShippingPct = Math.min(100, (itemsTotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      {/* Soft Backdrop */}
      <div
        onClick={closeDrawer}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
      />

      {/* Clean White Slide-over Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#475a39]" />
            <h2 className="text-base font-bold text-slate-900">Shopping Cart</h2>
            <span className="rounded-full bg-[#f2f6ee] px-2.5 py-0.5 text-xs font-bold text-[#35452a] tabular-nums">
              {items.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="border-b border-slate-100 bg-slate-50 px-5 py-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              <Truck className="h-3.5 w-3.5 text-[#475a39]" />
              {remainingForFreeShipping === 0 && itemsTotal > 0 ? (
                <span className="font-semibold text-emerald-700">
                  You unlocked Free Express Shipping!
                </span>
              ) : (
                <span>
                  Add{" "}
                  <strong className="text-slate-900">
                    {formatINR(remainingForFreeShipping)}
                  </strong>{" "}
                  more for Free Shipping
                </span>
              )}
            </span>
            <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
              {Math.round(freeShippingPct)}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-[#475a39] transition-all duration-300"
              style={{ width: `${freeShippingPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
                <ShoppingBag className="h-7 w-7 text-slate-400" />
              </div>
              <p className="text-base font-bold text-slate-900">Your cart is empty</p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Explore ready-to-fly drones, genuine parts, or build a custom quad with our compatibility checker.
              </p>
              <div className="mt-5 flex gap-2.5">
                <Link
                  href="/shop"
                  onClick={closeDrawer}
                  className="rounded-xl bg-[#475a39] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#35452a]"
                >
                  Browse Products
                </Link>
                <Link
                  href="/builder"
                  onClick={closeDrawer}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Drone Builder
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-3.5 rounded-xl border border-slate-200 bg-white p-3 shadow-2xs"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-18 w-20 shrink-0 rounded-lg border border-slate-100 object-cover bg-slate-100"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="line-clamp-2 text-xs font-bold text-slate-900 hover:text-[#475a39]"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-slate-400 transition hover:text-rose-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {item.brand} • SKU {item.sku}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="px-2 py-1 text-slate-600 hover:text-slate-900"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-slate-900 tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="px-2 py-1 text-slate-600 hover:text-slate-900"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Footer */}
        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (Excl. 18% GST)</span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {formatINRDecimal(gstBreakdown.taxableValue)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Included GST (18% ITC Eligible)</span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {formatINRDecimal(gstBreakdown.gstAmount)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Express Insured Shipping</span>
                <span className="font-semibold text-emerald-700 tabular-nums">
                  {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
                <span>Total</span>
                <span className="text-[#35452a] tabular-nums">{formatINR(grandTotal)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#475a39] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#35452a]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              GST tax invoice included with every order
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
