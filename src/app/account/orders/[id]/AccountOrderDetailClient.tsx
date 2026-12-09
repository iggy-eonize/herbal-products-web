"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { PremiumButton } from "@/components/ui/premium-button";
import { useSupabase } from "@/lib/supabase/provider";
import { fetchAdminOrderByReference, CUSTOMER_STATUS_CONFIG, type AdminOrder } from "@/lib/admin-orders";
import { formatPrice, cn } from "@/lib/utils";

const TIMELINE: { key: string; label: string; reached: (s: AdminOrder["status"]) => boolean }[] = [
  { key: "placed", label: "Order placed", reached: () => true },
  {
    key: "confirmed",
    label: "Payment confirmed",
    reached: (s) => ["confirmed", "processing", "shipped", "delivered"].includes(s),
  },
  { key: "shipped", label: "Shipped", reached: (s) => ["shipped", "delivered"].includes(s) },
  { key: "delivered", label: "Delivered", reached: (s) => s === "delivered" },
];

export default function AccountOrderDetailClient() {
  const params = useParams();
  const reference = params.id as string;
  const { supabase, user, loading: authLoading, configured } = useSupabase();
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !configured) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      // RLS: customers can only fetch their own orders.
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <main className="flex-1">
        <div className="container-main py-20 text-center">
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">Order not found</h1>
          <p className="text-muted-foreground mb-6">
            We couldn't find order <span className="font-mono">{reference}</span> in your history.
          </p>
          <Link href="/account/orders">
            <PremiumButton variant="outline">Back to My Orders</PremiumButton>
          </Link>
        </div>
      </main>
    );
  }

  const sc = CUSTOMER_STATUS_CONFIG[order.status] ?? CUSTOMER_STATUS_CONFIG.pending_payment;
  const currentStep = TIMELINE.findIndex((t) => !t.reached(order.status));

  return (
    <main className="flex-1">
      <section className="section-padding pt-10 pb-16">
        <div className="container-main">
          {/* Header */}
          <div className="max-w-3xl mx-auto">
            <Link href="/account/orders" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              My Orders
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">Order {order.reference}</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Placed {new Date(order.createdAt).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })}
                </p>
              </div>
              <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${sc.bg} ${sc.color}`}>
                <span className={`w-2 h-2 rounded-full ${sc.dot}`} />
                {sc.label}
              </span>
            </div>

            {/* Timeline */}
            {order.status === "cancelled" ? (
              <PremiumCard variant="outlined" className="mb-8">
                <PremiumCardContent className="pt-5 bg-red-50 border-red-100">
                  <h2 className="font-medium text-red-800 mb-1">Order cancelled</h2>
                  <p className="text-sm text-red-700">
                    {order.paymentStatus === "paid"
                      ? "You paid for this order — your refund will be processed within 3–5 business days."
                      : "This order was cancelled before payment."}
                  </p>
                </PremiumCardContent>
              </PremiumCard>
            ) : (
              <PremiumCard variant="elevated" className="mb-8">
                <PremiumCardContent className="pt-6">
                  <ol className="grid grid-cols-4">
                    {TIMELINE.map((step, i) => {
                      const done = step.reached(order.status);
                      const isCurrent = currentStep === i;
                      return (
                        <li key={step.key} className="relative text-center">
                          {i > 0 && (
                            <span
                              className={cn(
                                "absolute top-3.5 left-[-50%] right-[50%] h-0.5",
                                done ? "bg-primary" : "bg-border"
                              )}
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={cn(
                              "relative z-10 mx-auto flex items-center justify-center w-7 h-7 rounded-full border-2 text-xs font-bold",
                              done
                                ? "bg-primary border-primary text-primary-foreground"
                                : isCurrent
                                  ? "border-primary text-primary"
                                  : "border-border text-muted-foreground"
                            )}
                          >
                            {done ? "✓" : i + 1}
                          </span>
                          <span className={cn("block mt-2 text-xs", done || isCurrent ? "text-foreground font-medium" : "text-muted-foreground")}>
                            {step.label}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                  {order.status === "pending_payment" && (
                    <p className="mt-5 text-sm text-center text-yellow-800 bg-yellow-50 border border-yellow-200 rounded-xl py-2.5 px-4">
                      Waiting for your payment — we'll confirm as soon as it arrives.
                    </p>
                  )}
                </PremiumCardContent>
              </PremiumCard>
            )}

            <div className="grid gap-6">
              {/* Items */}
              <PremiumCard variant="elevated">
                <PremiumCardHeader>
                  <h2 className="font-display text-xl font-bold text-foreground">Items</h2>
                </PremiumCardHeader>
                <PremiumCardContent className="pt-0">
                  <div className="divide-y divide-border">
                    {order.items.map((item, index) => (
                      <div key={index} className="py-4 flex gap-4">
                        <div className="w-14 h-14 flex-shrink-0 rounded-xl bg-gradient-to-br from-muted/50 to-muted/30 flex items-center justify-center">
                          <span className="text-2xl">🌿</span>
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
                  <div className="border-t border-border pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatPrice(order.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping ({order.courier.name})</span>
                      <span>{order.courier.fee === 0 ? "FREE" : formatPrice(order.courier.fee)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                      <span>Total</span>
                      <span>{formatPrice(order.total)}</span>
                    </div>
                  </div>
                </PremiumCardContent>
              </PremiumCard>

              {/* Payment */}
              <PremiumCard variant="elevated">
                <PremiumCardHeader>
                  <h2 className="font-display text-xl font-bold text-foreground">Payment</h2>
                </PremiumCardHeader>
                <PremiumCardContent className="pt-0 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Method</span>
                    <span className="font-medium text-foreground capitalize">{order.paymentMethod.replace("_", " ")}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Payment reference</span>
                    <span className="font-mono text-foreground">{order.paymentReference}</span>
                  </div>
                  {order.paymentMethod === "bank_transfer" && order.paymentStatus === "pending" && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">
                      <p className="font-medium text-blue-800 mb-1">Awaiting your transfer</p>
                      Send your payment and upload nothing further — our team verifies transfers within 24 hours and
                      updates this page automatically.
                    </div>
                  )}
                  {order.paymentMethod === "cod" && order.status !== "cancelled" && (
                    <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl text-sm text-orange-700">
                      Have {formatPrice(order.total)} ready for the courier on delivery.
                    </div>
                  )}
                </PremiumCardContent>
              </PremiumCard>

              {/* Delivery */}
              <PremiumCard variant="elevated">
                <PremiumCardHeader>
                  <h2 className="font-display text-xl font-bold text-foreground">Delivery</h2>
                </PremiumCardHeader>
                <PremiumCardContent className="pt-0 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Courier</span>
                    <span className="font-medium text-foreground">{order.courier.name}</span>
                  </div>
                  <div className="text-sm">
                    <p className="text-muted-foreground mb-1">Shipping to</p>
                    <p className="text-foreground">{order.shippingAddress.fullName}</p>
                    <p className="text-muted-foreground">
                      {order.shippingAddress.address}
                      {order.shippingAddress.city && `, ${order.shippingAddress.city}`}
                      {order.shippingAddress.province && `, ${order.shippingAddress.province}`}
                      {order.shippingAddress.zipCode ? ` ${order.shippingAddress.zipCode}` : ""}
                    </p>
                  </div>
                  {order.notes && (
                    <p className="text-sm text-muted-foreground pt-2 border-t border-border">
                      <strong className="text-foreground">Delivery notes:</strong> {order.notes}
                    </p>
                  )}
                </PremiumCardContent>
              </PremiumCard>

              <div className="text-center pt-2">
                <Link href="/shop">
                  <PremiumButton variant="outline">Continue Shopping</PremiumButton>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
