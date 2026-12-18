"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  Boxes,
  DollarSign,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import type {
  AdminStats,
  DroneApplication,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  RfqRequest,
  RfqStatus,
} from "@/lib/types";
import {
  APPLICATION_META,
  calculateMarginPercent,
  CATEGORY_META,
  formatINR,
} from "@/lib/format";

interface AdminDashboardClientProps {
  initialStats: AdminStats;
  initialProducts: Product[];
  initialOrders: Order[];
  initialRfqs: RfqRequest[];
}

const IMAGE_PRESETS = [
  { label: "5\" Carbon FPV Drone", value: "/images/hero-fpv-drone.jpg" },
  { label: "Agriculture Hexacopter", value: "/images/agri-drone.jpg" },
  { label: "VTOL Mapping UAV", value: "/images/vtol-survey-drone.jpg" },
  { label: "Carbon Frame Kit", value: "/images/drone-frame-kit.jpg" },
  { label: "FC / ESC PCB Stack", value: "/images/flight-controller-stack.jpg" },
  { label: "Brushless Motors Set", value: "/images/brushless-motors.jpg" },
  { label: "FPV Goggles & Radio", value: "/images/fpv-goggles-radio.svg" },
  { label: "LiPo Battery & Props", value: "/images/lipo-battery-props.svg" },
];

const EMPTY_FORM = {
  name: "",
  sku: "",
  hsnCode: "8806",
  brand: "",
  supplierName: "",
  supplierCost: 3500,
  price: 4999,
  mrp: 5999,
  gstRate: 18,
  category: "frames" as ProductCategory,
  application: "fpv-freestyle" as DroneApplication,
  stock: 15,
  weightGrams: 150,
  badge: "",
  featured: false,
  imageUrl: "/images/drone-frame-kit.jpg",
  shortDesc: "",
  description: "",
};

