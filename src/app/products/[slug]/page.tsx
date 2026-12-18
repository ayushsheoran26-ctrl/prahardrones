import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { getProductBySlug, getProducts } from "@/lib/db";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductCard } from "@/components/ProductCard";

async function ProductDetailView({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const related = getProducts({ category: product.category })
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        href="/shop"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#475a39]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to All Products
      </Link>

      <ProductDetailClient product={product} />

      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-12">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#475a39]">
                You May Also Need
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                Similar Products
              </h2>
            </div>
            <Link
              href={`/shop?category=${product.category}`}
              className="text-xs font-semibold text-[#475a39] hover:text-[#35452a]"
            >
              View All →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-3xl bg-slate-200 lg:col-span-6" />
            <div className="h-96 animate-pulse rounded-3xl bg-slate-200 lg:col-span-6" />
          </div>
        </div>
      }
    >
      <ProductDetailView params={params} />
    </Suspense>
  );
}
