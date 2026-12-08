import { NextRequest, NextResponse } from "next/server";
import { getVerifiedUser, isAdminUser } from "@/lib/server-auth";
import { fetchAdminOrderByReference } from "@/lib/admin-orders";
import { emailConfigured, sendOrderStatusUpdate } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { supabase, user } = (await getVerifiedUser(req.headers.get("authorization"))) ?? {};
    if (!supabase || !user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    if (!(await isAdminUser(supabase, user.id))) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const { reference } = (await req.json()) as { reference?: string };
    if (!reference) {
      return NextResponse.json({ error: "missing reference" }, { status: 400 });
    }

    const order = await fetchAdminOrderByReference(supabase, reference);
    if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });

    const result = await sendOrderStatusUpdate(order);
    return NextResponse.json({ result });
  } catch (err) {
    console.error("status-changed notify:", err);
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}