export function AdminDashboardClient({
  initialStats,
  initialProducts,
  initialOrders,
  initialRfqs,
}: AdminDashboardClientProps) {
  const [tab, setTab] = useState<"inventory" | "orders" | "rfqs">("inventory");
  const [stats, setStats] = useState<AdminStats>(initialStats);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [rfqs, setRfqs] = useState<RfqRequest[]>(initialRfqs);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function refreshStats() {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
      }
    } catch {
      // ignore
    }
  }

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name} ${p.sku} ${p.brand} ${p.supplierName} ${p.category}`
        .toLowerCase()
        .includes(q)
    );
  }, [products, search]);

  function openNewModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(p: Product) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      sku: p.sku,
      hsnCode: p.hsnCode,
      brand: p.brand,
      supplierName: p.supplierName,
      supplierCost: p.supplierCost,
      price: p.price,
      mrp: p.mrp,
      gstRate: p.gstRate,
      category: p.category,
      application: p.application,
      stock: p.stock,
      weightGrams: p.weightGrams,
      badge: p.badge || "",
      featured: p.featured,
      imageUrl: p.imageUrl,
      shortDesc: p.shortDesc,
      description: p.description,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      const payload = {
        ...form,
        badge: form.badge.trim() || null,
      };
      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not save product.");
        return;
      }

      if (editingId) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingId ? data.product : p))
        );
      } else {
        setProducts((prev) => [data.product, ...prev]);
      }
      setModalOpen(false);
      await refreshStats();
    } catch {
      setFormError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStock(product: Product, delta: number) {
    const nextStock = Math.max(0, product.stock + delta);
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, stock: nextStock } : p))
    );
    await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: nextStock }),
    });
    await refreshStats();
  }

  async function handleDeleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.name}" from the marketplace catalog?`)) {
      return;
    }
    const res = await fetch(`/api/products/${product.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      await refreshStats();
    }
  }

  async function handleOrderStatus(orderId: number, status: OrderStatus) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      await refreshStats();
    }
  }

  async function handleRfqStatus(rfqId: number, status: RfqStatus) {
    const res = await fetch(`/api/rfq/${rfqId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setRfqs((prev) => prev.map((r) => (r.id === rfqId ? data.rfq : r)));
      await refreshStats();
    }
  }

  const formMargin = calculateMarginPercent(
    Number(form.price) || 0,
    Number(form.supplierCost) || 0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <Image
            src="/images/prahar-logo.jpg"
            alt="Prahar Drones"
            width={52}
            height={52}
            className="h-13 w-13 rounded-xl border border-slate-200 bg-white object-contain p-1 shadow-2xs"
          />
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#475a39]">
              Store Operations &amp; 3rd-Party Sourcing
            </span>
            <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Admin &amp; Supplier Dashboard
            </h1>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Manage 3rd-party sourced inventory, track buy cost vs profit margins, fulfill GST orders, and handle B2B RFQs.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#475a39] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#35452a]"
        >
          <Plus className="h-4 w-4" />
          Add 3rd-Party Product
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Gross Revenue</span>
            <DollarSign className="h-4 w-4 text-[#475a39]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
            {formatINR(stats.totalRevenue)}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Across {stats.totalOrders} active order(s)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Est. Gross Profit</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-600 tabular-nums">
            {formatINR(stats.estimatedProfit)}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Retail minus 3rd-party cost
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Products</span>
            <Boxes className="h-4 w-4 text-[#475a39]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
            {stats.totalProducts}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Live in SQLite DB</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Low Stock Alerts</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-amber-600 tabular-nums">
            {stats.lowStockCount}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Items with ≤ 5 units</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Open B2B RFQs</span>
            <FileSpreadsheet className="h-4 w-4 text-orange-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-orange-600 tabular-nums">
            {stats.pendingRfqs}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Awaiting bulk quote</p>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("inventory")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "inventory"
                ? "bg-[#475a39] text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            3rd-Party Inventory ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "orders"
                ? "bg-[#475a39] text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Orders &amp; Invoices ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("rfqs")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "rfqs"
                ? "bg-orange-600 text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            B2B Bulk RFQs ({rfqs.length})
          </button>
        </div>

        {tab === "inventory" && (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, supplier, brand..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-[#475a39] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* TAB 1: INVENTORY */}
      {tab === "inventory" && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3.5">Product &amp; SKU</th>
                  <th className="px-4 py-3.5">3rd-Party Supplier</th>
                  <th className="px-4 py-3.5 text-right">Buy Cost</th>
                  <th className="px-4 py-3.5 text-right">Sell Price</th>
                  <th className="px-4 py-3.5 text-right">Margin</th>
                  <th className="px-4 py-3.5 text-center">Stock</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((p) => {
                  const margin = calculateMarginPercent(p.price, p.supplierCost);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-10 w-12 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-100"
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/products/${p.slug}`}
                              className="line-clamp-1 font-bold text-slate-900 hover:text-[#475a39]"
                            >
                              {p.name}
                            </Link>
                            <div className="text-[11px] text-slate-500">
                              {p.sku} • {p.brand} • {CATEGORY_META[p.category]?.shortLabel}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {p.supplierName}
                      </td>
                      <td className="px-4 py-3.5 text-right text-slate-500 tabular-nums">
                        {formatINR(p.supplierCost)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-slate-900 tabular-nums">
                        {formatINR(p.price)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                            margin >= 22
                              ? "bg-emerald-50 text-emerald-700"
                              : margin >= 12
                              ? "bg-[#f2f6ee] text-[#35452a]"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {margin}%
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleQuickStock(p, -1)}
                            className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:border-[#475a39] hover:text-[#475a39]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span
                            className={`w-8 text-center font-bold tabular-nums ${
                              p.stock <= 5 ? "text-amber-600" : "text-slate-900"
                            }`}
                          >
                            {p.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQuickStock(p, 1)}
                            className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:border-[#475a39] hover:text-[#475a39]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-[#475a39] hover:text-[#475a39]"
                            title="Edit product"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-300 hover:text-rose-600"
                            title="Delete product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS */}
      {tab === "orders" && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              No orders placed yet.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-[#35452a]">
                        {order.orderNumber}
                      </span>
                      {order.gstin && (
                        <span className="rounded-md bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-bold text-orange-700">
                          B2B GSTIN: {order.gstin}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-900">
                      {order.customerName}
                      {order.companyName ? ` • ${order.companyName}` : ""}
                    </p>
                    <p className="text-xs text-slate-500">
                      {order.city}, {order.state} ({order.pincode}) • {order.customerPhone} • {order.paymentMethod}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right">
                      <div className="text-lg font-extrabold text-slate-900 tabular-nums">
                        {formatINR(order.totalAmount)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        GST: {formatINR(order.gstAmount)}
                      </div>
                    </div>

                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold uppercase text-[#35452a] focus:border-[#475a39] focus:outline-none"
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    <Link
                      href={`/orders/${order.orderNumber}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#475a39] hover:text-[#35452a]"
                    >
                      GST Invoice <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {order.items.map((item) => (
                    <span
                      key={item.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
                    >
                      <strong className="text-[#35452a]">{item.quantity}×</strong>{" "}
                      {item.productName} ({formatINR(item.lineTotal)})
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: RFQs */}
      {tab === "rfqs" && (
        <div className="mt-6 space-y-4">
          {rfqs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              No bulk RFQ inquiries received yet.
            </div>
          ) : (
            rfqs.map((rfq) => (
              <div
                key={rfq.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-orange-600">
                        {rfq.rfqNumber}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        {rfq.application}
                      </span>
                      <span className="rounded-md bg-[#f2f6ee] px-2 py-0.5 text-xs font-bold text-[#35452a]">
                        {rfq.quantity} • {rfq.budgetRange}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900">
                      {rfq.companyName}{" "}
                      <span className="text-xs font-normal text-slate-500">
                        ({rfq.contactName})
                      </span>
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {rfq.email} • {rfq.phone}
                      {rfq.gstin ? ` • GSTIN ${rfq.gstin}` : ""}
                    </p>
                  </div>

                  <select
                    value={rfq.status}
                    onChange={(e) =>
                      handleRfqStatus(rfq.id, e.target.value as RfqStatus)
                    }
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold uppercase text-orange-700 focus:border-orange-500 focus:outline-none"
                  >
                    <option value="new">New</option>
                    <option value="quoted">Quoted</option>
                    <option value="approved">Approved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <p className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  {rfq.requirements}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {editingId ? "Edit Product" : "Add New 3rd-Party Product"}
                </h2>
                <p className="text-xs text-slate-500">
                  Saved to SQLite and published live on the store immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Product Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., SpeedyBee Bee35 Pro 3.5&quot; Frame Kit"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Brand *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="DJI / T-Motor / SpeedyBee"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    3rd-Party Supplier *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.supplierName}
                    onChange={(e) =>
                      setForm({ ...form, supplierName: e.target.value })
                    }
                    placeholder="Distributor / Wholesale Partner"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Supplier Buy Cost (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.supplierCost}
                    onChange={(e) =>
                      setForm({ ...form, supplierCost: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
                    <span>Retail Sell Price (₹) *</span>
                    <span className="font-bold text-emerald-600">
                      Margin: {formMargin}%
                    </span>
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    MRP (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={form.mrp}
                    onChange={(e) =>
                      setForm({ ...form, mrp: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Stock Quantity *
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#475a39] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as ProductCategory })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                  >
                    {(Object.keys(CATEGORY_META) as ProductCategory[]).map((k) => (
                      <option key={k} value={k}>
                        {CATEGORY_META[k].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Use Case
                  </label>
                  <select
                    value={form.application}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        application: e.target.value as DroneApplication,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                  >
                    {(Object.keys(APPLICATION_META) as DroneApplication[]).map((k) => (
                      <option key={k} value={k}>
                        {APPLICATION_META[k].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Product Image
                  </label>
                  <select
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                  >
                    {IMAGE_PRESETS.map((img) => (
                      <option key={img.value} value={img.value}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      HSN Code
                    </label>
                    <input
                      type="text"
                      value={form.hsnCode}
                      onChange={(e) => setForm({ ...form, hsnCode: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Weight (g)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.weightGrams}
                      onChange={(e) =>
                        setForm({ ...form, weightGrams: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Short Summary *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.shortDesc}
                    onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                    placeholder="Brief 1-line summary..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Product Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Detailed specs, compatibility, and supplier notes..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#475a39]"
                  />
                  Show in Homepage Featured Products
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#475a39] px-5 py-2 text-xs font-bold text-white hover:bg-[#35452a] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Publish Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
