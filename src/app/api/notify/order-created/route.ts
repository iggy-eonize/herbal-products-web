import { NextRequest, NextResponse } from "next/server";
import { getVerifiedUser } from "@/lib/server-auth";
import { fetchAdminOrderByReference } from "@/lib/admin-orders";
import { emailConfigured, sendOrderConfirmation, sendAdminNewOrderAlert } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { supabase, user } = (await getVerifiedUser(req.headers.get("authorization"))) ?? {};
    if (!supabase || !user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { reference } = (await req.json()) as { reference?: string };
    if (!reference) {
      return NextResponse.json({ error: "missing reference" }, { status: 400 });
    }

    // RLS restricts this read to the customer's own orders (admins see all).
    const order = await fetchAdminOrderByReference(supabase, reference);
    if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });

    const [customer, admin] = await Promise.allSettled([
      sendOrderConfirmation(order),
      sendAdminNewOrderAlert(order),
    ]);

    return NextResponse.json({
      customerEmail: emailConfigured()
        ? customer.status === "fulfilled"
          ? customer.value
          : { sent: false, reason: "send_failed" }
        : { sent: false, reason: "email_not_configured" },
      adminAlert: admin.status === "fulfilled" ? admin.value : { sent: false, reason: "send_failed" },
    });
  } catch (err) {
    console.error("order-created notify:", err);
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}
