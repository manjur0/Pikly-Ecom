import { NextResponse, type NextRequest } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getCurrentUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";

function formatPdfBdt(amount: number): string {
  return `BDT ${Math.round(amount).toLocaleString("en-US")}`;
}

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

  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const admin = createAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  const isStaff =
    session.profile.role === "staff" || session.profile.role === "admin";
  if (!order || (order.user_id !== session.user.id && !isStaff)) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const { data: items } = await admin
    .from("order_items")
    .select("*")
    .eq("order_id", order.id);

  const contact = (order.contact ?? {}) as {
    full_name?: string;
    email?: string;
    phone?: string;
  };
  const address = (order.address ?? {}) as {
    line?: string;
    thana?: string;
    district?: string;
  };

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const black = rgb(0, 0, 0);
  const muted = rgb(0.35, 0.35, 0.35);
  const lineGray = rgb(0.85, 0.85, 0.85);

  let y = 780;

  page.drawText("PIKLY", { x: 48, y, size: 20, font: fontBold, color: black });
  page.drawText("INVOICE", { x: 470, y, size: 16, font: fontBold, color: black });
  y -= 24;

  page.drawText(`Order No: ${order.order_no}`, {
    x: 48,
    y,
    size: 10,
    font: fontBold,
    color: black,
  });
  page.drawText(`Date: ${new Date(order.created_at).toISOString().slice(0, 10)}`, {
    x: 430,
    y,
    size: 10,
    font: fontRegular,
    color: muted,
  });
  y -= 16;

  page.drawText(`Status: ${order.status.toUpperCase()} | Payment: ${order.payment_status.toUpperCase()} (COD)`, {
    x: 48,
    y,
    size: 9,
    font: fontRegular,
    color: muted,
  });
  y -= 28;

  page.drawLine({
    start: { x: 48, y },
    end: { x: 547, y },
    thickness: 1,
    color: lineGray,
  });
  y -= 20;

  page.drawText("BILL TO / DELIVER TO", {
    x: 48,
    y,
    size: 9,
    font: fontBold,
    color: muted,
  });
  y -= 15;
  page.drawText(contact.full_name || "Customer", {
    x: 48,
    y,
    size: 11,
    font: fontBold,
    color: black,
  });
  y -= 14;
  page.drawText(`${contact.phone || ""}  |  ${contact.email || ""}`, {
    x: 48,
    y,
    size: 9,
    font: fontRegular,
    color: muted,
  });
  y -= 14;
  page.drawText(
    `${address.line || ""}, ${address.thana || ""}, ${address.district || ""}`,
    {
      x: 48,
      y,
      size: 9,
      font: fontRegular,
      color: muted,
    }
  );
  y -= 28;

  // Table header
  page.drawText("Item", { x: 48, y, size: 9, font: fontBold, color: black });
  page.drawText("Qty", { x: 360, y, size: 9, font: fontBold, color: black });
  page.drawText("Unit", { x: 410, y, size: 9, font: fontBold, color: black });
  page.drawText("Total", { x: 485, y, size: 9, font: fontBold, color: black });
  y -= 8;

  page.drawLine({
    start: { x: 48, y },
    end: { x: 547, y },
    thickness: 1,
    color: lineGray,
  });
  y -= 16;

  for (const item of items ?? []) {
    const label = `${item.name} (${item.color}, ${item.size})`.slice(0, 56);
    const unit = Number(item.unit_price);
    const rowTotal = unit * item.qty;

    page.drawText(label, { x: 48, y, size: 9, font: fontRegular, color: black });
    page.drawText(String(item.qty), {
      x: 360,
      y,
      size: 9,
      font: fontRegular,
      color: black,
    });
    page.drawText(formatPdfBdt(unit), {
      x: 410,
      y,
      size: 9,
      font: fontRegular,
      color: black,
    });
    page.drawText(formatPdfBdt(rowTotal), {
      x: 485,
      y,
      size: 9,
      font: fontBold,
      color: black,
    });
    y -= 18;
    if (y < 140) break;
  }

  y -= 10;
  page.drawLine({
    start: { x: 340, y },
    end: { x: 547, y },
    thickness: 1,
    color: lineGray,
  });
  y -= 18;

  page.drawText("Subtotal:", { x: 360, y, size: 9, font: fontRegular, color: muted });
  page.drawText(formatPdfBdt(Number(order.subtotal)), {
    x: 485,
    y,
    size: 9,
    font: fontRegular,
    color: black,
  });
  y -= 15;

  if (Number(order.discount) > 0) {
    page.drawText("Discount:", { x: 360, y, size: 9, font: fontRegular, color: muted });
    page.drawText(`-${formatPdfBdt(Number(order.discount))}`, {
      x: 485,
      y,
      size: 9,
      font: fontRegular,
      color: black,
    });
    y -= 15;
  }

  page.drawText("Delivery:", { x: 360, y, size: 9, font: fontRegular, color: muted });
  page.drawText(formatPdfBdt(Number(order.shipping)), {
    x: 485,
    y,
    size: 9,
    font: fontRegular,
    color: black,
  });
  y -= 18;

  page.drawText("Total Payable:", {
    x: 360,
    y,
    size: 11,
    font: fontBold,
    color: black,
  });
  page.drawText(formatPdfBdt(Number(order.total)), {
    x: 485,
    y,
    size: 11,
    font: fontBold,
    color: black,
  });

  const pdfBytes = await pdfDoc.save();
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Pikly-Invoice-${order.order_no}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
