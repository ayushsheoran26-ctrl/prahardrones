import React, { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  Phone,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
} from "lucide-react";
import { getCategoryCounts, getProducts } from "@/lib/db";
import { CATEGORY_META } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";
import type { ProductCategory } from "@/lib/types";

const AUTHORIZED_BRANDS = [
  "DJI",
  "SpeedyBee",
  "T-Motor",
  "RadioMaster",
  "Hobbywing",
  "CubePilot",
  "CaddxFPV",
  "iFlight",
  "Tattu",
  "CNHL",
  "EFT",
  "HQProp",
];

const TRUST_POINTS = [
  {
    icon: Truck,
    title: "Same-Day Dispatch",
    desc: "Orders before 2 PM ship today via Bluedart Air",
  },
  {
    icon: ShieldCheck,
    title: "100% Genuine OEM",
    desc: "Direct distributor stock with manufacturer warranty",
  },
  {
    icon: FileSpreadsheet,
    title: "18% GST Tax Invoices",
    desc: "Instant Input Tax Credit (ITC) for businesses & labs",
  },
  {
    icon: Phone,
    title: "Bengaluru Tech Desk",
    desc: "WhatsApp & phone help for wiring, KV & compatibility",
  },
];

const CUSTOMER_REVIEWS = [
  {
    name: "Vikram Shenoy",
    role: "FPV Pilot, Bengaluru",
    text: "Ordered a SpeedyBee F7 stack and T-Motor 2207s on Wednesday afternoon, delivered by Thursday evening in HSR Layout. Original sealed boxes and proper GST invoice.",
  },
  {
    name: "Dr. K. Raghavan",
    role: "Robotics Lab, Chennai",
    text: "Procured 8 CubePilot autopilots and RTK GNSS kits for our university UAV lab via the B2B RFQ desk. Smooth PO processing and prompt delivery.",
  },
  {
    name: "Manpreet Singh",
    role: "Agri-Drone Operator, Punjab",
    text: "Bought 6x Hobbywing X6 Plus motor-ESC combos for our 16L spraying hexacopters. Serial numbers checked out and technical support was solid.",
  },
];

const FAQS = [
  {
    q: "How fast do orders dispatch from Bengaluru?",
    a: "In-stock orders placed before 2:00 PM IST (Mon–Sat) dispatch the same day from our Peenya, Bengaluru warehouse via insured Bluedart or Delhivery Express Air. Metro deliveries take 2–3 business days.",
  },
  {
    q: "How do I claim 18% GST Input Tax Credit (ITC)?",
    a: "Tick 'Need a Business GST Invoice' at checkout and enter your company name and 15-character GSTIN. A compliant tax invoice with HSN codes and CGST/SGST or IGST breakdown is generated immediately.",
  },
  {
    q: "Are all third-party parts original and under warranty?",
    a: "Yes. We source directly from authorized Indian and global distributors for DJI, SpeedyBee, T-Motor, RadioMaster, Hobbywing, and CubePilot. All items carry standard OEM warranty against manufacturing defects.",
  },
  {
    q: "Can I check part compatibility before ordering a custom build?",
    a: "Yes — open the Custom Drone Builder to pick your frame, motors, ESC stack, props, and LiPo battery. It checks prop-to-frame clearance, ESC amperage headroom, and battery voltage match automatically.",
  },
];

