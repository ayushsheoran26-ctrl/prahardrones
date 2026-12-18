import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { z } from "zod";
import { createProduct, getProducts } from "@/lib/db";

const createProductSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters"),
  sku: z.string().optional(),
  hsnCode: z.string().min(4).max(12).optional(),
  brand: z.string().min(2, "Brand is required"),
  supplierName: z.string().min(2, "3rd-party supplier name is required"),
  supplierCost: z.coerce.number().min(0),
  price: z.coerce.number().positive("Retail price must be greater than 0"),
  mrp: z.coerce.number().positive("MRP must be greater than 0"),
  gstRate: z.coerce.number().min(0).max(28).optional(),
  category: z.enum([
    "rtf-drones",
    "frames",
    "motors",
    "electronics",
    "fpv-gear",
    "radios",
    "batteries",
    "propellers",
    "tools",
  ]),
  application: z.enum([
    "fpv-freestyle",
    "agriculture",
    "mapping-survey",
    "long-range",
    "universal",
  ]),
  stock: z.coerce.number().int().min(0),
  weightGrams: z.coerce.number().min(0).optional(),
  badge: z.string().nullable().optional(),
  featured: z.boolean().optional(),
  imageUrl: z.string().optional(),
  shortDesc: z.string().min(8, "Short description is required"),
  description: z.string().min(12, "Full description is required"),
  specs: z.record(z.string(), z.string()).optional(),
});

export async function GET(request: NextRequest) {
  await connection();
  try {
    const sp = request.nextUrl.searchParams;
    const products = getProducts({
      category: sp.get("category") ?? undefined,
      application: sp.get("application") ?? undefined,
      brand: sp.get("brand") ?? undefined,
      search: sp.get("search") ?? undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      inStock: sp.get("inStock") === "true",
      featured: sp.get("featured") === "true",
      builderSlot: sp.get("builderSlot") ?? undefined,
      sort: (sp.get("sort") as "featured" | "price-asc" | "price-desc" | "rating" | "newest") ?? "featured",
    });
    return NextResponse.json({ products, total: products.length });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product payload" },
        { status: 400 }
      );
    }
    const product = createProduct(parsed.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create product";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
