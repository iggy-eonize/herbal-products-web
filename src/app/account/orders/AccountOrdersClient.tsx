"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PremiumCard, PremiumCardContent } from "@/components/ui/premium-card";
import { PremiumButton } from "@/components/ui/premium-button";
import { useSupabase } from "@/lib/supabase/provider";
import { fetchAdminOrders, CUSTOMER_STATUS_CONFIG, type AdminOrder } from "@/lib/admin-orders";
import { formatPrice } from "@/lib/utils";

export default function AccountOrdersClient() {
  const { supabase, user, loading: authLoading, configured } = useSupabase();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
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
      // RLS restricts this to the signed-in customer's own orders.
      const rows = await fetchAdminOrders(supabase);
      if (!cancelled) {
        setOrders(rows);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, user, authLoading, configured]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="flex-1">
      <section className="section-padding pt-12 pb-16">
        <div className="container-main">
          <div className="mb-8">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">My Orders</h1>
            <p className="text-muted-foreground mt-1">
              {orders.length} order{orders.length !== 1 ? "s" : ""} · {user?.email}
            </p>
          </div>

          {orders.length === 0 ? (
            <PremiumCard variant="elevated" className="text-center py-16 px-6">
              <div className="text-6xl mb-4">📦</div>
              <h2 className="font-display text-xl font-bold text-foreground mb-2">No orders yet</h2>
              <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
                When you place an order, you'll be able to track its payment and delivery status here.
              </p>
              <Link href="/shop">
                <PremiumButton size="lg" variant="default">
                  Browse Products
                </PremiumButton>
              </Link>
            </PremiumCard>
          ) : (
            <div className="space-y-4 max-w-3xl">
              {orders.map((order) => {
                const sc = CUSTOMER_STATUS_CONFIG[order.status] ?? CUSTOMER_STATUS_CONFIG.pending_payment;
                return (
                  <Link key={order.id} href={`/account/orders/${order.reference}`} className="block group">
                    <PremiumCard variant="elevated" hover>
                      <PremiumCardContent className="pt-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${sc.bg} ${sc.color}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                {sc.label}
                              </span>
                              {order.paymentStatus === "paid" && (
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Paid
                                </span>
                              )}
                            </div>
                            <p className="font-mono text-sm text-muted-foreground mt-2">{order.reference}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(order.createdAt).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })}
                              {" · "}
                              {order.items.reduce((sum, i) => sum + i.quantity, 0)} item
                              {order.items.reduce((sum, i) => sum + i.quantity, 0) !== 1 ? "s" : ""}
                              {" · "}
                              {order.courier.name}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-display text-xl font-bold text-foreground">{formatPrice(order.total)}</p>
                            <p className="text-xs text-muted-foreground capitalize mt-0.5">
                              {order.paymentMethod.replace("_", " ")}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                          <p className="text-sm text-muted-foreground truncate pr-4">
                            {order.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")}
                          </p>
                          <span className="text-sm font-medium text-primary group-hover:underline flex-shrink-0">
                            Details →
                          </span>
                        </div>
                      </PremiumCardContent>
                    </PremiumCard>
                  </Link>
                );
              })}

              <div className="text-center pt-4">
                <Link href="/shop">
                  <PremiumButton variant="outline">Continue Shopping</PremiumButton>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
