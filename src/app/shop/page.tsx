import React, { Suspense } from "react";
import { connection } from "next/server";
import { getDistinctBrands, getProducts } from "@/lib/db";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

async function ShopContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const sp = await searchParams;
  const products = getProducts();
  const brands = getDistinctBrands();

  const initialCategory = typeof sp.category === "string" ? sp.category : "all";
  const initialApplication =
    typeof sp.application === "string" ? sp.application : "all";
  const initialSearch = typeof sp.search === "string" ? sp.search : "";
  const initialSort = typeof sp.sort === "string" ? sp.sort : "featured";

  return (
    <ShopCatalogClient
      initialProducts={products}
      brands={brands}
      initialCategory={initialCategory}
      initialApplication={initialApplication}
      initialSearch={initialSearch}
      initialSort={initialSort}
    />
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200" />
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        </div>
      }
    >
      <ShopContent searchParams={searchParams} />
    </Suspense>
  );
}
