import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, CheckCircle2, PackageCheck } from "lucide-react";
import { getOrderByNumber } from "@/lib/db";
import {
  formatINR,
  formatINRDecimal,
  SELLER_GSTIN,
  SELLER_STATE,
} from "@/lib/format";
import { PrintInvoiceButton } from "@/components/PrintInvoiceButton";

async function OrderInvoiceContent({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  await connection();
  const { orderNumber } = await params;
  const order = getOrderByNumber(orderNumber);
  if (!order) {
    notFound();
  }

  const isIntraState = order.state === SELLER_STATE;

  return (
    <div className="mx-auto max-w-4xl px-4 pt-6 pb-14 sm:px-6">
      {/* Top Action Bar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#475a39]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Store
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            View in Admin Orders
          </Link>
          <PrintInvoiceButton />
        </div>
      </div>

      {/* Confirmation Banner */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900">
              Order Confirmed — {order.orderNumber}
            </h1>
            <p className="text-xs text-emerald-800">
              Your items are reserved and queued for dispatch from Bengaluru.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-3 py-1 text-xs font-bold uppercase text-emerald-700">
          <PackageCheck className="h-3.5 w-3.5" />
          {order.status}
        </span>
      </div>

      {/* Printable GST Tax Invoice */}
      <div className="print-invoice rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        {/* Invoice Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 sm:flex-row">
          <div className="flex items-center gap-3.5">
            <Image
              src="/images/prahar-logo.jpg"
              alt="Prahar Drones"
              width={54}
              height={54}
              className="h-14 w-14 rounded-xl border border-slate-200 bg-white object-contain p-1"
            />
            <div>
              <div className="font-mono text-xl font-black uppercase tracking-tight text-slate-900">
                Prahar <span className="text-[#475a39]">Drones</span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Prahar Drones Commerce Pvt. Ltd.
                <br />
                Peenya Industrial Area Phase 2, Bengaluru, Karnataka 560058
                <br />
                <strong className="font-mono text-slate-900">
                  GSTIN: {SELLER_GSTIN}
                </strong>
              </p>
            </div>
          </div>

          <div className="sm:text-right">
            <div className="text-xs font-bold uppercase tracking-wider text-[#475a39]">
              TAX INVOICE (GST COMPLIANT)
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-slate-900">
              {order.orderNumber}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Date:{" "}
              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
              <br />
              Payment: {order.paymentMethod}
            </div>
          </div>
        </div>

        {/* Bill To / Tax Details */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-b border-slate-200 pb-6 sm:grid-cols-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Billed &amp; Shipped To
            </div>
            <div className="mt-1.5 text-sm font-bold text-slate-900">
              {order.companyName ? order.companyName : order.customerName}
            </div>
            {order.companyName && (
              <div className="text-xs text-slate-700">Attn: {order.customerName}</div>
            )}
            <p className="mt-1 text-xs text-slate-600">
              {order.shippingAddress}
              <br />
              {order.city}, {order.state} – {order.pincode}
              <br />
              {order.customerPhone} • {order.customerEmail}
            </p>
          </div>

          <div className="sm:text-right">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Tax &amp; Place of Supply
            </div>
            <div className="mt-1.5 text-xs text-slate-700">
              Place of Supply: <strong>{order.state}</strong>
            </div>
            <div className="mt-1 font-mono text-xs text-slate-700">
              Buyer GSTIN:{" "}
              <strong className="text-slate-900">
                {order.gstin || "Unregistered / B2C"}
              </strong>
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Tax Type: {isIntraState ? "CGST 9% + SGST 9%" : "IGST 18%"}
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 pr-3">Item &amp; SKU</th>
                <th className="py-3 px-2">HSN</th>
                <th className="py-3 px-2 text-right">Qty</th>
                <th className="py-3 px-2 text-right">Rate (Incl. GST)</th>
                <th className="py-3 pl-2 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3.5 pr-3">
                    <div className="font-bold text-slate-900">{item.productName}</div>
                    <div className="text-[11px] text-slate-500">
                      SKU: {item.sku} • GST {item.gstRate}%
                    </div>
                  </td>
                  <td className="py-3.5 px-2 font-mono text-slate-600">
                    {item.hsnCode}
                  </td>
                  <td className="py-3.5 px-2 text-right font-semibold text-slate-800 tabular-nums">
                    {item.quantity}
                  </td>
                  <td className="py-3.5 px-2 text-right text-slate-600 tabular-nums">
                    {formatINR(item.unitPrice)}
                  </td>
                  <td className="py-3.5 pl-2 text-right font-bold text-slate-900 tabular-nums">
                    {formatINR(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="mt-6 flex justify-end border-t border-slate-200 pt-6">
          <div className="w-full max-w-xs space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Taxable Value</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatINRDecimal(order.subtotal)}
              </span>
            </div>
            {isIntraState ? (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>CGST @ 9%</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatINRDecimal(order.gstAmount / 2)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SGST @ 9%</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatINRDecimal(order.gstAmount / 2)}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-slate-600">
                <span>IGST @ 18%</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatINRDecimal(order.gstAmount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Shipping &amp; Handling</span>
              <span className="font-bold text-emerald-700">
                {order.shippingAmount === 0 ? "FREE" : formatINR(order.shippingAmount)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <span>Total Paid</span>
              <span className="text-[#35452a] tabular-nums">
                {formatINR(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-8 border-t border-slate-100 pt-4 text-[11px] text-slate-400">
          This is a computer-generated GST Tax Invoice issued by Prahar Drones Marketplace. All OEM serial numbers are recorded for warranty fulfillment.
        </p>
      </div>
    </div>
  );
}

export default function OrderPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12">
          <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
        </div>
      }
    >
      <OrderInvoiceContent params={params} />
    </Suspense>
  );
}
