import React, { Suspense } from "react";
import { connection } from "next/server";
import { getAdminStats, getOrders, getProducts, getRfqs } from "@/lib/db";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

async function AdminLoader() {
  await connection();
  const stats = getAdminStats();
  const products = getProducts({ sort: "newest" });
  const orders = getOrders();
  const rfqs = getRfqs();

  return (
    <AdminDashboardClient
      initialStats={stats}
      initialProducts={products}
      initialOrders={orders}
      initialRfqs={rfqs}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="h-10 w-72 animate-pulse rounded-xl bg-slate-200" />
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-slate-100"
              />
            ))}
          </div>
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
