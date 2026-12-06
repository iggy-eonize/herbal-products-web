"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { PremiumButton } from "@/components/ui/premium-button";
import { formatPrice } from "@/lib/utils";

interface Order {
  reference: string;
  paymentReference: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
  shipping: {
    fullName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    province: string;
    zipCode: string;
    notes: string;
  };
  courier: { name: string; fee: number };
  paymentMethod: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  status: string;
  createdAt: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending_payment: { label: "Pending Payment", color: "text-yellow-700", bg: "bg-yellow-100" },
  confirmed: { label: "Confirmed", color: "text-blue-700", bg: "bg-blue-100" },
  processing: { label: "Processing", color: "text-purple-700", bg: "bg-purple-100" },
  shipped: { label: "Shipped", color: "text-indigo-700", bg: "bg-indigo-100" },
  delivered: { label: "Delivered", color: "text-green-700", bg: "bg-green-100" },
  cancelled: { label: "Cancelled", color: "text-red-700", bg: "bg-red-100" },
};

const STATUS_OPTIONS = [
  { value: "pending_payment", label: "Pending Payment" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AdminOrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("orominda-orders");
    if (saved) {
      const orders = JSON.parse(saved);
      const found = orders.find((o: Order) => o.reference === orderId);
      setOrder(found || null);
    }
    setLoading(false);
  }, [orderId]);

  const handleStatusChange = async (newStatus: string) => {
    if (!order) return;
    setUpdating(true);
    const updated = { ...order, status: newStatus };
    setOrder(updated);

    const saved = localStorage.getItem("orominda-orders");
    if (saved) {
      const orders = JSON.parse(saved);
      const updatedOrders = orders.map((o: Order) => (o.reference === orderId ? updated : o));
      localStorage.setItem("orominda-orders", JSON.stringify(updatedOrders));
    }
    setUpdating(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-16">
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">Order Not Found</h1>
        <Link href="/admin/orders">
          <PremiumButton variant="outline">Back to Orders</PremiumButton>
        </Link>
      </div>
    );
  }

  const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending_payment;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/orders" className="p-2 rounded-lg hover:bg-muted transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Order Details</h1>
            <p className="text-muted-foreground">{order.reference}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.bg} ${statusConfig.color}`}>
            {statusConfig.label}
          </span>
          <select
            value={order.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={updating}
            className="px-3 py-2 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column - Order Items & Summary */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <PremiumCard variant="elevated">
            <PremiumCardHeader>
              <h2 className="font-display text-xl font-bold text-foreground">Order Items</h2>
            </PremiumCardHeader>
            <PremiumCardContent className="pt-0">
              <div className="divide-y divide-border">
                {order.items.map((item, index) => (
                  <div key={index} className="py-4 flex gap-4">
                    <div className="w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-muted/50 to-muted/30 flex items-center justify-center">
                      <span className="text-3xl">🌿</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{item.productName}</p>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity} × {formatPrice(item.unitPrice)}</p>
                    </div>
                    <p className="font-bold text-foreground self-center">{formatPrice(item.totalPrice)}</p>
                  </div>
                ))}
              </div>
            </PremiumCardContent>
          </PremiumCard>

          {/* Payment Info */}
          <PremiumCard variant="elevated">
            <PremiumCardHeader>
              <h2 className="font-display text-xl font-bold text-foreground">Payment Information</h2>
            </PremiumCardHeader>
            <PremiumCardContent className="pt-0 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Payment Method</p>
                  <p className="font-medium text-foreground capitalize">{order.paymentMethod.replace("_", " ")}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Reference</p>
                  <p className="font-mono font-medium text-foreground">{order.paymentReference}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Status</p>
                  <p className="font-medium text-foreground">
                    {order.status === "pending_payment" ? "Pending" : "Completed"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Order Date</p>
                  <p className="font-medium text-foreground">
                    {new Date(order.createdAt).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>

              {order.paymentMethod === "bank_transfer" && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <h4 className="font-medium text-blue-800 mb-2">Bank Transfer Details</h4>
                  <p className="text-sm text-blue-700">
                    Customer should have uploaded proof of transfer. Verify payment before updating status to Confirmed.
                  </p>
                </div>
              )}
            </PremiumCardContent>
          </PremiumCard>
        </div>

        {/* Right Column - Shipping & Summary */}
        <div className="space-y-6">
          {/* Shipping Address */}
          <PremiumCard variant="elevated">
            <PremiumCardHeader>
              <h2 className="font-display text-xl font-bold text-foreground">Shipping Address</h2>
            </PremiumCardHeader>
            <PremiumCardContent className="pt-0">
              <div className="space-y-3">
                <p className="font-medium text-foreground text-lg">{order.shipping.fullName}</p>
                <p className="text-muted-foreground">{order.shipping.phone}</p>
                <p className="text-muted-foreground">{order.shipping.email}</p>
                <div className="whitespace-pre-line text-muted-foreground">
                  {order.shipping.address}
                  {order.shipping.city}, {order.shipping.province} {order.shipping.zipCode}
                </div>
                {order.shipping.notes && (
                  <div className="pt-3 border-t border-border">
                    <p className="text-sm text-muted-foreground"><strong>Notes:</strong> {order.shipping.notes}</p>
                  </div>
                )}
              </div>
            </PremiumCardContent>
          </PremiumCard>

          {/* Courier Info */}
          <PremiumCard variant="elevated">
            <PremiumCardHeader>
              <h2 className="font-display text-xl font-bold text-foreground">Delivery</h2>
            </PremiumCardHeader>
            <PremiumCardContent className="pt-0 space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Courier</p>
                <p className="font-medium text-foreground">{order.courier.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Shipping Fee</p>
                <p className="font-medium text-foreground">{order.courier.fee === 0 ? "FREE" : formatPrice(order.courier.fee)}</p>
              </div>
            </PremiumCardContent>
          </PremiumCard>

          {/* Order Summary */}
          <PremiumCard variant="elevated">
            <PremiumCardHeader>
              <h2 className="font-display text-xl font-bold text-foreground">Order Summary</h2>
            </PremiumCardHeader>
            <PremiumCardContent className="pt-0 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span>{order.courier.fee === 0 ? "FREE" : formatPrice(order.courier.fee)}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </PremiumCardContent>
          </PremiumCard>
        </div>
      </div>
    </div>
  );
}
