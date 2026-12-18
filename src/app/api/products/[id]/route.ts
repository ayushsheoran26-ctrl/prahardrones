import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { z } from "zod";
import { deleteProduct, getProductById, updateProduct } from "@/lib/db";

const updateProductSchema = z.object({
  name: z.string().min(3).optional(),
  sku: z.string().min(2).optional(),
  hsnCode: z.string().min(4).max(12).optional(),
  brand: z.string().min(2).optional(),
  supplierName: z.string().min(2).optional(),
  supplierCost: z.coerce.number().min(0).optional(),
  price: z.coerce.number().positive().optional(),
  mrp: z.coerce.number().positive().optional(),
  gstRate: z.coerce.number().min(0).max(28).optional(),
  category: z
    .enum([
      "rtf-drones",
      "frames",
      "motors",
      "electronics",
      "fpv-gear",
      "radios",
      "batteries",
      "propellers",
      "tools",
    ])
    .optional(),
  application: z
    .enum([
      "fpv-freestyle",
      "agriculture",
      "mapping-survey",
      "long-range",
      "universal",
    ])
    .optional(),
  stock: z.coerce.number().int().min(0).optional(),
  weightGrams: z.coerce.number().min(0).optional(),
  badge: z.string().nullable().optional(),
  featured: z.boolean().optional(),
  imageUrl: z.string().optional(),
  shortDesc: z.string().min(4).optional(),
  description: z.string().min(4).optional(),
  specs: z.record(z.string(), z.string()).optional(),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await connection();
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }
  const product = getProductById(numId);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }
    const updated = updateProduct(numId, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update product";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }
  const ok = deleteProduct(numId);
  if (!ok) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
