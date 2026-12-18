"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  Send,
  ShieldCheck,
  Truck,
} from "lucide-react";

export function RfqFormClient({ prefillItem = "" }: { prefillItem?: string }) {
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    gstin: "",
    application: "Agriculture & Spraying",
    quantity: "5 – 15 Units",
    budgetRange: "₹5L – ₹25L",
    requirements: prefillItem
      ? `Requesting wholesale B2B pricing and delivery lead time for: ${prefillItem}\n\nAdditional specs / accessories needed:`
      : "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRfq, setSubmittedRfq] = useState<{
    rfqNumber: string;
    companyName: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit quote request.");
      } else {
        setSubmittedRfq({
          rfqNumber: data.rfq.rfqNumber,
          companyName: data.rfq.companyName,
        });
      }
    } catch {
      setError("Network error while submitting RFQ. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRfq) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <span className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-emerald-600">
          Quote Request Received
        </span>
        <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
          Thank you, {submittedRfq.companyName}!
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Our sourcing team will email your custom wholesale pricing and GST Proforma Invoice within 4 business hours.
        </p>
        <div className="mt-6 inline-block rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm">
          <span className="text-slate-500">Reference Number: </span>
          <strong className="font-mono text-[#35452a]">{submittedRfq.rfqNumber}</strong>
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/shop"
            className="rounded-xl bg-[#475a39] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#35452a]"
          >
            Continue Shopping
          </Link>
          <Link
            href="/admin"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            View in Admin Panel
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left Benefits */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#475a39]">
            <Building2 className="h-4 w-4" />
            Direct Bulk Sourcing
          </div>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900">
            Wholesale Pricing for Businesses, Farms &amp; Colleges
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Ordering 5+ drones, university lab kits, or bulk components? We source directly from verified global OEM distributors with full Indian customs clearance and GST billing.
          </p>

          <ul className="mt-5 space-y-3 text-xs text-slate-600">
            <li className="flex items-start gap-2.5">
              <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-[#475a39]" />
              <span>
                <strong className="text-slate-900">100% GST Input Tax Credit</strong> — HSN-coded tax invoices &amp; formal PO support.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong className="text-slate-900">Pre-Dispatch Quality Check</strong> — Every motor, ESC, and drone bench-verified before shipping.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
              <span>
                <strong className="text-slate-900">Fast Pan-India Logistics</strong> — Reliable 5–14 day bulk delivery across India.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#475a39]/20 bg-[#f2f6ee] p-5 text-xs">
          <p className="font-bold text-[#35452a]">Looking for a part not listed in our store?</p>
          <p className="mt-1 text-[#475a39]">
            Include the brand name or model number in the form — we can source hardware from over 60 global drone manufacturers.
          </p>
        </div>
      </div>

      {/* Right RFQ Form */}
      <div className="lg:col-span-7">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8"
        >
          <h3 className="text-lg font-extrabold text-slate-900">Request a Bulk Quote</h3>
          <p className="mt-1 text-xs text-slate-500">
            Fill in your details below and we&apos;ll prepare a custom quotation for you.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Company / Organization *
              </label>
              <input
                required
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="e.g., SkyGrid AgriTech Pvt Ltd"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Contact Person *
              </label>
              <input
                required
                type="text"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                placeholder="Full Name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Address *
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="procurement@company.in"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Phone / WhatsApp *
              </label>
              <input
                required
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                GSTIN (Optional — for 18% ITC)
              </label>
              <input
                type="text"
                maxLength={15}
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                placeholder="29AAECP8472F1Z9"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm uppercase text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Primary Use Case *
              </label>
              <select
                value={form.application}
                onChange={(e) => setForm({ ...form, application: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
              >
                <option>Agriculture &amp; Spraying</option>
                <option>Mapping, LiDAR &amp; GIS Survey</option>
                <option>FPV Fleet / Training Academy</option>
                <option>Industrial Inspection</option>
                <option>College / R&amp;D Drone Lab</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Estimated Quantity *
              </label>
              <input
                required
                type="text"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="e.g., 10 Drones / 50 Motors"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Estimated Budget *
              </label>
              <select
                value={form.budgetRange}
                onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
              >
                <option>₹1L – ₹5L</option>
                <option>₹5L – ₹25L</option>
                <option>₹25L – ₹50L</option>
                <option>₹50L+</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Hardware Requirements &amp; Delivery Details *
            </label>
            <textarea
              required
              rows={4}
              value={form.requirements}
              onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              placeholder="List the drones, spare parts, batteries, or custom specifications you need..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#475a39] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#35452a] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Submitting Request..." : "Submit Bulk Quote Request"}
          </button>
        </form>
      </div>
    </div>
  );
}
