"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { formatPrice } from "@/lib/utils";
import { PremiumButton } from "@/components/ui/premium-button";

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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<string>("");

  useEffect(() => {
    const saved = localStorage.getItem("orominda-orders");
    if (saved) {
      setOrders(JSON.parse(saved).sort((a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    }
  }, []);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.reference.toLowerCase().includes(search.toLowerCase()) ||
      order.shipping.fullName.toLowerCase().includes(search.toLowerCase()) ||
      order.paymentReference.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (reference: string, newStatus: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.reference === reference ? { ...o, status: newStatus } : o))
    );
    // Persist to localStorage
    const updated = orders.map((o) => (o.reference === reference ? { ...o, status: newStatus } : o));
    localStorage.setItem("orominda-orders", JSON.stringify(updated));
    setEditingId(null);
  };

  const startEdit = (order: Order) => {
    setEditingId(order.reference);
    setEditStatus(order.status);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground mt-1">Manage customer orders and fulfillment</p>
        </div>
      </div>

      {/* Filters */}
      <PremiumCard variant="elevated">
        <PremiumCardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search orders..."
                className="w-full pl-10 pr-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent bg-background min-w-[180px]"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </PremiumCardContent>
      </PremiumCard>

      {/* Orders Table */}
      <PremiumCard variant="elevated">
        <PremiumCardContent className="pt-0">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-16">
              <svg className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="text-muted-foreground text-lg">No orders found</p>
              <p className="text-sm text-muted-foreground mt-1">
                {search || statusFilter !== "all" ? "Try adjusting your filters" : "Orders will appear here when customers make purchases"}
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
                    <th className="pb-3 px-4 font-medium">Payment</th>
                    <th className="pb-3 px-4 font-medium">Total</th>
                    <th className="pb-3 px-4 font-medium">Status</th>
                    <th className="pb-3 px-4 font-medium">Date</th>
                    <th className="pb-3 px-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredOrders.map((order) => {
                    const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending_payment;
                    const isEditing = editingId === order.reference;

                    return (
                      <tr key={order.reference} className="hover:bg-muted/50">
                        <td className="py-4 px-4">
                          <Link href={`/admin/orders/${order.reference}`} className="font-mono font-medium text-foreground hover:text-primary">
                            {order.reference}
                          </Link>
                          <p className="text-xs text-muted-foreground">{order.paymentReference}</p>
                        </td>
                        <td className="py-4 px-4">
                          <Link href={`/admin/orders/${order.reference}`} className="font-medium text-foreground hover:text-primary">
                            {order.shipping.fullName}
                          </Link>
                          <p className="text-sm text-muted-foreground">{order.shipping.phone}</p>
                          <p className="text-xs text-muted-foreground">{order.shipping.city}, {order.shipping.province}</p>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-foreground">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</p>
                          <p className="text-xs text-muted-foreground max-w-xs truncate">{order.items.map(i => `${i.productName} (${i.quantity})`).join(", ")}</p>
                        </td>
                        <td className="py-4 px-4">
                          <span className="capitalize text-sm">{order.paymentMethod.replace("_", " ")}</span>
                        </td>
                        <td className="py-4 px-4 font-medium text-foreground">
                          {formatPrice(order.total)}
                        </td>
                        <td className="py-4 px-4">
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <select
                                value={editStatus}
                                onChange={(e) => setEditStatus(e.target.value)}
                                className="px-2 py-1 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                              >
                                {STATUS_OPTIONS.map((s) => (
                                  <option key={s.value} value={s.value}>{s.label}</option>
                                ))}
                              </select>
                              <PremiumButton size="sm" variant="default" onClick={() => handleStatusChange(order.reference, editStatus)}>
                                Save
                              </PremiumButton>
                              <button
                                onClick={() => setEditingId(null)}
                                className="p-2 text-muted-foreground hover:text-destructive"
                                aria-label="Cancel"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                                {statusConfig.label}
                              </span>
                              <button
                                onClick={() => startEdit(order)}
                                className="ml-2 text-xs text-primary hover:underline"
                              >
                                Change
                              </button>
                            </>
                          )}
                        </td>
                        <td className="py-4 px-4 text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </td>
                        <td className="py-4 px-4">
                          <Link
                            href={`/admin/orders/${order.reference}`}
                            className="text-sm text-primary hover:underline font-medium"
                          >
                            View Details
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
