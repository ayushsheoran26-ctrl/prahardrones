import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { z } from "zod";
import { createOrder, getOrders } from "@/lib/db";

const createOrderSchema = z.object({
  customerName: z.string().min(2, "Full name is required"),
  customerEmail: z.string().email("Valid email address is required"),
  customerPhone: z.string().min(8, "Valid phone number is required"),
  companyName: z.string().nullable().optional(),
  gstin: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^[0-9A-Z]{15}$/i.test(val),
      "GSTIN must be a valid 15-character alphanumeric code"
    )
    .nullable()
    .optional(),
  shippingAddress: z.string().min(6, "Complete shipping address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Valid 6-digit Indian PIN code is required"),
  paymentMethod: z.string().min(2, "Payment method is required"),
  items: z
    .array(
      z.object({
        productId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().positive(),
      })
    )
    .min(1, "Cart cannot be empty"),
});

export async function GET() {
  await connection();
  try {
    const orders = getOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details" },
        { status: 400 }
      );
    }

    const order = createOrder(parsed.data);
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to place order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
