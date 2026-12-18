import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { updateRfqStatus } from "@/lib/db";

const rfqStatusSchema = z.object({
  status: z.enum(["new", "quoted", "approved", "closed"]),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId)) {
    return NextResponse.json({ error: "Invalid RFQ ID" }, { status: 400 });
  }
  try {
    const body = await request.json();
    const parsed = rfqStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid RFQ status" }, { status: 400 });
    }
    const rfq = updateRfqStatus(numId, parsed.data.status);
    if (!rfq) {
      return NextResponse.json({ error: "RFQ not found" }, { status: 404 });
    }
    return NextResponse.json({ rfq });
  } catch {
    return NextResponse.json({ error: "Failed to update RFQ" }, { status: 500 });
  }
}
