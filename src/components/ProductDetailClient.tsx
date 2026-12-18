"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileSpreadsheet,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Weight,
} from "lucide-react";
import type { Product } from "@/lib/types";
import {
  calculateGstBreakdown,
  CATEGORY_META,
  formatINR,
  formatINRDecimal,
} from "@/lib/format";
import { useCart } from "@/context/CartContext";

export function ProductDetailClient({ product }: { product: Product }) {
  const { addItem, openDrawer } = useCart();
  const [qty, setQty] = useState(1);

  const gst = calculateGstBreakdown(product.price * qty, product.gstRate);
  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  function handleAddToCart() {
    addItem(product, qty);
    openDrawer();
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Left Gallery / Image */}
      <div className="lg:col-span-6">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-50 border border-slate-100">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            {product.badge && (
              <span className="absolute left-3.5 top-3.5 rounded bg-slate-900/90 px-2.5 py-1 text-xs font-bold text-white uppercase tracking-wider">
                {product.badge}
              </span>
            )}
          </div>
        </div>

        {/* Real Delivery & Warranty Assurances */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-bold text-[#475a39]">
              <ShieldCheck className="h-4 w-4" />
              100% Genuine Component
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-800">
              Supplier: {product.supplierName}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Verified original batch with manufacturer serial numbers &amp; warranty.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-bold text-[#ea580c]">
              <Truck className="h-4 w-4" />
              Fast Bengaluru Dispatch
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-800">
              Dispatches within 24 hours
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Insured Express Air shipping across India. Free delivery on orders over ₹5,000.
            </p>
          </div>
        </div>
      </div>

      {/* Right Product Details & Buy Box */}
      <div className="lg:col-span-6">
        {/* Breadcrumb / Category Tag */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href={`/shop?category=${product.category}`}
            className="rounded bg-[#f2f6ee] px-2.5 py-1 font-bold text-[#35452a] hover:bg-[#e4ede0]"
          >
            {CATEGORY_META[product.category]?.label}
          </Link>
          <span className="text-slate-400">SKU: {product.sku}</span>
          <span className="text-slate-400">• HSN: {product.hsnCode}</span>
        </div>

        {/* Title */}
        <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
          {product.name}
        </h1>

        {/* Ratings & Brand */}
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
          <span className="text-slate-600">
            Brand: <strong className="text-slate-900">{product.brand}</strong>
          </span>
          <span className="flex items-center gap-1 text-slate-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <strong className="text-slate-900">{product.rating.toFixed(1)}</strong>
            <span className="text-slate-400">({product.reviewCount} customer reviews)</span>
          </span>
          {product.weightGrams > 0 && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Weight className="h-3.5 w-3.5 text-slate-400" />
              {product.weightGrams}g
            </span>
          )}
        </div>

        {/* Description */}
        <p className="mt-4 text-sm text-slate-600 leading-relaxed">
          {product.description}
        </p>

        {/* Buy Box */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-black text-slate-900 tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <>
                <span className="text-base text-slate-400 line-through tabular-nums">
                  {formatINR(product.mrp)}
                </span>
                <span className="rounded bg-[#ea580c] px-2 py-0.5 text-xs font-bold text-white">
                  Save {discountPct}%
                </span>
              </>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span>
              Base Price: <strong className="text-slate-800">{formatINRDecimal(gst.taxableValue)}</strong>
            </span>
            <span>
              + {product.gstRate}% GST:{" "}
              <strong className="text-slate-800">{formatINRDecimal(gst.gstAmount)}</strong>
            </span>
            <span className="font-semibold text-emerald-700">18% GST Input Credit Included</span>
          </div>

          {/* Quantity & CTA */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2.5 text-slate-600 hover:text-slate-900"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold text-slate-900 tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="px-3.5 py-2.5 text-slate-600 hover:text-slate-900"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#475a39] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#36452b] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShoppingCart className="h-4 w-4" />
              {product.stock > 0
                ? `Add to Cart • ${formatINR(product.price * qty)}`
                : "Currently Out of Stock"}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              {product.stock > 0 ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>
                    <strong className="text-slate-900">{product.stock} units</strong> in stock at Bengaluru warehouse
                  </span>
                </>
              ) : (
                <>
                  <Package className="h-4 w-4 text-rose-500" />
                  <span className="text-rose-600">Restocking from supplier</span>
                </>
              )}
            </span>

            <Link
              href={`/rfq?item=${encodeURIComponent(product.name)}`}
              className="inline-flex items-center gap-1.5 font-bold text-[#ea580c] hover:underline"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Need 5+ units? Request bulk quote
            </Link>
          </div>
        </div>

        {/* Specifications Table */}
        <div className="mt-7">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Technical Specifications
          </h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <dl className="divide-y divide-slate-100 text-xs">
              {Object.entries(product.specs).map(([key, val]) => (
                <div
                  key={key}
                  className="grid grid-cols-12 gap-2 px-4 py-3 hover:bg-slate-50"
                >
                  <dt className="col-span-5 font-semibold text-slate-500">{key}</dt>
                  <dd className="col-span-7 font-bold text-slate-900">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
