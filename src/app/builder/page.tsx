import React, { Suspense } from "react";
import { connection } from "next/server";
import { getProducts } from "@/lib/db";
import { DroneBuilderClient } from "@/components/DroneBuilderClient";

async function BuilderLoader() {
  await connection();
  const products = getProducts();
  return <DroneBuilderClient products={products} />;
}

export default function BuilderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="h-12 w-80 animate-pulse rounded-xl bg-slate-200" />
          <div className="mt-8 h-96 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      <BuilderLoader />
    </Suspense>
  );
}
