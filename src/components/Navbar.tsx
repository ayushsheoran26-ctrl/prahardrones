"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  FileSpreadsheet,
  HelpCircle,
  LayoutGrid,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Wrench,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CATEGORY_META, formatINR } from "@/lib/format";
import type { Product, ProductCategory } from "@/lib/types";

const POPULAR_SEARCHES = [
  "SpeedyBee F7",
  "DJI O4 Pro",
  "2207 1950KV",
  "6S 1300mAh",
  "7\" Frame",
  "CubePilot",
  "ExpressLRS",
];

const SUB_NAV_CATEGORIES: { label: string; href: string; badge?: string }[] = [
  { label: "All Products", href: "/shop" },
  { label: "RTF / BNF Quads", href: "/shop?category=rtf-drones" },
  { label: "Drone Frames", href: "/shop?category=frames" },
  { label: "Brushless Motors", href: "/shop?category=motors" },
  { label: "Flight Controllers & ESCs", href: "/shop?category=electronics" },
  { label: "FPV Video & Cameras", href: "/shop?category=fpv-gear" },
  { label: "LiPo Batteries", href: "/shop?category=batteries" },
  { label: "Propellers", href: "/shop?category=propellers" },
  { label: "Radios & Receivers", href: "/shop?category=radios" },
  { label: "Drone Builder", href: "/builder", badge: "Builder" },
  { label: "B2B Bulk Quote", href: "/rfq" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openDrawer, grandTotal } = useCart();

  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
    setSearchFocused(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?search=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setResults((data.products || []).slice(0, 6));
        }
      } catch {
        // ignore abort
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchFocused(false);
    if (trimmed) {
      router.push(`/shop?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white">
      {/* Top Utility Helpline Strip */}
      <div className="border-b border-slate-200 bg-slate-100 text-[11px] text-slate-600">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <Phone className="h-3 w-3 text-[#475a39]" />
              Helpline:{" "}
              <a href="tel:+918047192240" className="font-semibold text-slate-900 hover:text-[#475a39] hover:underline">
                +91 80 4719 2240
              </a>
              <span className="text-slate-300">|</span>
              <a
                href="https://wa.me/919820451120"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#475a39] hover:underline"
              >
                WhatsApp Support
              </a>
            </span>
            <span className="hidden items-center gap-1.5 text-slate-500 md:inline-flex">
              <Truck className="h-3 w-3 text-[#475a39]" />
              Same-day dispatch from Bengaluru for orders before 2 PM
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden lg:inline-flex items-center gap-1 text-slate-500">
              <ShieldCheck className="h-3 w-3 text-[#475a39]" />
              100% Genuine OEM Parts
            </span>
            <span className="hidden sm:inline text-slate-600 font-medium">18% GST Tax Invoices</span>
            <Link
              href="/rfq"
              className="inline-flex items-center gap-1 font-semibold text-[#475a39] hover:underline"
            >
              <FileSpreadsheet className="h-3 w-3" />
              Bulk / Lab Orders
            </Link>
          </div>
        </div>
      </div>

      {/* Main Brand & Search Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        {/* Real Brand Logo */}
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <img
            src="/images/prahar-logo.jpg"
            alt="Prahar Drones Official Logo"
            className="h-11 w-11 sm:h-12 sm:w-12 object-contain rounded-md"
          />
          <div className="leading-none">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold tracking-tight text-xl sm:text-2xl text-slate-900">
                PRAHAR
              </span>
              <span className="font-extrabold tracking-tight text-xl sm:text-2xl text-[#475a39]">
                DRONES
              </span>
            </div>
            <span className="block text-[10px] font-bold text-slate-500 tracking-wider uppercase mt-0.5">
              India&apos;s FPV &amp; Drone Marketplace
            </span>
          </div>
        </Link>

        {/* Live Search Input with Quick Search Tags */}
        <div ref={searchRef} className="relative hidden flex-1 max-w-lg md:block">
          <form onSubmit={handleSearchSubmit}>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 5&quot; frames, 2207 motors, DJI O4, SpeedyBee, LiPo..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-20 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#475a39] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#475a39]/15"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#475a39] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#36452b]"
              >
                Search
              </button>
            </div>
          </form>

          {/* Autocomplete Dropdown */}
          {searchFocused && (
            <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl z-50">
              {query.trim().length >= 2 ? (
                results.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500">
                    No products matching &ldquo;{query}&rdquo;. Need a special part?{" "}
                    <Link href="/rfq" className="text-[#475a39] font-bold underline">
                      Request a quote
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {results.map((item) => (
                      <Link
                        key={item.id}
                        href={`/products/${item.slug}`}
                        onClick={() => setSearchFocused(false)}
                        className="flex items-center gap-3 p-3 transition hover:bg-slate-50"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-11 w-13 rounded-lg border border-slate-200 object-cover bg-slate-100"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-slate-900">
                            {item.name}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-medium text-[#475a39]">{item.brand}</span>
                            <span>•</span>
                            <span className="font-bold text-slate-900 tabular-nums">
                              {formatINR(item.price)}
                            </span>
                            <span className="text-[11px] text-emerald-600 font-medium">
                              (In stock: {item.stock})
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full bg-slate-50 py-2.5 text-center text-xs font-bold text-[#475a39] hover:bg-[#f2f6ee]"
                    >
                      View all results for &ldquo;{query}&rdquo; →
                    </button>
                  </div>
                )
              ) : (
                <div className="p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Popular Searches
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setQuery(term);
                          router.push(`/shop?search=${encodeURIComponent(term)}`);
                          setSearchFocused(false);
                        }}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:border-[#475a39] hover:bg-[#f2f6ee] hover:text-[#36452b]"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Header Navigation & Cart */}
        <div className="flex items-center gap-3">
          <Link
            href="/builder"
            className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-[#475a39]/30 bg-[#f2f6ee] px-3.5 py-2 text-xs font-bold text-[#35452a] hover:bg-[#e4ede0] transition"
          >
            <Wrench className="h-3.5 w-3.5 text-[#475a39]" />
            Drone Builder
          </Link>

          <Link
            href="/admin"
            className="hidden lg:inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Supplier Admin
          </Link>

          {/* Real Cart Trigger */}
          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open shopping cart"
            className="relative flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 shadow-2xs transition hover:border-[#475a39] hover:bg-[#f2f6ee]/50"
          >
            <ShoppingCart className="h-4 w-4 text-[#475a39]" />
            <div className="hidden sm:block text-left leading-none" suppressHydrationWarning>
              <span className="block text-xs font-bold text-slate-900">Cart</span>
              {itemCount > 0 && (
                <span className="block text-[10px] text-slate-500 font-normal">
                  {formatINR(grandTotal)}
                </span>
              )}
            </div>
            <span
              suppressHydrationWarning
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#ea580c] px-1.5 text-[11px] font-bold text-white tabular-nums"
            >
              {itemCount}
            </span>
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Sub-Navigation Categories Bar (Real E-Commerce Store Style) */}
      <div className="hidden border-t border-slate-200 bg-slate-50/80 px-4 py-1.5 sm:px-6 xl:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 overflow-x-auto text-xs [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex items-center gap-1">
            {SUB_NAV_CATEGORIES.map((cat) => {
              const active = pathname === cat.href;
              return (
                <Link
                  key={cat.label}
                  href={cat.href}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                    active
                      ? "bg-[#475a39] text-white"
                      : cat.badge
                      ? "bg-[#eaf1e6] text-[#35452a] hover:bg-[#dbe6d5]"
                      : "text-slate-700 hover:bg-slate-200/70 hover:text-slate-900"
                  }`}
                >
                  {cat.label}
                  {cat.badge && (
                    <span className="rounded bg-[#475a39] px-1.5 py-0.2 text-[9px] font-bold text-white uppercase">
                      New
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-xl xl:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-4 md:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search frames, motors, batteries..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900"
              />
            </div>
          </form>

          <div className="flex flex-col gap-1">
            <Link
              href="/builder"
              className="flex items-center justify-between rounded-xl bg-[#f2f6ee] p-3 text-sm font-bold text-[#35452a]"
            >
              <span className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-[#475a39]" />
                Custom Drone Builder (PCPartPicker)
              </span>
              <span className="text-xs bg-[#475a39] text-white px-2 py-0.5 rounded">Build</span>
            </Link>

            <Link
              href="/rfq"
              className="flex items-center justify-between rounded-xl p-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-amber-600" />
                B2B Bulk Quote &amp; Lab POs
              </span>
              <span className="text-slate-400">→</span>
            </Link>

            <Link
              href="/shop"
              className="flex items-center justify-between rounded-xl p-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span>All Products Catalog</span>
              <span className="text-slate-400">→</span>
            </Link>

            <Link
              href="/admin"
              className="flex items-center justify-between rounded-xl p-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span>Admin / Supplier Control Panel</span>
              <span className="text-slate-400">→</span>
            </Link>
          </div>

          <div className="mt-4 border-t border-slate-200 pt-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Browse Categories
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(CATEGORY_META) as ProductCategory[]).map((key) => (
                <Link
                  key={key}
                  href={`/shop?category=${key}`}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                >
                  {CATEGORY_META[key].label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-slate-200 pt-4 text-xs text-slate-600 space-y-1">
            <p>
              Helpline:{" "}
              <a href="tel:+918047192240" className="font-bold text-slate-900">
                +91 80 4719 2240
              </a>
            </p>
            <p>
              WhatsApp Support:{" "}
              <a
                href="https://wa.me/919820451120"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-[#475a39]"
              >
                +91 98204 51120
              </a>
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
