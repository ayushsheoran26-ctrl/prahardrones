import React from "react";
import Link from "next/link";
import { CATEGORY_META, SELLER_GSTIN } from "@/lib/format";
import type { ProductCategory } from "@/lib/types";
import { FileText, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Provenance */}
          <div>
            <Link href="/" className="flex items-center gap-3">
              <img
                src="/images/prahar-logo.jpg"
                alt="Prahar Drones"
                className="h-11 w-11 object-contain rounded-md"
              />
              <div className="leading-none">
                <span className="font-extrabold tracking-tight text-xl text-slate-900">
                  PRAHAR <span className="text-[#475a39]">DRONES</span>
                </span>
                <span className="block text-[10px] font-bold text-slate-500 tracking-wider uppercase mt-0.5">
                  FPV &amp; UAV Supplies India
                </span>
              </div>
            </Link>

            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              India&apos;s direct marketplace for genuine FPV racing quads, 3rd-party drone components, agricultural spraying hexacopters, and mapping UAV systems with 18% GST invoicing.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800">
              <ShieldCheck className="h-4 w-4 text-[#475a39]" />
              GSTIN: {SELLER_GSTIN}
            </div>
          </div>

          {/* Shop Hardware */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Hardware Categories
            </h3>
            <ul className="mt-4 space-y-2 text-xs">
              {(Object.keys(CATEGORY_META) as ProductCategory[]).slice(0, 7).map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/shop?category=${cat}`}
                    className="transition hover:text-[#475a39] hover:underline"
                  >
                    {CATEGORY_META[cat].label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Builder & B2B */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Tools &amp; Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link href="/builder" className="font-bold text-[#ea580c] hover:underline">
                  Custom Drone Builder (Compatibility Checker)
                </Link>
              </li>
              <li>
                <Link href="/rfq" className="font-medium text-slate-700 hover:text-[#475a39] hover:underline">
                  B2B Bulk Quote (For Drone Labs &amp; Farms)
                </Link>
              </li>
              <li>
                <Link href="/shop?application=agriculture" className="hover:text-[#475a39] hover:underline">
                  Agricultural Spraying Hexacopters
                </Link>
              </li>
              <li>
                <Link href="/shop?application=mapping-survey" className="hover:text-[#475a39] hover:underline">
                  Survey &amp; LiDAR VTOL Systems
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#475a39] hover:underline">
                  Supplier &amp; Inventory Admin Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Helpline & Warehouse Hub */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Warehouse &amp; Contact
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#475a39]" />
                <span>
                  Prahar Drones Hub, Peenya Industrial Area Phase 2, Bengaluru, Karnataka 560058
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#475a39]" />
                <span>+91 80 4719 2240 (Mon–Sat, 9:30 AM – 7 PM)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#475a39]" />
                <span>orders@prahardrones.in</span>
              </li>
              <li className="flex items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-[#ea580c]" />
                <span>18% GST Input Tax Credit (ITC) on all orders</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 Prahar Drones Marketplace. All rights reserved.</p>
          <p className="text-[11px] text-slate-500">
            Authorized Brands: DJI • SpeedyBee • T-Motor • RadioMaster • CubePilot • Hobbywing • CNHL • Tattu
          </p>
        </div>
      </div>
    </footer>
  );
}
