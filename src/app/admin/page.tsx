"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { useSupabase } from "@/lib/supabase/provider";
import {
  fetchAdminOrders,
  STATUS_CONFIG,
  PAYMENT_STATUS_CONFIG,
  type AdminOrder,
} from "@/lib/admin-orders";
import { formatPrice } from "@/lib/utils";

export default function AdminDashboard() {
  const { supabase, user, loading: authLoading, configured } = useSupabase();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !configured) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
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

  const active = orders.filter((o) => o.status !== "cancelled");
  const stats = {
    totalOrders: orders.length,
    totalRevenue: active.reduce((sum, o) => sum + o.total, 0),
    pendingOrders: orders.filter((o) => o.status === "pending_payment").length,
    deliveredOrders: orders.filter((o) => o.status === "delivered").length,
  };
  const recentOrders = orders.slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/20 text-sm text-destructive">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Live order data from Supabase</p>
        </div>
        <Link href="/admin/orders">
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors">
            View All Orders
          </button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Orders", value: String(stats.totalOrders), icon: "cart" },
          { label: "Revenue (active)", value: formatPrice(stats.totalRevenue), icon: "money" },
          { label: "Pending Payment", value: String(stats.pendingOrders), icon: "clock" },
          { label: "Delivered", value: String(stats.deliveredOrders), icon: "check" },
        ].map((s) => (
          <PremiumCard key={s.label} variant="elevated">
            <PremiumCardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="font-display text-3xl font-bold text-foreground mt-1">{s.value}</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  {s.icon === "cart" && (
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  )}
                  {s.icon === "money" && (
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  {s.icon === "clock" && (
                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  {s.icon === "check" && (
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
            </PremiumCardContent>
          </PremiumCard>
        ))}
      </div>

      {/* Recent orders */}
      <PremiumCard variant="elevated">
        <PremiumCardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-foreground">Recent Orders</h2>
          <Link href="/admin/orders" className="text-sm text-primary hover:underline font-medium">
            View All →
          </Link>
        </PremiumCardHeader>
        <PremiumCardContent className="pt-0">
          {recentOrders.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="text-muted-foreground">No orders yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Orders appear here the moment customers check out. If you expected to see
                existing orders, your account may not have admin access yet
                (<code className="text-foreground">profiles.is_admin</code>).
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-left text-sm text-muted-foreground">
                    <th className="pb-3 px-4 font-medium">Order</th>
                    <th className="pb-3 px-4 font-medium">Customer</th>
                    <th className="pb-3 px-4 font-medium">Items</th>
                    <th className="pb-3 px-4 font-medium">Total</th>
                    <th className="pb-3 px-4 font-medium">Status</th>
                    <th className="pb-3 px-4 font-medium">Date</th>
                    <th className="pb-3 px-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentOrders.map((order) => {
                    const sc = STATUS_CONFIG[order.status];
                    return (
                      <tr key={order.id} className="hover:bg-muted/50">
                        <td className="py-4 px-4">
                          <p className="font-mono font-medium text-foreground">{order.reference}</p>
                          <p className="text-xs text-muted-foreground">{order.paymentReference}</p>
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-medium text-foreground">{order.customerName}</p>
                          <p className="text-sm text-muted-foreground">{order.customerPhone}</p>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-foreground">
                            {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                          </p>
                          <p className="text-xs text-muted-foreground max-w-xs truncate">
                            {order.items.map((i) => i.productName).join(", ")}
                          </p>
                        </td>
                        <td className="py-4 px-4 font-medium text-foreground">{formatPrice(order.total)}</td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${sc.bg} ${sc.color}`}>
                            {sc.label}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}
                        </td>
                        <td className="py-4 px-4">
                          <Link href={`/admin/orders/${order.reference}`} className="text-sm text-primary hover:underline font-medium">
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </PremiumCardContent>
      </PremiumCard>
    </div>
  );
}
