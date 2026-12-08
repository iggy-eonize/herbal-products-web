"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { PremiumButton } from "@/components/ui/premium-button";
import { useSupabase } from "@/lib/supabase/provider";
import { useToast } from "@/components/ui/toast";
import {
  fetchAdminOrders,
  setOrderStatus,
  STATUS_CONFIG,
  STATUS_OPTIONS,
  PAYMENT_STATUS_CONFIG,
  type AdminOrder,
  type OrderStatus,
} from "@/lib/admin-orders";
import { formatPrice } from "@/lib/utils";

export default function AdminOrdersPage() {
  const { supabase, user, loading: authLoading, configured } = useSupabase();
  const { toast } = useToast();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>("pending_payment");
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !configured) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesSearch =
        q === "" ||
        o.reference.toLowerCase().includes(q) ||
        o.paymentReference.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const handleStatusSave = async (order: AdminOrder) => {
    if (!user) return;
    setSavingId(order.id);
    const updated = await setOrderStatus(supabase, order.reference, editStatus);
    setSavingId(null);
    if (updated) {
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
      toast({ title: "Order updated", description: `${order.reference} → ${STATUS_CONFIG[updated.status].label}` });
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
        title: "Could not update order",
        description: "Your account may not have admin access (profiles.is_admin).",
        variant: "error",
      });
    }
    setEditingId(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground mt-1">
            {orders.length} order{orders.length !== 1 ? "s" : ""} in Supabase
          </p>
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
                placeholder="Search by reference, customer, phone..."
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
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </PremiumCardContent>
      </PremiumCard>

      {/* Orders */}
      <PremiumCard variant="elevated">
        <PremiumCardContent className="pt-0">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <svg className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="text-muted-foreground text-lg">
                {orders.length === 0 ? "No orders yet" : "No orders match your filters"}
              </p>
              {orders.length === 0 && (
                <p className="text-sm text-muted-foreground mt-2">
                  New checkouts appear here instantly. If you placed test orders but see
                  nothing, your account needs admin access
                  (<code className="text-foreground">profiles.is_admin = true</code>).
                </p>
              )}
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
                  {filtered.map((order) => {
                    const sc = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending_payment;
                    const pc = PAYMENT_STATUS_CONFIG[order.paymentStatus] ?? PAYMENT_STATUS_CONFIG.pending;
                    const isEditing = editingId === order.id;

                    return (
                      <tr key={order.id} className="hover:bg-muted/50">
                        <td className="py-4 px-4">
                          <Link href={`/admin/orders/${order.reference}`} className="font-mono font-medium text-foreground hover:text-primary">
                            {order.reference}
                          </Link>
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
                            {order.items.map((i) => `${i.productName} (${i.quantity})`).join(", ")}
                          </p>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${pc.bg} ${pc.color}`}>
                            {pc.label}
                          </span>
                          <p className="text-xs text-muted-foreground mt-1 capitalize">
                            {order.paymentMethod.replace("_", " ")}
                          </p>
                        </td>
                        <td className="py-4 px-4 font-medium text-foreground">{formatPrice(order.total)}</td>
                        <td className="py-4 px-4">
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <select
                                value={editStatus}
                                onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                                className="px-2 py-1 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                              >
                                {STATUS_OPTIONS.map((s) => (
                                  <option key={s.value} value={s.value}>
                                    {s.label}
                                  </option>
                                ))}
                              </select>
                              <PremiumButton size="sm" variant="default" loading={savingId === order.id} onClick={() => handleStatusSave(order)}>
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
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${sc.bg} ${sc.color}`}>
                                {sc.label}
                              </span>
                              <button
                                onClick={() => {
                                  setEditingId(order.id);
                                  setEditStatus(order.status);
                                }}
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
                          <Link href={`/admin/orders/${order.reference}`} className="text-sm text-primary hover:underline font-medium">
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
