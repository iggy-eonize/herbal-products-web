"use client";

import Link from "next/link";
import { useSupabase } from "@/lib/supabase/provider";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading: authLoading, configured } = useSupabase();

  let content: React.ReactNode;
  if (authLoading) {
    content = (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  } else if (!configured) {
    content = (
      <div className="max-w-md mx-auto text-center py-20">
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">Store backend not connected</h1>
        <p className="text-muted-foreground text-sm">
          Supabase environment variables are not configured on this deployment.
        </p>
      </div>
    );
  } else if (!user) {
    content = (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">Sign in to view your orders</h1>
        <p className="text-muted-foreground text-sm mb-6">
          Your order history, payment status, and delivery details live behind your account.
        </p>
        <Link
          href="/login?redirect=/account/orders"
          className="inline-flex items-center px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all"
        >
          Sign in
        </Link>
      </div>
    );
  } else {
    content = children;
  }

  return <div className="flex-1">{content}</div>;
}