async function CategorySidebar() {
  await connection();
  const counts = getCategoryCounts();
  const categories = Object.keys(CATEGORY_META) as ProductCategory[];

  return (
    <div className="flex h-full flex-col rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Shop by Department
        </h2>
      </div>
      <nav className="flex flex-1 flex-col divide-y divide-slate-100">
        {categories.map((key) => {
          const meta = CATEGORY_META[key];
          const count = counts[key] ?? 0;
          return (
            <Link
              key={key}
              href={`/shop?category=${key}`}
              className="group flex items-center justify-between px-4 py-2.5 text-xs font-medium text-slate-700 transition hover:bg-[#f2f6ee] hover:text-[#35452a]"
            >
              <span className="truncate">{meta.label}</span>
              <span className="flex items-center gap-1 text-[11px] text-slate-400 group-hover:text-[#475a39]">
                <span>({count})</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 bg-slate-50/70 p-3">
        <Link
          href="/shop"
          className="flex items-center justify-center gap-1.5 rounded-md bg-[#475a39] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#35452a]"
        >
          View All 28 Products
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

async function CategoryTiles() {
  await connection();
  const counts = getCategoryCounts();
  const categories = Object.keys(CATEGORY_META) as ProductCategory[];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {categories.map((key) => {
        const meta = CATEGORY_META[key];
        const count = counts[key] ?? 0;
        return (
          <Link
            key={key}
            href={`/shop?category=${key}`}
            className="group flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 transition hover:border-[#475a39] hover:shadow-xs"
          >
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md border border-slate-100 bg-slate-50">
              <img
                src={meta.image}
                alt={meta.label}
                className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
              />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-xs font-bold text-slate-900 group-hover:text-[#475a39]">
                {meta.label}
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {count} {count === 1 ? "item" : "items"}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

async function FeaturedProductsGrid() {
  await connection();
  const featured = getProducts({ featured: true }).slice(0, 8);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {featured.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

async function CommercialProductsRow() {
  await connection();
  const all = getProducts({});
  const commercial = all
    .filter(
      (p) =>
        p.application === "agriculture" ||
        p.application === "mapping-survey" ||
        p.category === "electronics"
    )
    .slice(0, 4);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {commercial.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function GridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-72 animate-pulse rounded-lg border border-slate-200 bg-slate-100"
        />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="bg-[#f6f7f8]">
      {/* ==================== RETAIL STOREFRONT MERCHANDISING HERO ==================== */}
      <section className="mx-auto max-w-7xl px-4 pt-5 pb-6 sm:px-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Category Menu (Desktop) */}
          <aside className="hidden lg:col-span-3 lg:block">
            <Suspense
              fallback={
                <div className="h-[420px] animate-pulse rounded-lg border border-slate-200 bg-white" />
              }
            >
              <CategorySidebar />
            </Suspense>
          </aside>

          {/* Right Main Retail Banner + 2 Promo Tiles */}
          <div className="flex flex-col gap-4 lg:col-span-9">
            {/* Main Store Banner */}
            <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-slate-200 bg-white md:grid-cols-12">
              <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-7">
                <span className="text-xs font-bold uppercase tracking-wider text-[#475a39]">
                  Ready Stock • Bengaluru Warehouse
                </span>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px] lg:leading-[1.18]">
                  FPV Drones, Motors, Stacks &amp; Commercial UAV Parts
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Authorized stock from DJI, SpeedyBee, T-Motor, RadioMaster, Hobbywing, and CubePilot. Same-day dispatch before 2 PM with 18% GST tax invoices.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 rounded-md bg-[#475a39] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#35452a]"
                  >
                    Shop All Hardware
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/products/prahar-apex-5-o4-digital-bnf"
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Apex-5 Pro O4 BNF — ₹54,999
                  </Link>
                </div>
              </div>

              <div className="relative min-h-[220px] border-t border-slate-100 bg-slate-50 md:col-span-5 md:border-t-0 md:border-l">
                <img
                  src="/images/hero-fpv-drone.jpg"
                  alt="Apex-5 Pro O4 Digital HD 6S BNF Freestyle Quad"
                  className="h-full w-full object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-md border border-slate-200/80 bg-white/95 px-3 py-2 text-xs shadow-xs">
                  <div>
                    <div className="font-bold text-slate-900">Apex-5 Pro O4 6S BNF</div>
                    <div className="text-[11px] text-slate-500">9 units ready in Bengaluru</div>
                  </div>
                  <span className="rounded bg-[#ea580c] px-2 py-0.5 text-[11px] font-bold text-white">
                    11% OFF
                  </span>
                </div>
              </div>
            </div>

            {/* 2 Utility Merchandising Tiles */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Link
                href="/builder"
                className="group flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 transition hover:border-[#475a39]"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#f2f6ee] text-[#475a39]">
                    <Wrench className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 group-hover:text-[#475a39]">
                      Custom Drone Builder &amp; Checker
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Verify prop clearance, ESC amps &amp; 4S/6S voltage before buying
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#475a39]" />
              </Link>

              <Link
                href="/rfq"
                className="group flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 transition hover:border-[#475a39]"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-orange-50 text-[#ea580c]">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 group-hover:text-[#475a39]">
                      B2B, Agri &amp; College Lab Bulk Quotes
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Tiered wholesale pricing, formal POs &amp; 18% GST ITC invoices
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#475a39]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== STORE TRUST BAR ==================== */}
      <section className="border-y border-slate-200 bg-white py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_POINTS.map((pt) => {
              const Icon = pt.icon;
              return (
                <div key={pt.title} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#f2f6ee] text-[#475a39]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">{pt.title}</h3>
                    <p className="text-[11px] text-slate-500">{pt.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== SHOP BY CATEGORY ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Shop by Category
          </h2>
          <Link
            href="/shop"
            className="text-xs font-semibold text-[#475a39] hover:underline"
          >
            View All Categories →
          </Link>
        </div>

        <Suspense fallback={<GridSkeleton count={8} />}>
          <CategoryTiles />
        </Suspense>
      </section>

      {/* ==================== FEATURED HARDWARE ==================== */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Best Sellers &amp; Ready Stock
          </h2>
          <Link
            href="/shop?sort=rating"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#475a39] hover:underline"
          >
            Browse All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <Suspense fallback={<GridSkeleton count={8} />}>
          <FeaturedProductsGrid />
        </Suspense>
      </section>

      {/* ==================== COMMERCIAL, AGRI & ELECTRONICS ==================== */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Commercial UAVs, Autopilots &amp; Flight Stacks
          </h2>
          <Link
            href="/shop?category=electronics"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#475a39] hover:underline"
          >
            View Stacks &amp; Industrial <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <Suspense fallback={<GridSkeleton count={4} />}>
          <CommercialProductsRow />
        </Suspense>
      </section>

      {/* ==================== AUTHORIZED BRANDS ==================== */}
      <section className="border-y border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Authorized Brands
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {AUTHORIZED_BRANDS.map((brand) => (
              <Link
                key={brand}
                href={`/shop?search=${encodeURIComponent(brand)}`}
                className="text-xs font-bold text-slate-600 transition hover:text-[#475a39]"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CORPORATE & LAB PROCUREMENT ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-6 rounded-lg border border-[#475a39]/25 bg-[#f2f6ee] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-2xl">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Bulk Orders for Agri-Drone Operators, Survey Teams &amp; College Labs
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Ordering 5+ frames, CubePilot autopilots, Hobbywing X6/X9 propulsion kits, or university lab bundles? Get tiered wholesale quotes, formal Purchase Order (PO) billing, and HSN-coded 18% GST tax invoices.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/rfq"
              className="inline-flex items-center gap-2 rounded-md bg-[#475a39] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#35452a]"
            >
              Request Bulk Quote
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/builder"
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Open Drone Builder
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== PILOT REVIEWS & QUICK FAQS ==================== */}
      <section className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Customer Reviews */}
            <div className="lg:col-span-6">
              <h2 className="text-lg font-bold text-slate-900">
                Customer Feedback
              </h2>
              <div className="mt-4 space-y-3">
                {CUSTOMER_REVIEWS.map((rev) => (
                  <div
                    key={rev.name}
                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-slate-900">
                          {rev.name}
                        </span>
                        <span className="ml-2 text-[11px] text-slate-500">
                          {rev.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3 w-3 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      &ldquo;{rev.text}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact FAQ Accordion */}
            <div className="lg:col-span-6">
              <h2 className="text-lg font-bold text-slate-900">
                Shipping, GST &amp; Warranty FAQs
              </h2>
              <div className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                {FAQS.map((faq, idx) => (
                  <details
                    key={faq.q}
                    open={idx === 0}
                    className="group p-4"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-bold text-slate-900">
                      <span>{faq.q}</span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {faq.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
