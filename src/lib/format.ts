import type { DroneApplication, ProductCategory } from "./types";

export const CATEGORY_META: Record<
  ProductCategory,
  { label: string; shortLabel: string; description: string; image: string }
> = {
  "rtf-drones": {
    label: "Ready to Fly (RTF / BNF)",
    shortLabel: "RTF Drones",
    description: "Factory assembled & tuned FPV quads, agriculture hexacopters & survey drones",
    image: "/images/hero-fpv-drone.jpg",
  },
  frames: {
    label: "Drone Frames",
    shortLabel: "Frames",
    description: "3K carbon fiber frames for 5-inch freestyle, 7-inch long range & custom builds",
    image: "/images/drone-frame-kit.jpg",
  },
  motors: {
    label: "Brushless Motors",
    shortLabel: "Motors",
    description: "Brushless motors for FPV freestyle, long range cruising & heavy-lift drones",
    image: "/images/brushless-motors.jpg",
  },
  electronics: {
    label: "Flight Controllers & ESCs",
    shortLabel: "FC & ESC",
    description: "F7/H7 flight controllers, 4-in-1 ESC stacks, CubePilot & GPS modules",
    image: "/images/flight-controller-stack.jpg",
  },
  "fpv-gear": {
    label: "FPV Video & Cameras",
    shortLabel: "FPV Video",
    description: "DJI O4 Air Units, Walksnail digital systems, FPV goggles & antennas",
    image: "/images/fpv-goggles-radio.svg",
  },
  radios: {
    label: "Radios & Receivers",
    shortLabel: "Radios",
    description: "ExpressLRS 2.4GHz transmitters, TBS Crossfire & receivers",
    image: "/images/fpv-goggles-radio.svg",
  },
  batteries: {
    label: "LiPo Batteries & Chargers",
    shortLabel: "Batteries",
    description: "6S high-discharge LiPo packs, Molicel Li-Ion packs & balance chargers",
    image: "/images/lipo-battery-props.svg",
  },
  propellers: {
    label: "Propellers",
    shortLabel: "Props",
    description: "Polycarbonate freestyle tri-blades, long-range props & folding carbon blades",
    image: "/images/lipo-battery-props.svg",
  },
  tools: {
    label: "Tools & Workshop Gear",
    shortLabel: "Tools",
    description: "Field soldering irons, hex driver sets, battery straps & bench test gear",
    image: "/images/flight-controller-stack.jpg",
  },
};

export const APPLICATION_META: Record<
  DroneApplication,
  { label: string; tagline: string; image: string; accent: string }
> = {
  "fpv-freestyle": {
    label: "FPV Freestyle & Racing",
    tagline: "5-inch carbon frames, high-thrust 2207 motors & digital HD video",
    image: "/images/hero-fpv-drone.jpg",
    accent: "olive",
  },
  agriculture: {
    label: "Agricultural Spraying",
    tagline: "16L–30L heavy-lift hexacopters, IP67 waterproof motors & radar",
    image: "/images/agri-drone.jpg",
    accent: "olive",
  },
  "mapping-survey": {
    label: "Mapping & Survey",
    tagline: "Fixed-wing VTOL aircraft, RTK GPS systems & photogrammetry payloads",
    image: "/images/vtol-survey-drone.jpg",
    accent: "olive",
  },
  "long-range": {
    label: "Long Range & Cruising",
    tagline: "7-inch efficient cruisers, Molicel Li-Ion packs & ELRS control links",
    image: "/images/drone-frame-kit.jpg",
    accent: "olive",
  },
  universal: {
    label: "Universal Drone Parts",
    tagline: "Smart chargers, field soldering gear, antennas, wires & hardware",
    image: "/images/fpv-goggles-radio.svg",
    accent: "olive",
  },
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatINRDecimal(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Prices on Indian e-commerce marketplaces are GST-inclusive.
 * Given an inclusive total and GST rate (default 18%), return taxable base & GST split.
 */
export function calculateGstBreakdown(inclusiveTotal: number, gstRate = 18) {
  const taxableValue = inclusiveTotal / (1 + gstRate / 100);
  const gstAmount = inclusiveTotal - taxableValue;
  return {
    taxableValue: Math.round(taxableValue * 100) / 100,
    gstAmount: Math.round(gstAmount * 100) / 100,
    cgst: Math.round((gstAmount / 2) * 100) / 100,
    sgst: Math.round((gstAmount / 2) * 100) / 100,
    igst: Math.round(gstAmount * 100) / 100,
  };
}

export function calculateMarginPercent(price: number, supplierCost: number): number {
  if (price <= 0) return 0;
  return Math.round(((price - supplierCost) / price) * 1000) / 10;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const FREE_SHIPPING_THRESHOLD = 5000;
export const STANDARD_SHIPPING_FEE = 199;
export const SELLER_STATE = "Karnataka";
export const SELLER_GSTIN = "29AAECP8472F1Z9";

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];
