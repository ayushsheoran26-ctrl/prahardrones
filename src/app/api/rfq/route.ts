import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { z } from "zod";
import { createRfq, getRfqs } from "@/lib/db";

const rfqSchema = z.object({
  companyName: z.string().min(2, "Company or organization name is required"),
  contactName: z.string().min(2, "Contact person name is required"),
  email: z.string().email("Valid business email is required"),
  phone: z.string().min(8, "Valid phone number is required"),
  gstin: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^[0-9A-Z]{15}$/i.test(val),
      "GSTIN must be 15 alphanumeric characters"
    )
    .nullable()
    .optional(),
  application: z.string().min(2),
  quantity: z.string().min(1, "Estimated quantity is required"),
  budgetRange: z.string().min(2),
  requirements: z.string().min(15, "Please describe your hardware & delivery requirements"),
});

export async function GET() {
  await connection();
  try {
    const rfqs = getRfqs();
    return NextResponse.json({ rfqs });
  } catch {
    return NextResponse.json({ error: "Failed to load RFQs" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = rfqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid RFQ details" },
        { status: 400 }
      );
    }
    const rfq = createRfq(parsed.data);
    return NextResponse.json({ rfq }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to submit RFQ";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
