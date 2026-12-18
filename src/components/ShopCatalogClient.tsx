"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { DroneApplication, Product, ProductCategory } from "@/lib/types";
import { APPLICATION_META, CATEGORY_META } from "@/lib/format";
import { ProductCard } from "./ProductCard";

interface ShopCatalogClientProps {
  initialProducts: Product[];
  brands: string[];
  initialCategory?: string;
  initialApplication?: string;
  initialSearch?: string;
  initialSort?: string;
}

export function ShopCatalogClient({
  initialProducts,
  brands,
  initialCategory = "all",
  initialApplication = "all",
  initialSearch = "",
  initialSort = "featured",
}: ShopCatalogClientProps) {
  const router = useRouter();
  const [category, setCategory] = useState<string>(initialCategory);
  const [application, setApplication] = useState<string>(initialApplication);
  const [brand, setBrand] = useState<string>("all");
  const [search, setSearch] = useState<string>(initialSearch);
  const [sort, setSort] = useState<string>(initialSort);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(400000);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (application !== "all" && p.application !== application) return false;
      if (brand !== "all" && p.brand !== brand) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (p.price > maxPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.sku} ${p.shortDesc} ${p.supplierName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case "newest":
        sorted.sort((a, b) => b.id - a.id);
        break;
      default:
        sorted.sort(
          (a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating
        );
    }
    return sorted;
  }, [initialProducts, category, application, brand, search, inStockOnly, maxPrice, sort]);

  function resetAll() {
    setCategory("all");
    setApplication("all");
    setBrand("all");
    setSearch("");
    setSort("featured");
    setInStockOnly(false);
    setMaxPrice(400000);
    router.replace("/shop", { scroll: false });
  }

  const activeFilterCount = [
    category !== "all",
    application !== "all",
    brand !== "all",
    search.trim().length > 0,
    inStockOnly,
    maxPrice < 400000,
  ].filter(Boolean).length;

  const filterSidebar = (
    <div className="space-y-6">
      {/* Search inside catalog */}
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
          Search Products
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, brand, SKU..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#475a39] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div>
        <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
          Category
        </label>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
              category === "all"
                ? "bg-[#f2f6ee] text-[#35452a]"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>All Categories</span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {initialProducts.length}
            </span>
          </button>
          {(Object.keys(CATEGORY_META) as ProductCategory[]).map((key) => {
            const count = initialProducts.filter((p) => p.category === key).length;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                  category === key
                    ? "bg-[#f2f6ee] text-[#35452a]"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>{CATEGORY_META[key].label}</span>
                <span className="text-[11px] text-slate-400 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Application Filter */}
      <div>
        <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
          Use Case
        </label>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setApplication("all")}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
              application === "all"
                ? "border-[#475a39] bg-[#f2f6ee] text-[#35452a]"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            All
          </button>
          {(Object.keys(APPLICATION_META) as DroneApplication[]).map((appKey) => (
            <button
              key={appKey}
              type="button"
              onClick={() => setApplication(appKey)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                application === appKey
                  ? "border-[#475a39] bg-[#f2f6ee] text-[#35452a]"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {APPLICATION_META[appKey].label.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Brand Dropdown */}
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
          Brand
        </label>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-[#475a39] focus:bg-white focus:outline-none"
        >
          <option value="all">All Brands ({brands.length})</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Max Price Slider */}
      <div>
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider text-slate-500">
            Max Price
          </span>
          <span className="font-bold text-[#475a39] tabular-nums">
            ₹{maxPrice.toLocaleString("en-IN")}
          </span>
        </div>
        <input
          type="range"
          min={1000}
          max={400000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#475a39]"
        />
      </div>

      {/* In Stock Only */}
      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
        <span className="text-xs font-semibold text-slate-700">In Stock Only</span>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="h-4 w-4 accent-[#475a39]"
        />
      </label>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAll}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#475a39]">
            Prahar Drones Catalog
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            {category !== "all"
              ? CATEGORY_META[category as ProductCategory]?.label || "All Products"
              : application !== "all"
              ? APPLICATION_META[application as DroneApplication]?.label || "Products"
              : "All Drones & Spare Parts"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing <strong className="text-slate-900">{filtered.length}</strong> genuine products with live stock &amp; 18% GST billing.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs lg:hidden"
          >
            <Filter className="h-4 w-4 text-[#475a39]" />
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
          </button>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs focus:border-[#475a39] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            {filterSidebar}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-center">
              <p className="text-lg font-bold text-slate-900">No matching products found</p>
              <p className="mt-1 max-w-md text-xs text-slate-500">
                Try clearing some filters, adjusting your budget, or submit a B2B Bulk Quote if you need us to source a specific part.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-5 rounded-xl bg-[#475a39] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#35452a]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full w-80 max-w-full overflow-y-auto border-r border-slate-200 bg-white p-5 shadow-xl">
            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="font-bold text-slate-900">Filter Products</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}
    </div>
  );
}
