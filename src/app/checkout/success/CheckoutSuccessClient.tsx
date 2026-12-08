"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { PremiumButton } from "@/components/ui/premium-button";
import { formatPrice } from "@/lib/utils";
import { useSupabase } from "@/lib/supabase/provider";
import { fetchAdminOrderByReference, type AdminOrder } from "@/lib/admin-orders";

export default function CheckoutSuccessClient() {
  const searchParams = useSearchParams();
  const orderRef = searchParams.get("ref");
  const { supabase, user, loading: authLoading, configured } = useSupabase();
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!orderRef || !user || !configured) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const row = await fetchAdminOrderByReference(supabase, orderRef);
      if (!cancelled) {
        setOrder(row);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, user, authLoading, configured, orderRef]);

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="font-display text-4xl font-bold text-foreground mb-4">Order Confirmed!</h1>
          <p className="text-lg text-muted-foreground">
            Thank you for your order. We'll process it right away.
          </p>
        </div>

        {order && (
          <div className="bg-card border border-border rounded-2xl p-6 mb-8 text-left">
            <h2 className="font-display text-xl font-bold text-foreground mb-4">Order Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Order Reference</span>
                <span className="font-mono font-bold text-foreground">{order.reference}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Payment Reference</span>
                <span className="font-mono font-bold text-foreground">{order.paymentReference}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="font-medium text-foreground capitalize">
                  {order.paymentMethod.replace("_", " ")}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Delivery</span>
                <span className="font-medium text-foreground">{order.courier.name}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>

            {order.paymentMethod === "bank_transfer" && (
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <h4 className="font-medium text-blue-800 mb-2">Next Steps for Bank Transfer</h4>
                <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                  <li>Your transfer proof has been received</li>
                  <li>Our team will verify within 24 hours</li>
                  <li>You'll receive SMS/email confirmation once verified</li>
                  <li>Order will be shipped after verification</li>
                </ol>
              </div>
            )}

            {order.paymentMethod === "cod" && (
              <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-xl">
                <h4 className="font-medium text-orange-800 mb-2">Cash on Delivery Reminder</h4>
                <p className="text-sm text-orange-700">
                  Please prepare the exact amount ({formatPrice(order.total)}) for the courier.
                  Couriers may not have change for large bills.
                </p>
              </div>
            )}
          </div>
        )}

        <div className="space-y-4">
          <Link href="/shop">
            <PremiumButton size="lg" variant="default" className="w-full">
              Continue Shopping
            </PremiumButton>
          </Link>
        </div>

        <p className="mt-8 text-sm text-muted-foreground">
          A confirmation has been sent to your email and phone.
          For questions, contact us at happyfarmers2013@gmail.com
        </p>
      </div>
    </main>
  );
}
