"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { PremiumButton } from "@/components/ui/premium-button";
import { useSupabase } from "@/lib/supabase/provider";

export default function LoginClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { supabase, configured } = useSupabase();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const redirect = searchParams.get("redirect") || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      if (!configured || !supabase?.auth?.signInWithPassword) {
        setError(
          "Authentication is not connected yet. Supabase keys need to be configured before accounts can be used."
        );
        return;
      }

      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(redirect);
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;
        if (data.session) {
          router.push(redirect);
          router.refresh();
        } else {
          setNotice(
            "Account created! Check your email to confirm your address, then sign in."
          );
          setMode("signin");
        }
      }
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent bg-background";

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="inline-flex w-14 h-14 rounded-2xl bg-primary text-primary-foreground items-center justify-center shadow-lg shadow-primary/25 mb-4">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l7-7 3 3-7 7-3-3z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
            </svg>
          </span>
          <h1 className="font-display text-3xl font-bold text-foreground">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {mode === "signin"
              ? "Sign in to manage your cart and orders"
              : "Join to shop Catanduanes herbal wellness"}
          </p>
        </div>

        <div className="bg-card border border-border rounded-2xl shadow-xl p-6 sm:p-8">
          {/* Mode toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-muted rounded-xl mb-6" role="tablist">
            <button
              role="tab"
              aria-selected={mode === "signin"}
              onClick={() => {
                setMode("signin");
                setError(null);
                setNotice(null);
              }}
              className={`py-2 rounded-lg text-sm font-medium transition-all ${
                mode === "signin"
                  ? "bg-card text-foreground shadow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign in
            </button>
            <button
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => {
                setMode("signup");
                setError(null);
                setNotice(null);
              }}
              className={`py-2 rounded-lg text-sm font-medium transition-all ${
                mode === "signup"
                  ? "bg-card text-foreground shadow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign up
            </button>
          </div>

          {notice && (
            <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-sm text-green-800">
              {notice}
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-destructive/5 border border-destructive/20 text-sm text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-foreground mb-2">
                  Full name
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                  placeholder="Juan Dela Cruz"
                  autoComplete="name"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={inputClass}
                placeholder="you@email.com"
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className={inputClass}
                placeholder="••••••••"
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
              />
              {mode === "signup" && (
                <p className="text-xs text-muted-foreground mt-1.5">At least 6 characters</p>
              )}
            </div>

            <PremiumButton type="submit" size="lg" className="w-full" loading={loading}>
              {mode === "signin" ? "Sign in" : "Create account"}
            </PremiumButton>
          </form>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Just browsing?{" "}
          <Link href="/shop" className="text-primary font-medium hover:underline">
            Continue to the shop
          </Link>
        </p>
      </div>
    </main>
  );
}
