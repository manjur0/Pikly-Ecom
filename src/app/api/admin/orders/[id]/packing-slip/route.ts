import { NextResponse, type NextRequest } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getCurrentUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!getSupabasePublicEnvOrNull() || !process.env.SUPABASE_SECRET_KEY?.trim()) {
    return NextResponse.json(
      { error: "Database not configured." },
      { status: 503 }
    );
  }

  const session = await getCurrentUser().catch(() => null);
  if (
    !session ||
    session.profile.is_blocked ||
    (session.profile.role !== "staff" && session.profile.role !== "admin")
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const { data: items } = await admin
    .from("order_items")
    .select("*")
    .eq("order_id", order.id);

  const contact = (order.contact ?? {}) as {
    full_name?: string;
    phone?: string;
  };
  const address = (order.address ?? {}) as {
    line?: string;
    thana?: string;
    district?: string;
    note?: string;
  };

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([420, 595]); // A5 Packing Slip
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let y = 550;
  page.drawText("PIKLY — PACKING SLIP", {
    x: 32,
    y,
    size: 14,
    font: fontBold,
    color: rgb(0, 0, 0),
  });
  y -= 20;
  page.drawText(`Order: ${order.order_no}`, {
    x: 32,
    y,
    size: 11,
    font: fontBold,
    color: rgb(0, 0, 0),
  });
  y -= 16;
  page.drawText(`Recipient: ${contact.full_name || "Customer"} (${contact.phone || ""})`, {
    x: 32,
    y,
    size: 9,
    font: fontRegular,
    color: rgb(0.2, 0.2, 0.2),
  });
  y -= 14;
  page.drawText(`${address.line || ""}, ${address.thana || ""}, ${address.district || ""}`, {
    x: 32,
    y,
    size: 9,
    font: fontRegular,
    color: rgb(0.2, 0.2, 0.2),
  });
  y -= 16;
  if (address.note) {
    page.drawText(`Note: ${address.note.slice(0, 64)}`, {
      x: 32,
      y,
      size: 8,
      font: fontRegular,
      color: rgb(0.35, 0.35, 0.35),
    });
    y -= 16;
  }

  page.drawText(
    `COD Amount: BDT ${
      order.payment_status === "paid"
        ? "0 (PAID)"
        : Math.round(Number(order.total)).toLocaleString("en-US")
    }`,
    {
      x: 32,
      y,
      size: 10,
      font: fontBold,
      color: rgb(0, 0, 0),
    }
  );
  y -= 24;

  page.drawText("PACKED ITEMS", {
    x: 32,
    y,
    size: 9,
    font: fontBold,
    color: rgb(0, 0, 0),
  });
  y -= 16;

  for (const item of items ?? []) {
    page.drawText(`[ ] ${item.qty}x  ${item.name} (${item.color} / ${item.size})`, {
      x: 32,
      y,
      size: 9,
      font: fontRegular,
      color: rgb(0, 0, 0),
    });
    y -= 16;
    if (y < 40) break;
  }

  const pdfBytes = await pdfDoc.save();
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Pikly-PackingSlip-${order.order_no}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
