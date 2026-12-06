"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { formatPrice } from "@/lib/utils";

interface Order {
  reference: string;
  paymentReference: string;
  items: Array<{
    productName: string;
    quantity: number;
    totalPrice: number;
  }>;
  shipping: {
    fullName: string;
    phone: string;
    city: string;
    province: string;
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

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
  });

  useEffect(() => {
    const saved = localStorage.getItem("orominda-orders");
    if (saved) {
      const parsed = JSON.parse(saved);
      setOrders(parsed);
      setStats({
        totalOrders: parsed.length,
        totalRevenue: parsed.reduce((sum: number, o: Order) => sum + o.total, 0),
        pendingOrders: parsed.filter((o: Order) => o.status === "pending_payment").length,
        deliveredOrders: parsed.filter((o: Order) => o.status === "delivered").length,
      });
    }
  }, []);

  const recentOrders = orders.slice(-5).reverse();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your herbal wellness store</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/orders">
            <button className="px-4 py-2 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors">
              View All Orders
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <PremiumCard variant="elevated">
          <PremiumCardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                <p className="font-display text-3xl font-bold text-foreground mt-1">{stats.totalOrders}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
            </div>
          </PremiumCardContent>
        </PremiumCard>

        <PremiumCard variant="elevated">
          <PremiumCardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="font-display text-3xl font-bold text-foreground mt-1">
                  {formatPrice(stats.totalRevenue)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </PremiumCardContent>
        </PremiumCard>

        <PremiumCard variant="elevated">
          <PremiumCardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Orders</p>
                <p className="font-display text-3xl font-bold text-foreground mt-1">{stats.pendingOrders}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </PremiumCardContent>
        </PremiumCard>

        <PremiumCard variant="elevated">
          <PremiumCardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Delivered</p>
                <p className="font-display text-3xl font-bold text-foreground mt-1">{stats.deliveredOrders}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </PremiumCardContent>
        </PremiumCard>
      </div>

      {/* Recent Orders */}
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
              <p className="text-sm text-muted-foreground mt-1">Orders will appear here when customers make purchases</p>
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
                    const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending_payment;
                    return (
                      <tr key={order.reference} className="hover:bg-muted/50">
                        <td className="py-4 px-4">
                          <p className="font-mono font-medium text-foreground">{order.reference}</p>
                          <p className="text-xs text-muted-foreground">{order.paymentReference}</p>
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-medium text-foreground">{order.shipping.fullName}</p>
                          <p className="text-sm text-muted-foreground">{order.shipping.city}, {order.shipping.province}</p>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-foreground">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</p>
                          <p className="text-xs text-muted-foreground">{order.items.map(i => i.productName).join(", ")}</p>
                        </td>
                        <td className="py-4 px-4 font-medium text-foreground">
                          {formatPrice(order.total)}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}
                        </td>
                        <td className="py-4 px-4">
                          <Link
                            href={`/admin/orders/${order.reference}`}
                            className="text-sm text-primary hover:underline font-medium"
                          >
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
