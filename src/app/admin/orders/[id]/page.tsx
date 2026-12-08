"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { PremiumButton } from "@/components/ui/premium-button";
import { useSupabase } from "@/lib/supabase/provider";
import { useToast } from "@/components/ui/toast";
import {
  fetchAdminOrderByReference,
  setOrderStatus,
  STATUS_CONFIG,
  STATUS_OPTIONS,
  PAYMENT_STATUS_CONFIG,
  type AdminOrder,
  type OrderStatus,
} from "@/lib/admin-orders";
import { formatPrice } from "@/lib/utils";

export default function AdminOrderDetailPage() {
  const params = useParams();
  const reference = params.id as string;
  const { supabase, user, loading: authLoading, configured } = useSupabase();
  const { toast } = useToast();
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !configured) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      const row = await fetchAdminOrderByReference(supabase, reference);
      if (!cancelled) {
        setOrder(row);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, user, authLoading, configured, reference]);

  const handleStatusChange = async (next: OrderStatus) => {
    if (!order || !user) return;
    setSaving(true);
    const updated = await setOrderStatus(supabase, order.reference, next);
    setSaving(false);
    if (updated) {
      setOrder(updated);
      toast({ title: "Status updated", description: `${updated.reference} → ${STATUS_CONFIG[updated.status].label}` });
      // Customer status email (no-op until SMTP is configured)
      (async () => {
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          const token = sessionData.session?.access_token;
          if (!token) return;
          await fetch("/api/notify/status-changed", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ reference: order.reference }),
          });
        } catch {
          /* ignore */
        }
      })();
    } else {
      toast({
        title: "Could not update status",
        description: "Your account may not have admin access (profiles.is_admin).",
        variant: "error",
      });
    }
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
        <p className="text-muted-foreground mb-6">
          <span className="font-mono">{reference}</span> either doesn't exist or your
          account doesn't have admin access.
        </p>
        <Link href="/admin/orders">
          <PremiumButton variant="outline">Back to Orders</PremiumButton>
        </Link>
      </div>
    );
  }

  const sc = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending_payment;
  const pc = PAYMENT_STATUS_CONFIG[order.paymentStatus] ?? PAYMENT_STATUS_CONFIG.pending;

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
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${sc.bg} ${sc.color}`}>
            {sc.label}
          </span>
          <select
            value={order.status}
            onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
            disabled={saving}
            className="px-3 py-2 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
            aria-label="Change order status"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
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
                      <p className="text-sm text-muted-foreground">
                        Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                      </p>
                    </div>
                    <p className="font-bold text-foreground self-center">{formatPrice(item.totalPrice)}</p>
                  </div>
                ))}
              </div>
            </PremiumCardContent>
          </PremiumCard>

          <PremiumCard variant="elevated">
            <PremiumCardHeader>
              <h2 className="font-display text-xl font-bold text-foreground">Payment Information</h2>
            </PremiumCardHeader>
            <PremiumCardContent className="pt-0 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Payment Method</p>
                  <p className="font-medium text-foreground capitalize">
                    {order.paymentMethod.replace("_", " ")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Reference</p>
                  <p className="font-mono font-medium text-foreground">{order.paymentReference}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Status</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${pc.bg} ${pc.color}`}>
                    {pc.label}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Order Date</p>
                  <p className="font-medium text-foreground">
                    {new Date(order.createdAt).toLocaleDateString("en-PH", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              {order.paymentMethod === "bank_transfer" && order.paymentStatus === "pending" && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <h4 className="font-medium text-blue-800 mb-1">Action needed</h4>
                  <p className="text-sm text-blue-700">
                    Verify the customer's bank transfer proof, then set the status to
                    Confirmed once payment is received.
                  </p>
                </div>
              )}
            </PremiumCardContent>
          </PremiumCard>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <PremiumCard variant="elevated">
            <PremiumCardHeader>
              <h2 className="font-display text-xl font-bold text-foreground">Customer</h2>
            </PremiumCardHeader>
            <PremiumCardContent className="pt-0">
              <div className="space-y-3">
                <p className="font-medium text-foreground text-lg">{order.customerName}</p>
                <p className="text-muted-foreground">{order.customerPhone}</p>
                <p className="text-muted-foreground break-all">{order.customerEmail}</p>
              </div>
            </PremiumCardContent>
          </PremiumCard>

          <PremiumCard variant="elevated">
            <PremiumCardHeader>
              <h2 className="font-display text-xl font-bold text-foreground">Shipping Address</h2>
            </PremiumCardHeader>
            <PremiumCardContent className="pt-0">
              <div className="space-y-3">
                <div className="whitespace-pre-line text-muted-foreground">
                  {order.shippingAddress.address}
                  {order.shippingAddress.city && `, ${order.shippingAddress.city}`}
                  {order.shippingAddress.province && `, ${order.shippingAddress.province}`}
                  {order.shippingAddress.zipCode ? ` ${order.shippingAddress.zipCode}` : ""}
                </div>
                {order.shippingAddress.notes && (
                  <div className="pt-3 border-t border-border">
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">Notes:</strong> {order.shippingAddress.notes}
                    </p>
                  </div>
                )}
              </div>
            </PremiumCardContent>
          </PremiumCard>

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
                <p className="font-medium text-foreground">
                  {order.courier.fee === 0 ? "FREE" : formatPrice(order.courier.fee)}
                </p>
              </div>
            </PremiumCardContent>
          </PremiumCard>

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
