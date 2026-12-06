"use server";

import { createServerClientInstance } from "./server";
import { Order, CartItem } from "./types";
import { generateOrderReference, generatePaymentReference } from "@/lib/utils";

interface CreateOrderParams {
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: any;
  courier: any;
  paymentMethod: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  notes?: string;
}

export async function createOrder(params: CreateOrderParams): Promise<Order> {
  const supabase = createServerClientInstance();
  
  const reference = generateOrderReference();
  const paymentReference = generatePaymentReference();
  
  const orderData = {
    reference,
    payment_reference: paymentReference,
    user_id: params.userId,
    customer_name: params.customerName,
    customer_email: params.customerEmail,
    customer_phone: params.customerPhone,
    shipping_address: params.shippingAddress,
    courier: params.courier,
    payment_method: params.paymentMethod,
    payment_status: params.paymentMethod === "cod" ? "pending" : "pending",
    items: params.items.map(item => ({
      product_id: item.products?.id || item.product_id,
      product_name: item.products?.name,
      quantity: item.quantity,
      unit_price: item.products?.price,
      total_price: (item.products?.price || 0) * item.quantity,
    })),
    subtotal: params.subtotal,
    shipping_fee: params.shippingFee,
    total: params.total,
    status: "pending_payment",
    notes: params.notes,
  };

  const { data, error } = await supabase
    .from("orders")
    .insert(orderData)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getOrders(userId: string) {
  const supabase = createServerClientInstance();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching orders:", error);
    return [];
  }
  return data || [];
}

export async function getOrderByReference(reference: string) {
  const supabase = createServerClientInstance();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("reference", reference)
    .single();

  if (error) {
    console.error("Error fetching order:", error);
    return null;
  }
  return data;
}

export async function getAllOrders() {
  const supabase = createServerClientInstance();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching all orders:", error);
    return [];
  }
  return data || [];
}

export async function updateOrderStatus(reference: string, status: Order["status"]) {
  const supabase = createServerClientInstance();
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("reference", reference)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updatePaymentStatus(reference: string, paymentStatus: Order["payment_status"]) {
  const supabase = createServerClientInstance();
  const { data, error } = await supabase
    .from("orders")
    .update({ payment_status: paymentStatus })
    .eq("reference", reference)
    .select()
    .single();

  if (error) throw error;
  return data;
}
