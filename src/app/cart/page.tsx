"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PremiumButton } from "@/components/ui/premium-button";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { useCart } from "@/lib/supabase/cart-context";
import { formatPrice } from "@/lib/utils";
import { useSupabase } from "@/lib/supabase/provider";

export const dynamic = "force-dynamic";

export default function CartPage() {
  const router = useRouter();
  const { items, loading, updateQuantity, removeItem, clearCart, subtotal, itemCount, refreshCart } = useCart();
  const { user } = useSupabase();
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  const discount = appliedCoupon ? subtotal * 0.1 : 0;
  const shipping = subtotal > 200000 ? 0 : 15000;
  const total = subtotal - discount + shipping;

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">🛒</div>
          <h1 className="font-display text-3xl font-bold text-foreground mb-4">
            Please Sign In
          </h1>
          <p className="text-muted-foreground mb-8">
            You need to be signed in to view and manage your cart.
          </p>
          <Link href="/login?redirect=/cart">
            <PremiumButton size="lg" variant="default">
              Sign In
            </PremiumButton>
          </Link>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">🛒</div>
          <h1 className="font-display text-3xl font-bold text-foreground mb-4">
            Your Cart is Empty
          </h1>
          <p className="text-muted-foreground mb-8">
            Looks like you haven't added any herbal wellness products yet.
          </p>
          <Link href="/shop">
            <PremiumButton size="lg" variant="default">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Start Shopping
            </PremiumButton>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1">
      <section className="section-padding pt-8">
        <div className="container-main">
          <div className="mb-8">
            <h1 className="font-display text-4xl font-bold text-foreground">
              Shopping Cart
            </h1>
            <p className="text-muted-foreground mt-1">
              {itemCount} item{itemCount !== 1 ? "s" : ""} in your cart
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <PremiumCard key={item.product.id} variant="elevated">
                  <div className="p-4 sm:p-6">
                    <div className="flex gap-4 sm:gap-6">
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-muted/50 to-muted/30">
                        <span className="absolute inset-0 flex items-center justify-center text-4xl">
                          {item.product.category === "oil" ? "🌿" : "🌱"}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-display text-lg font-bold text-foreground">
                              {item.product.name}
                            </h3>
                            <p className="text-sm text-muted-foreground italic">
                              {item.product.scientificName}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {item.product.dosage}
                            </p>
                          </div>
                          <button
                            onClick={() => removeItem(item.product.id)}
                            className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors flex-shrink-0"
                            aria-label={`Remove ${item.product.name}`}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-4">
                          <div className="flex items-center border border-border rounded-xl overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              disabled={item.quantity <= item.product.moq}
                              className="px-3 py-2 hover:bg-muted transition-colors disabled:opacity-50"
                              aria-label="Decrease quantity"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                              </svg>
                            </button>
                            <span className="px-4 py-2 text-center font-medium w-12">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              className="px-3 py-2 hover:bg-muted transition-colors"
                              aria-label="Increase quantity"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                              </svg>
                            </button>
                          </div>

                          <span className="font-display text-lg font-bold text-foreground ml-auto">
                            {formatPrice(item.product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </PremiumCard>
              ))}

              {/* Coupon Section */}
              <PremiumCard variant="outlined">
                <div className="p-4 sm:p-6">
                  <h3 className="font-display text-lg font-bold text-foreground mb-4">
                    Coupon Code
                  </h3>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Enter coupon code"
                      className="flex-1 px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                      disabled={!!appliedCoupon}
                    />
                    {appliedCoupon ? (
                      <PremiumButton variant="ghost" size="md" onClick={() => setAppliedCoupon(null)}>
                        Remove
                      </PremiumButton>
                    ) : (
                      <PremiumButton
                        variant="outline"
                        size="md"
                        onClick={() => couponCode && setAppliedCoupon(couponCode)}
                        disabled={!couponCode}
                      >
                        Apply
                      </PremiumButton>
                    )}
                  </div>
                  {appliedCoupon && (
                    <p className="mt-3 text-sm text-primary">
                      ✓ Coupon "{appliedCoupon}" applied! 10% discount added.
                    </p>
                  )}
                </div>
              </PremiumCard>

              {/* Continue Shopping */}
              <div className="text-center">
                <Link href="/shop">
                  <PremiumButton variant="ghost">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Continue Shopping
                  </PremiumButton>
                </Link>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <PremiumCard variant="elevated" className="sticky top-24">
                <PremiumCardHeader>
                  <h2 className="font-display text-xl font-bold text-foreground">
                    Order Summary
                  </h2>
                </PremiumCardHeader>
                <PremiumCardContent className="space-y-4">
                  <div className="space-y-3 border-t border-border pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal ({itemCount} items)</span>
                      <span className="font-medium">{formatPrice(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount ({appliedCoupon})</span>
                        <span>−{formatPrice(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium">
                        {shipping === 0 ? (
                          <span className="text-primary">FREE</span>
                        ) : (
                          formatPrice(shipping)
                        )}
                      </span>
                    </div>
                    {shipping > 0 && subtotal < 200000 && (
                      <p className="text-xs text-muted-foreground">
                        Add {formatPrice(200000 - subtotal)} more for free shipping!
                      </p>
                    )}
                  </div>

                  <div className="border-t border-border pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 text-center">
                      VAT included where applicable
                    </p>
                  </div>

                  <Link href="/checkout">
                    <PremiumButton size="lg" className="w-full" variant="default">
                      Proceed to Checkout
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </PremiumButton>
                  </Link>

                  <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-4 border-t border-border">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <span>Secure checkout</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground pt-4 border-t border-border">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <div className="font-medium text-primary">GCash</div>
                      <div className="text-[10px]">Maya</div>
                    </div>
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <div className="font-medium text-primary">Bank</div>
                      <div className="text-[10px]">Transfer</div>
                    </div>
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <div className="font-medium text-primary">Cash on</div>
                      <div className="text-[10px]">Delivery</div>
                    </div>
                  </div>
                </PremiumCardContent>
              </PremiumCard>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
