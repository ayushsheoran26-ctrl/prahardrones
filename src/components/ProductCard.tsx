"use client";

import React from "react";
import Link from "next/link";
import { Check, ShoppingCart, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { CATEGORY_META, formatINR } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = React.useState(false);

  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const topSpecs = Object.entries(product.specs).slice(0, 2);

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition duration-150 hover:border-slate-300 hover:shadow-sm">
      {/* Product Image */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-50"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />

        {/* Single Restrained Discount or Tag Badge */}
        {discountPct >= 8 ? (
          <span className="absolute left-2.5 top-2.5 rounded bg-[#ea580c] px-2 py-0.5 text-[10px] font-bold text-white">
            -{discountPct}%
          </span>
        ) : product.badge ? (
          <span className="absolute left-2.5 top-2.5 rounded bg-slate-900/85 px-2 py-0.5 text-[10px] font-semibold text-white">
            {product.badge}
          </span>
        ) : null}
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-3.5">
        {/* Brand & Rating */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold text-[#475a39] uppercase tracking-wide">
            {product.brand}
          </span>
          <span className="flex items-center gap-1 text-slate-500">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-800">{product.rating.toFixed(1)}</span>
            <span>({product.reviewCount})</span>
          </span>
        </div>

        {/* Title */}
        <Link
          href={`/products/${product.slug}`}
          className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-slate-900 leading-snug hover:text-[#475a39]"
        >
          {product.name}
        </Link>

        {/* Quick Specs */}
        {topSpecs.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {topSpecs.map(([k, v]) => (
              <span
                key={k}
                className="max-w-full truncate rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600"
              >
                {v}
              </span>
            ))}
          </div>
        )}

        {/* Pricing & Add To Cart Button */}
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between text-[11px] mb-2">
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                product.stock > 5
                  ? "text-emerald-700"
                  : product.stock > 0
                  ? "text-amber-600"
                  : "text-rose-600"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  product.stock > 5
                    ? "bg-emerald-600"
                    : product.stock > 0
                    ? "bg-amber-500"
                    : "bg-rose-500"
                }`}
              />
              {product.stock > 5
                ? "In Stock"
                : product.stock > 0
                ? `Only ${product.stock} left`
                : "Out of Stock"}
            </span>
            <span className="text-slate-400">SKU: {product.sku}</span>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-bold text-slate-900 tabular-nums">
                  {formatINR(product.price)}
                </span>
                {product.mrp > product.price && (
                  <span className="text-xs text-slate-400 line-through tabular-nums">
                    {formatINR(product.mrp)}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAdd}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                product.stock <= 0
                  ? "cursor-not-allowed bg-slate-100 text-slate-400"
                  : justAdded
                  ? "bg-emerald-600 text-white"
                  : "bg-[#475a39] text-white hover:bg-[#35452a]"
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Added
                </>
              ) : (
                <>
                  <ShoppingCart className="h-3.5 w-3.5" /> Add
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
