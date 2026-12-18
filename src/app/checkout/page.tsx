"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CreditCard,
  Lock,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  formatINR,
  formatINRDecimal,
  INDIAN_STATES,
  SELLER_STATE,
} from "@/lib/format";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, shippingFee, grandTotal, gstBreakdown, clearCart } = useCart();

  const [isB2b, setIsB2b] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    companyName: "",
    gstin: "",
    shippingAddress: "",
    city: "",
    state: "Karnataka",
    pincode: "",
    paymentMethod: "UPI / Cards (Instant)",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isIntraState = form.state === SELLER_STATE;

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          customerPhone: form.customerPhone,
          companyName: isB2b ? form.companyName : null,
          gstin: isB2b ? form.gstin : null,
          shippingAddress: form.shippingAddress,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          paymentMethod: form.paymentMethod,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order placement failed.");
        return;
      }
      clearCart();
      router.push(`/orders/${data.order.orderNumber}`);
    } catch {
      setError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
          <ShoppingBag className="h-7 w-7 text-slate-400" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-500">
          Add drones or parts from our store, or use the Custom Drone Builder before checking out.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            href="/shop"
            className="rounded-xl bg-[#475a39] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#35452a]"
          >
            Browse Products
          </Link>
          <Link
            href="/builder"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Custom Drone Builder
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        href="/shop"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#475a39]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Continue Shopping
      </Link>

      <div className="mb-8 border-b border-slate-200 pb-5">
        <span className="text-xs font-bold uppercase tracking-wider text-[#475a39]">
          Secure Checkout &amp; GST Billing
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Complete Your Order
        </h1>
      </div>

      <form
        onSubmit={handleCheckout}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left Shipping & GST Form */}
        <div className="space-y-6 lg:col-span-7">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* Contact & Shipping */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900">
              1. Contact &amp; Shipping Address
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.customerName}
                  onChange={(e) =>
                    setForm({ ...form, customerName: e.target.value })
                  }
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) =>
                    setForm({ ...form, customerEmail: e.target.value })
                  }
                  placeholder="name@domain.in"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  value={form.customerPhone}
                  onChange={(e) =>
                    setForm({ ...form, customerPhone: e.target.value })
                  }
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Street Address *
                </label>
                <input
                  required
                  type="text"
                  value={form.shippingAddress}
                  onChange={(e) =>
                    setForm({ ...form, shippingAddress: e.target.value })
                  }
                  placeholder="House/Flat No, Street, Area, Landmark"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  City *
                </label>
                <input
                  required
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Bengaluru / Pune / Mumbai"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  State *
                </label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  6-Digit PIN Code *
                </label>
                <input
                  required
                  type="text"
                  maxLength={6}
                  pattern="\d{6}"
                  value={form.pincode}
                  onChange={(e) =>
                    setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })
                  }
                  placeholder="560058"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Optional B2B GSTIN */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2f6ee] text-[#475a39]">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-sm font-bold text-slate-900">
                    Need a Business GST Invoice (18% Input Tax Credit)?
                  </span>
                  <span className="text-xs text-slate-500">
                    Add your Company Name and 15-character GSTIN
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isB2b}
                onChange={(e) => setIsB2b(e.target.checked)}
                className="h-5 w-5 accent-[#475a39]"
              />
            </label>

            {isB2b && (
              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Company Name *
                  </label>
                  <input
                    required={isB2b}
                    type="text"
                    value={form.companyName}
                    onChange={(e) =>
                      setForm({ ...form, companyName: e.target.value })
                    }
                    placeholder="Apex Aero Systems Pvt Ltd"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    15-Character GSTIN *
                  </label>
                  <input
                    required={isB2b}
                    type="text"
                    maxLength={15}
                    value={form.gstin}
                    onChange={(e) =>
                      setForm({ ...form, gstin: e.target.value.toUpperCase() })
                    }
                    placeholder="27AABCS1429B1Z5"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm uppercase text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <CreditCard className="h-4 w-4 text-[#475a39]" />
              2. Payment Method
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  id: "UPI / Cards (Instant)",
                  sub: "GPay, PhonePe, RuPay, Visa",
                },
                {
                  id: "Corporate NEFT / RTGS",
                  sub: "Best for B2B & bulk orders",
                },
                {
                  id: "Cash on Delivery",
                  sub: "Pay at your doorstep",
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: m.id })}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    form.paymentMethod === m.id
                      ? "border-[#475a39] bg-[#f2f6ee] ring-2 ring-[#475a39]/20"
                      : "border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">{m.id}</div>
                  <div className="mt-1 text-[11px] text-slate-500">{m.sub}</div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
            <h2 className="text-base font-bold text-slate-900">
              Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>

            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-2.5"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-12 w-14 rounded-lg border border-slate-200 object-cover bg-white"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-slate-900">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Qty {item.quantity} × {formatINR(item.price)} • HSN {item.hsnCode}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-900 tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* GST Breakdown */}
            <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Value</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatINRDecimal(gstBreakdown.taxableValue)}
                </span>
              </div>
              {isIntraState ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST (9% — Karnataka)</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatINRDecimal(gstBreakdown.cgst)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST (9% — Karnataka)</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatINRDecimal(gstBreakdown.sgst)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-slate-600">
                  <span>IGST (18% — {form.state})</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatINRDecimal(gstBreakdown.igst)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Express Insured Shipping</span>
                <span className="font-bold text-emerald-700">
                  {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-slate-900">
                <span>Grand Total</span>
                <span className="text-[#35452a] tabular-nums">
                  {formatINR(grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#475a39] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#35452a] disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {submitting
                ? "Placing Order..."
                : `Place Order • ${formatINR(grandTotal)}`}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Instant printable 18% GST Tax Invoice generated on checkout
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
