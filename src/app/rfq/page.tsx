import React, { Suspense } from "react";
import { RfqFormClient } from "@/components/RfqFormClient";

async function RfqContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const item = typeof sp.item === "string" ? sp.item : "";
  return <RfqFormClient prefillItem={item} />;
}

export default function RfqPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-slate-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#475a39]">
          B2B &amp; Wholesale Desk
        </span>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Bulk Quote (RFQ) &amp; GST Procurement
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
          Direct sourcing for agricultural drone operators, survey companies, universities, and enterprise teams.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
        }
      >
        <RfqContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
