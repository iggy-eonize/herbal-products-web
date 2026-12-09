import type { createBrowserClient } from "@supabase/ssr";

type SupabaseClient = ReturnType<typeof createBrowserClient>;

export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface AdminOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface AdminOrder {
  id: string;
  reference: string;
  paymentReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    province: string;
    zipCode: string;
    notes: string;
  };
  courier: { id: string; name: string; description: string; fee: number };
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  items: AdminOrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  notes: string | null;
  createdAt: string;
}

export const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending_payment", label: "Pending Payment" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending_payment: { label: "Pending Payment", color: "text-yellow-700", bg: "bg-yellow-100" },
  confirmed: { label: "Confirmed", color: "text-blue-700", bg: "bg-blue-100" },
  processing: { label: "Processing", color: "text-purple-700", bg: "bg-purple-100" },
  shipped: { label: "Shipped", color: "text-indigo-700", bg: "bg-indigo-100" },
  delivered: { label: "Delivered", color: "text-green-700", bg: "bg-green-100" },
  cancelled: { label: "Cancelled", color: "text-red-700", bg: "bg-red-100" },
};

export const PAYMENT_STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: "Unpaid", color: "text-yellow-700", bg: "bg-yellow-100" },
  paid: { label: "Paid", color: "text-green-700", bg: "bg-green-100" },
  failed: { label: "Failed", color: "text-red-700", bg: "bg-red-100" },
  refunded: { label: "Refunded", color: "text-gray-700", bg: "bg-gray-100" },
};

/** Map a raw `orders` row (snake_case JSONB blobs) to the UI shape. */
export function mapOrderRow(row: any): AdminOrder {
  const addr =
    row?.shipping_address && typeof row.shipping_address === "object"
      ? row.shipping_address
      : {};
  const courier =
    row?.courier && typeof row.courier === "object" ? row.courier : {};
  const items = Array.isArray(row?.items) ? row.items : [];

  return {
    id: row?.id ?? "",
    reference: row?.reference ?? "",
    paymentReference: row?.payment_reference ?? "",
    customerName: row?.customer_name ?? addr.fullName ?? "",
    customerEmail: row?.customer_email ?? addr.email ?? "",
    customerPhone: row?.customer_phone ?? addr.phone ?? "",
    shippingAddress: {
      fullName: addr.fullName ?? "",
      email: addr.email ?? "",
      phone: addr.phone ?? "",
      address: addr.address ?? "",
      city: addr.city ?? "",
      province: addr.province ?? "",
      zipCode: addr.zipCode ?? "",
      notes: addr.notes ?? "",
    },
    courier: {
      id: courier.id ?? "",
      name: courier.name ?? "—",
      description: courier.description ?? "",
      fee: typeof courier.fee === "number" ? courier.fee : 0,
    },
    paymentMethod: row?.payment_method ?? "",
    paymentStatus: (row?.payment_status ?? "pending") as PaymentStatus,
    items: items.map((it: any) => ({
      productId: it.product_id ?? it.productId ?? "",
      productName: it.product_name ?? it.productName ?? "Item",
      quantity: it.quantity ?? 0,
      unitPrice: it.unit_price ?? it.unitPrice ?? 0,
      totalPrice: it.total_price ?? it.totalPrice ?? 0,
    })),
    subtotal: row?.subtotal ?? 0,
    shippingFee: row?.shipping_fee ?? 0,
    total: row?.total ?? 0,
    status: (row?.status ?? "pending_payment") as OrderStatus,
    notes: row?.notes ?? null,
    createdAt: row?.created_at ?? "",
  };
}

/** List every order (newest first). Requires the caller to pass RLS as admin. */
export async function fetchAdminOrders(supabase: SupabaseClient): Promise<AdminOrder[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("fetchAdminOrders:", error.message);
    return [];
  }
  return (data ?? []).map(mapOrderRow);
}

export async function fetchAdminOrderByReference(
  supabase: SupabaseClient,
  reference: string
): Promise<AdminOrder | null> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("reference", reference)
    .maybeSingle();
  if (error) {
    console.error("fetchAdminOrderByReference:", error.message);
    return null;
  }
  return data ? mapOrderRow(data) : null;
}

export async function setOrderStatus(
  supabase: SupabaseClient,
  reference: string,
  status: OrderStatus
): Promise<AdminOrder | null> {
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("reference", reference)
    .select()
    .maybeSingle();
  if (error) {
    console.error("setOrderStatus:", error.message);
    return null;
  }
  return data ? mapOrderRow(data) : null;
}

/** Customer-friendly status copy for the account area. */
export const CUSTOMER_STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; dot: string }
> = {
  pending_payment: { label: "Awaiting payment", color: "text-yellow-800", bg: "bg-yellow-100", dot: "bg-yellow-500" },
  confirmed: { label: "Payment received", color: "text-blue-800", bg: "bg-blue-100", dot: "bg-blue-500" },
  processing: { label: "Preparing your order", color: "text-purple-800", bg: "bg-purple-100", dot: "bg-purple-500" },
  shipped: { label: "Shipped", color: "text-indigo-800", bg: "bg-indigo-100", dot: "bg-indigo-500" },
  delivered: { label: "Delivered", color: "text-green-800", bg: "bg-green-100", dot: "bg-green-500" },
  cancelled: { label: "Cancelled", color: "text-red-800", bg: "bg-red-100", dot: "bg-red-500" },
};
