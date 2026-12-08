"use client";

import { useEffect, useState } from "react";
import { PremiumCard, PremiumCardContent } from "@/components/ui/premium-card";
import { useSupabase } from "@/lib/supabase/provider";
import { useToast } from "@/components/ui/toast";
import { formatPrice } from "@/lib/utils";

interface CustomerRow {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  is_admin: boolean;
  order_count: number;
  total_spent: number;
  joined_at: string;
}

export default function AdminCustomersPage() {
  const { supabase, user, loading: authLoading, configured } = useSupabase();
  const { toast } = useToast();
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !configured) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase.rpc("list_customers");
      if (!cancelled) {
        if (error) {
          toast({ title: "Could not load customers", description: error.message, variant: "error" });
        } else {
          setCustomers((data ?? []) as CustomerRow[]);
        }
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, user, authLoading, configured, toast]);

  const toggleAdmin = async (c: CustomerRow) => {
    if (!user) return;
    if (c.id === user.id) {
      toast({ title: "You cannot revoke your own admin access", variant: "error" });
      return;
    }
    setBusyId(c.id);
    const { error } = await supabase
      .from("profiles")
      .update({ is_admin: !c.is_admin })
      .eq("id", c.id);
    setBusyId(null);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "error" });
      return;
    }
    setCustomers((prev) =>
      prev.map((r) => (r.id === c.id ? { ...r, is_admin: !c.is_admin } : r))
    );
    toast({
      title: c.is_admin ? "Admin access revoked" : "Admin access granted",
      description: c.email ?? "",
    });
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
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Customers</h1>
        <p className="text-muted-foreground mt-1">
          {customers.length} account{customers.length !== 1 ? "s" : ""} · lifetime spend excludes cancelled orders
        </p>
      </div>

      <PremiumCard variant="elevated">
        <PremiumCardContent className="pt-0">
          {customers.length === 0 ? (
            <div className="text-center py-16">
              <svg className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <p className="text-muted-foreground text-lg">No customers yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Accounts appear here when customers sign up.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-left text-sm text-muted-foreground">
                    <th className="pb-3 px-4 font-medium">Customer</th>
                    <th className="pb-3 px-4 font-medium">Email</th>
                    <th className="pb-3 px-4 font-medium">Orders</th>
                    <th className="pb-3 px-4 font-medium">Lifetime Spend</th>
                    <th className="pb-3 px-4 font-medium">Joined</th>
                    <th className="pb-3 px-4 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-muted/50">
                      <td className="py-4 px-4">
                        <p className="font-medium text-foreground">{c.full_name || "—"}</p>
                        <p className="text-sm text-muted-foreground">{c.phone || ""}</p>
                      </td>
                      <td className="py-4 px-4 text-sm text-muted-foreground break-all">{c.email}</td>
                      <td className="py-4 px-4 font-medium text-foreground">{c.order_count}</td>
                      <td className="py-4 px-4 font-medium text-foreground">{formatPrice(Number(c.total_spent))}</td>
                      <td className="py-4 px-4 text-sm text-muted-foreground">
                        {new Date(c.joined_at).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                      <td className="py-4 px-4">
                        {c.id === user?.id ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                            You (admin)
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                c.is_admin ? "bg-purple-100 text-purple-800" : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {c.is_admin ? "Admin" : "Customer"}
                            </span>
                            <button
                              onClick={() => toggleAdmin(c)}
                              disabled={busyId === c.id}
                              className="text-xs text-primary hover:underline disabled:opacity-50"
                            >
                              {busyId === c.id ? "..." : c.is_admin ? "Revoke" : "Make admin"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PremiumCardContent>
      </PremiumCard>
    </div>
  );
}
