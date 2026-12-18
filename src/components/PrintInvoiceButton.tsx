"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintInvoiceButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 rounded-xl bg-[#475a39] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#35452a]"
    >
      <Printer className="h-4 w-4" />
      Print / Save GST Tax Invoice (PDF)
    </button>
  );
}
