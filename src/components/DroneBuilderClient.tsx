"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  Gauge,
  Radio,
  RotateCcw,
  ShoppingCart,
  Tv,
  Wind,
  Wrench,
  Zap,
} from "lucide-react";
import type { BuilderSlot, Product } from "@/lib/types";
import { calculateGstBreakdown, formatINR } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface SlotConfig {
  key: BuilderSlot;
  title: string;
  subtitle: string;
  airborne: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

const SLOTS: SlotConfig[] = [
  {
    key: "frame",
    title: "1. Drone Frame",
    subtitle: "Sets your drone's size, prop clearance, and arm durability",
    airborne: true,
    icon: Wrench,
  },
  {
    key: "motors",
    title: "2. Brushless Motors (Set of 4)",
    subtitle: "Determines KV, lifting thrust, and peak current draw",
    airborne: true,
    icon: Zap,
  },
  {
    key: "stack",
    title: "3. Flight Controller & 4-in-1 ESC Stack",
    subtitle: "Powers the motors and runs flight stabilization firmware",
    airborne: true,
    icon: Cpu,
  },
  {
    key: "fpv",
    title: "4. Digital HD FPV Video System",
    subtitle: "Transmits low-latency video to your goggles and records 4K",
    airborne: true,
    icon: Tv,
  },
  {
    key: "battery",
    title: "5. Flight Battery",
    subtitle: "6S LiPo for speed & punch, or Li-Ion for long flight endurance",
    airborne: true,
    icon: BatteryCharging,
  },
  {
    key: "props",
    title: "6. Propellers",
    subtitle: "Must match your frame size and motor KV rating",
    airborne: true,
    icon: Wind,
  },
  {
    key: "radio",
    title: "7. Radio Controller (Optional)",
    subtitle: "Handheld radio transmitter — not counted in drone takeoff weight",
    airborne: false,
    icon: Radio,
  },
];

interface CompatibilityCheck {
  id: string;
  label: string;
  status: "pass" | "warn" | "error" | "pending";
  detail: string;
}

export function DroneBuilderClient({ products }: { products: Product[] }) {
  const { addMultipleItems } = useCart();

  const slotProducts = useMemo(() => {
    const grouped: Record<BuilderSlot, Product[]> = {
      frame: [],
      motors: [],
      stack: [],
      fpv: [],
      radio: [],
      battery: [],
      props: [],
    };
    for (const p of products) {
      if (p.builderSlot && grouped[p.builderSlot]) {
        grouped[p.builderSlot].push(p);
      }
    }
    return grouped;
  }, [products]);

  const [selected, setSelected] = useState<Partial<Record<BuilderSlot, Product>>>(() => {
    const findSlug = (slug: string) => products.find((p) => p.slug === slug);
    return {
      frame: findSlug("speedybee-mario-5-dc-carbon-frame"),
      motors: findSlug("tmotor-velox-v3-2207-1950kv-set4"),
      stack: findSlug("speedybee-f7-v3-bl32-50a-stack"),
      fpv: findSlug("dji-o4-air-unit-pro-vtx-camera"),
      battery: findSlug("cnhl-black-series-6s-1300mah-100c-lipo"),
      props: findSlug("hqprop-ethix-p35-51-triblade-props-8pack"),
    };
  });

  function applyPreset(preset: "freestyle5" | "longrange7" | "clear") {
    if (preset === "clear") {
      setSelected({});
      return;
    }
    const findSlug = (slug: string) => products.find((p) => p.slug === slug);
    if (preset === "freestyle5") {
      setSelected({
        frame: findSlug("speedybee-mario-5-dc-carbon-frame"),
        motors: findSlug("tmotor-velox-v3-2207-1950kv-set4"),
        stack: findSlug("speedybee-f7-v3-bl32-50a-stack"),
        fpv: findSlug("dji-o4-air-unit-pro-vtx-camera"),
        battery: findSlug("cnhl-black-series-6s-1300mah-100c-lipo"),
        props: findSlug("hqprop-ethix-p35-51-triblade-props-8pack"),
      });
    } else {
      setSelected({
        frame: findSlug("chimera7-pro-v2-7inch-long-range-frame"),
        motors: findSlug("xing2-28065-1300kv-long-range-set4"),
        stack: findSlug("mamba-mk4-f722-65a-heavy-duty-stack"),
        fpv: findSlug("walksnail-avatar-hd-pro-vtx-kit"),
        battery: findSlug("molicel-p45b-6s-4500mah-long-range-liion"),
        props: findSlug("gemfan-lr-7035-7inch-glass-fiber-props"),
        radio: findSlug("radiomaster-boxer-elrs-24ghz-transmitter"),
      });
    }
  }

  function toggleProduct(slot: BuilderSlot, product: Product) {
    setSelected((prev) => {
      if (prev[slot]?.id === product.id) {
        const copy = { ...prev };
        delete copy[slot];
        return copy;
      }
      return { ...prev, [slot]: product };
    });
  }

  const telemetry = useMemo(() => {
    const checks: CompatibilityCheck[] = [];
    const { frame, motors, stack, battery, props } = selected;

    if (frame?.builderMeta?.frameSizeInch && props?.builderMeta?.propSizeInch) {
      const fSize = frame.builderMeta.frameSizeInch;
      const pSize = props.builderMeta.propSizeInch;
      if (pSize > fSize) {
        checks.push({
          id: "prop-fit",
          label: "Propeller Clearance",
          status: "error",
          detail: `${pSize}" props will hit the arms of a ${fSize}" frame! Please select ${fSize}" props.`,
        });
      } else if (pSize < fSize) {
        checks.push({
          id: "prop-fit",
          label: "Propeller Clearance",
          status: "warn",
          detail: `${pSize}" props are smaller than ideal for a ${fSize}" frame (efficiency loss).`,
        });
      } else {
        checks.push({
          id: "prop-fit",
          label: "Propeller Clearance",
          status: "pass",
          detail: `Clean fit: ${pSize}" propellers match your ${fSize}" frame geometry.`,
        });
      }
    } else {
      checks.push({
        id: "prop-fit",
        label: "Propeller Clearance",
        status: "pending",
        detail: "Select both a Frame and Propellers to check arm clearance.",
      });
    }

    if (frame?.builderMeta?.frameSizeInch && motors?.builderMeta?.frameSizeInch) {
      const fSize = frame.builderMeta.frameSizeInch;
      const mSize = motors.builderMeta.frameSizeInch;
      if (fSize !== mSize) {
        checks.push({
          id: "motor-class",
          label: "Motor Size & KV Match",
          status: "error",
          detail: `${motors.builderMeta.kv}KV motors are intended for ${mSize}" builds, not a ${fSize}" frame.`,
        });
      } else {
        checks.push({
          id: "motor-class",
          label: "Motor Size & KV Match",
          status: "pass",
          detail: `${motors.builderMeta.kv}KV stator size is an optimal match for ${fSize}" propellers.`,
        });
      }
    } else {
      checks.push({
        id: "motor-class",
        label: "Motor Size & KV Match",
        status: "pending",
        detail: "Select a Frame and Motors to verify motor KV rating.",
      });
    }

    if (stack?.builderMeta?.escAmps && motors?.builderMeta?.motorDrawAmps) {
      const esc = stack.builderMeta.escAmps;
      const draw = motors.builderMeta.motorDrawAmps;
      const headroom = Math.round(((esc - draw) / draw) * 100);
      if (esc < draw) {
        checks.push({
          id: "esc-amps",
          label: "ESC Current Headroom",
          status: "error",
          detail: `${esc}A ESC is underpowered for ${draw}A motor peak draw — risk of ESC burnout.`,
        });
      } else if (headroom < 15) {
        checks.push({
          id: "esc-amps",
          label: "ESC Current Headroom",
          status: "warn",
          detail: `${esc}A ESC vs ${draw}A peak (+${headroom}% headroom). A 65A ESC gives extra safety.`,
        });
      } else {
        checks.push({
          id: "esc-amps",
          label: "ESC Current Headroom",
          status: "pass",
          detail: `${esc}A continuous ESC handles ${draw}A motor bursts (+${headroom}% safe margin).`,
        });
      }
    } else {
      checks.push({
        id: "esc-amps",
        label: "ESC Current Headroom",
        status: "pending",
        detail: "Select Motors and FC/ESC Stack to verify current safety limit.",
      });
    }

    if (battery?.builderMeta?.cells && stack?.builderMeta?.cellMax) {
      const cells = battery.builderMeta.cells;
      const sMin = stack.builderMeta.cellMin ?? 3;
      const sMax = stack.builderMeta.cellMax;
      const mMin = motors?.builderMeta?.cellMin ?? 3;
      const mMax = motors?.builderMeta?.cellMax ?? 6;
      if (cells < sMin || cells > sMax || cells < mMin || cells > mMax) {
        checks.push({
          id: "voltage",
          label: "Battery Voltage Compatibility",
          status: "error",
          detail: `${cells}S battery voltage is outside the safe input range of your electronics!`,
        });
      } else {
        checks.push({
          id: "voltage",
          label: "Battery Voltage Compatibility",
          status: "pass",
          detail: `${cells}S (${(cells * 3.7).toFixed(1)}V) battery is fully supported by your stack and motors.`,
        });
      }
    } else {
      checks.push({
        id: "voltage",
        label: "Battery Voltage Compatibility",
        status: "pending",
        detail: "Select Battery and FC/ESC Stack to check voltage compatibility.",
      });
    }

    const airborneSlots: BuilderSlot[] = [
      "frame",
      "motors",
      "stack",
      "fpv",
      "battery",
      "props",
    ];
    const partsWeight = airborneSlots.reduce(
      (sum, slot) => sum + (selected[slot]?.weightGrams || 0),
      0
    );
    const auwGrams = partsWeight > 0 ? partsWeight + 25 : 0;

    const totalPeakThrust = (motors?.builderMeta?.thrustPerMotorGrams || 0) * 4;
    const twr =
      auwGrams > 0 && totalPeakThrust > 0
        ? Math.round((totalPeakThrust / auwGrams) * 10) / 10
        : 0;

    const mah = battery?.builderMeta?.mah || 0;
    let estMinutes = 0;
    if (mah > 0 && auwGrams > 0) {
      const hoverAmps = (auwGrams / 1000) * (frame?.builderMeta?.frameSizeInch === 7 ? 13 : 20);
      estMinutes = Math.max(3, Math.min(34, Math.round(((mah / 1000) * 0.8 / hoverAmps) * 60)));
    }

    const selectedList = Object.values(selected).filter((p): p is Product => Boolean(p));
    const totalPrice = selectedList.reduce((sum, p) => sum + p.price, 0);
    const hasErrors = checks.some((c) => c.status === "error");

    return {
      checks,
      auwGrams,
      twr,
      estMinutes,
      selectedList,
      totalPrice,
      gst: calculateGstBreakdown(totalPrice, 18),
      hasErrors,
    };
  }, [selected]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Builder Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f2f6ee] px-3 py-1 text-xs font-bold text-[#35452a]">
            <Wrench className="h-3.5 w-3.5 text-[#475a39]" />
            FPV Drone Assembly Workbench
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Custom Drone Builder &amp; Compatibility Checker
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Pick your parts step-by-step. We automatically verify propeller clearance, motor KV match, ESC current limit, and battery voltage before you buy.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyPreset("freestyle5")}
            className="rounded-lg border border-[#475a39]/40 bg-[#f2f6ee] px-3.5 py-2 text-xs font-bold text-[#35452a] hover:bg-[#e4ede0] transition"
          >
            Load 5&quot; Freestyle Setup
          </button>
          <button
            type="button"
            onClick={() => applyPreset("longrange7")}
            className="rounded-lg border border-orange-300 bg-orange-50 px-3.5 py-2 text-xs font-bold text-orange-800 hover:bg-orange-100 transition"
          >
            Load 7&quot; Long Range Setup
          </button>
          <button
            type="button"
            onClick={() => applyPreset("clear")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Main Workbench Layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: 7 Step Components */}
        <div className="space-y-6 lg:col-span-8">
          {SLOTS.map((slot) => {
            const Icon = slot.icon;
            const options = slotProducts[slot.key] || [];
            const chosen = selected[slot.key];

            return (
              <section
                key={slot.key}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f2f6ee] text-[#475a39]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">{slot.title}</h2>
                      <p className="text-xs text-slate-500">{slot.subtitle}</p>
                    </div>
                  </div>

                  {chosen ? (
                    <span className="inline-flex items-center gap-1 rounded bg-[#f2f6ee] px-2.5 py-1 text-xs font-bold text-[#35452a]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#475a39]" />
                      Selected: {formatINR(chosen.price)}
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-slate-400">
                      Not selected
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {options.map((product) => {
                    const isPicked = chosen?.id === product.id;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => toggleProduct(slot.key, product)}
                        className={`flex gap-3 rounded-xl border p-3 text-left transition ${
                          isPicked
                            ? "border-[#475a39] bg-[#f2f6ee]/70 ring-2 ring-[#475a39]/20 shadow-xs"
                            : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                        }`}
                      >
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-16 w-20 shrink-0 rounded-lg border border-slate-200 object-cover bg-white"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-bold text-[#475a39] uppercase">
                              {product.brand}
                            </span>
                            <span className="text-[11px] text-slate-500 font-medium">
                              {product.weightGrams}g
                            </span>
                          </div>
                          <div className="mt-0.5 line-clamp-2 text-xs font-bold text-slate-900 leading-snug">
                            {product.name}
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                              {formatINR(product.price)}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                isPicked
                                  ? "bg-[#475a39] text-white"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {isPicked ? "Selected" : "Select"}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Right Sticky Compatibility Report & Checkout */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-[#475a39]" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Compatibility Report
                  </h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    telemetry.hasErrors
                      ? "bg-rose-100 text-rose-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {telemetry.hasErrors ? "Conflict Found" : "All Compatible"}
                </span>
              </div>

              {/* Stats Tiles */}
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-2">
                  <div className="text-[10px] font-medium text-slate-500">Weight (AUW)</div>
                  <div className="mt-0.5 text-base font-extrabold text-slate-900 tabular-nums">
                    {telemetry.auwGrams > 0 ? `${telemetry.auwGrams}g` : "—"}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-2">
                  <div className="text-[10px] font-medium text-slate-500">Thrust Ratio</div>
                  <div className="mt-0.5 text-base font-extrabold text-[#475a39] tabular-nums">
                    {telemetry.twr > 0 ? `${telemetry.twr}:1` : "—"}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-2">
                  <div className="text-[10px] font-medium text-slate-500">Est. Flight</div>
                  <div className="mt-0.5 text-base font-extrabold text-slate-900 tabular-nums">
                    {telemetry.estMinutes > 0 ? `~${telemetry.estMinutes}m` : "—"}
                  </div>
                </div>
              </div>

              {/* Detailed Checks */}
              <div className="mt-5 space-y-2">
                {telemetry.checks.map((chk) => (
                  <div
                    key={chk.id}
                    className={`rounded-lg border p-2.5 text-xs ${
                      chk.status === "pass"
                        ? "border-emerald-200 bg-emerald-50/70"
                        : chk.status === "error"
                        ? "border-rose-200 bg-rose-50"
                        : chk.status === "warn"
                        ? "border-amber-200 bg-amber-50"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      {chk.status === "pass" && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      )}
                      {(chk.status === "error" || chk.status === "warn") && (
                        <AlertTriangle
                          className={`h-3.5 w-3.5 shrink-0 ${
                            chk.status === "error" ? "text-rose-600" : "text-amber-600"
                          }`}
                        />
                      )}
                      {chk.status === "pending" && (
                        <span className="h-2 w-2 rounded-full bg-slate-400" />
                      )}
                      <span className="text-slate-900">{chk.label}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600 leading-relaxed">
                      {chk.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Total & Add All Button */}
              <div className="mt-5 border-t border-slate-200 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-600 font-medium">
                    Total for {telemetry.selectedList.length} items
                  </span>
                  <span className="text-2xl font-black text-slate-900 tabular-nums">
                    {formatINR(telemetry.totalPrice)}
                  </span>
                </div>
                <p className="mt-1 text-right text-[11px] text-slate-500">
                  Includes 18% GST (₹{Math.round(telemetry.gst.gstAmount).toLocaleString("en-IN")}) • Free Shipping
                </p>

                <button
                  type="button"
                  disabled={telemetry.selectedList.length === 0}
                  onClick={() => addMultipleItems(telemetry.selectedList)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#475a39] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#36452b] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Add All {telemetry.selectedList.length} Parts to Cart
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
