"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PremiumButton } from "@/components/ui/premium-button";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { useCart } from "@/lib/supabase/cart-context";
import { useSupabase } from "@/lib/supabase/provider";
import { formatPrice, generateOrderReference, generatePaymentReference } from "@/lib/utils";

const PAYMENT_METHODS = [
  {
    id: "gcash",
    name: "GCash",
    description: "Pay with your GCash wallet",
    icon: "💚",
    color: "bg-green-500",
  },
  {
    id: "maya",
    name: "Maya",
    description: "Pay with your Maya wallet",
    icon: "💜",
    color: "bg-purple-500",
  },
  {
    id: "bank_transfer",
    name: "Bank Transfer",
    description: "Transfer via BDO, BPI, Landbank, etc.",
    icon: "🏦",
    color: "bg-blue-500",
  },
  {
    id: "cod",
    name: "Cash on Delivery",
    description: "Pay when your order arrives",
    icon: "💵",
    color: "bg-orange-500",
  },
];

const COURIER_OPTIONS = [
  {
    id: "jnt",
    name: "J&T Express",
    description: "2-3 business days • Tracking included",
    fee: 12000,
  },
  {
    id: "flash",
    name: "Flash Express",
    description: "2-3 business days • Tracking included",
    fee: 12000,
  },
  {
    id: "lbc",
    name: "LBC Express",
    description: "3-5 business days • Tracking included",
    fee: 15000,
  },
  {
    id: "pickup",
    name: "Store Pickup (Baras, Catanduanes)",
    description: "Ready in 1 business day • No fee",
    fee: 0,
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { supabase, user } = useSupabase();
  const { items, subtotal, clearCart, loading: cartLoading } = useCart();
  const [step, setStep] = useState<"shipping" | "payment" | "review">("shipping");
  const [loading, setLoading] = useState(false);

  // Shipping form state
  const [shippingForm, setShippingForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    province: "",
    zipCode: "",
    notes: "",
    courierId: "jnt",
  });

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<string>("gcash");
  const [bankTransferProof, setBankTransferProof] = useState<File | null>(null);

  // Computed values
  const selectedCourier = COURIER_OPTIONS.find((c) => c.id === shippingForm.courierId);
  const shippingFee = selectedCourier?.fee || 12000;
  const total = subtotal + shippingFee;
  const orderRef = generateOrderReference();
  const paymentRef = generatePaymentReference();

  useEffect(() => {
    if (!user) {
      router.push("/login?redirect=/checkout");
    }
  }, [user, router]);

  useEffect(() => {
    if (!cartLoading && items.length === 0) {
      router.push("/cart");
    }
  }, [items.length, cartLoading, router]);

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("payment");
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("review");
  };

  const handlePlaceOrder = async () => {
    if (!user) return;
    setLoading(true);

    try {
      // Create order in Supabase
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          reference: orderRef,
          payment_reference: paymentRef,
          user_id: user.id,
          customer_name: shippingForm.fullName,
          customer_email: shippingForm.email,
          customer_phone: shippingForm.phone,
          shipping_address: shippingForm,
          courier: selectedCourier,
          payment_method: paymentMethod,
          payment_status: paymentMethod === "cod" ? "pending" : "pending",
          items: items.map((item) => ({
            product_id: item.product.id,
            product_name: item.product.name,
            quantity: item.quantity,
            unit_price: item.product.price,
            total_price: item.product.price * item.quantity,
          })),
          subtotal,
          shipping_fee: shippingFee,
          total,
          status: "pending_payment",
          notes: shippingForm.notes,
        })
        .select()
        .single();

      if (error) throw error;

      // Clear cart after successful order
      await clearCart();

      // Fire-and-forget transactional emails (no-op until SMTP is configured)
      (async () => {
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          const token = sessionData.session?.access_token;
          if (!token) return;
          await fetch("/api/notify/order-created", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ reference: orderRef }),
          });
        } catch {
          /* notification failures never block checkout */
        }
      })();

      setLoading(false);
      router.push(`/checkout/success?ref=${orderRef}`);
    } catch (error) {
      console.error("Order error:", error);
      alert("Failed to place order. Please try again.");
      setLoading(false);
    }
  };

  if (!user || cartLoading || items.length === 0) {
    return (
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  return (
    <main className="flex-1">
      {/* Progress Indicator */}
      <div className="bg-card border-b border-border sticky top-0 z-10">
        <div className="container-main px-4 py-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            {["shipping", "payment", "review"].map((s, i) => (
              <React.Fragment key={s}>
                <div className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                      ["shipping", "payment", "review"].indexOf(step) >= i
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {["shipping", "payment", "review"].indexOf(step) > i ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </div>
                  <span className={`ml-2 text-sm font-medium hidden sm:block ${
                    ["shipping", "payment", "review"].indexOf(step) >= i
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </span>
                </div>
                {i < 2 && (
                  <div
                    className={`hidden lg:block h-1 w-24 mx-2 transition-all ${
                      ["shipping", "payment", "review"].indexOf(step) > i
                        ? "bg-primary"
                        : "bg-border"
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <section className="section-padding pt-8">
        <div className="container-main">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h1 className="font-display text-3xl font-bold text-foreground">Checkout</h1>
              <p className="text-muted-foreground">Order #{orderRef}</p>
            </div>

            {/* Step 1: Shipping */}
            {step === "shipping" && (
              <form onSubmit={handleShippingSubmit} className="space-y-6">
                <PremiumCard variant="elevated">
                  <PremiumCardHeader>
                    <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                      <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Shipping Information
                    </h2>
                  </PremiumCardHeader>
                  <PremiumCardContent className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="fullName" className="block text-sm font-medium text-foreground mb-2">
                          Full Name *
                        </label>
                        <input
                          id="fullName"
                          type="text"
                          value={shippingForm.fullName}
                          onChange={(e) => setShippingForm({ ...shippingForm, fullName: e.target.value })}
                          required
                          className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                          placeholder="Juan Dela Cruz"
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                          Email Address *
                        </label>
                        <input
                          id="email"
                          type="email"
                          value={shippingForm.email}
                          onChange={(e) => setShippingForm({ ...shippingForm, email: e.target.value })}
                          required
                          className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                          placeholder="juan@email.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">
                        Phone Number *
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        value={shippingForm.phone}
                        onChange={(e) => setShippingForm({ ...shippingForm, phone: e.target.value })}
                        required
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                        placeholder="09XX XXX XXXX"
                      />
                    </div>

                    <div>
                      <label htmlFor="address" className="block text-sm font-medium text-foreground mb-2">
                        Complete Address *
                      </label>
                      <textarea
                        id="address"
                        value={shippingForm.address}
                        onChange={(e) => setShippingForm({ ...shippingForm, address: e.target.value })}
                        required
                        rows={3}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
                        placeholder="House/Building, Street, Barangay"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="city" className="block text-sm font-medium text-foreground mb-2">
                          City/Municipality *
                        </label>
                        <input
                          id="city"
                          type="text"
                          value={shippingForm.city}
                          onChange={(e) => setShippingForm({ ...shippingForm, city: e.target.value })}
                          required
                          className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label htmlFor="province" className="block text-sm font-medium text-foreground mb-2">
                          Province *
                        </label>
                        <input
                          id="province"
                          type="text"
                          value={shippingForm.province}
                          onChange={(e) => setShippingForm({ ...shippingForm, province: e.target.value })}
                          required
                          className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="zipCode" className="block text-sm font-medium text-foreground mb-2">
                        ZIP Code
                      </label>
                      <input
                        id="zipCode"
                        type="text"
                        value={shippingForm.zipCode}
                        onChange={(e) => setShippingForm({ ...shippingForm, zipCode: e.target.value })}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                        placeholder="1234"
                      />
                    </div>

                    <div>
                      <label htmlFor="notes" className="block text-sm font-medium text-foreground mb-2">
                        Delivery Notes (Optional)
                      </label>
                      <textarea
                        id="notes"
                        value={shippingForm.notes}
                        onChange={(e) => setShippingForm({ ...shippingForm, notes: e.target.value })}
                        rows={2}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
                        placeholder="Landmarks, gate codes, preferred delivery time..."
                      />
                    </div>
                  </PremiumCardContent>
                </PremiumCard>

                <PremiumCard variant="elevated">
                  <PremiumCardHeader>
                    <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                      <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      Delivery Method
                    </h2>
                  </PremiumCardHeader>
                  <PremiumCardContent>
                    <div className="space-y-3">
                      {COURIER_OPTIONS.map((courier) => (
                        <label
                          key={courier.id}
                          className={`flex items-start p-4 rounded-xl border-2 transition-all cursor-pointer ${
                            shippingForm.courierId === courier.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="courier"
                            value={courier.id}
                            checked={shippingForm.courierId === courier.id}
                            onChange={(e) => setShippingForm({ ...shippingForm, courierId: e.target.value })}
                            className="w-4 h-4 mt-0.5 mr-4 text-primary focus:ring-primary"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-foreground">{courier.name}</span>
                              <span className="font-bold text-foreground">
                                {courier.fee === 0 ? "FREE" : formatPrice(courier.fee)}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{courier.description}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </PremiumCardContent>
                </PremiumCard>

                <div className="flex justify-end">
                  <PremiumButton type="submit" size="lg" variant="default">
                    Continue to Payment
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </PremiumButton>
                </div>
              </form>
            )}

            {/* Step 2: Payment */}
            {step === "payment" && (
              <form onSubmit={handlePaymentSubmit} className="space-y-6">
                <PremiumCard variant="elevated">
                  <PremiumCardHeader>
                    <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                      <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      Payment Method
                    </h2>
                  </PremiumCardHeader>
                  <PremiumCardContent>
                    <div className="space-y-3">
                      {PAYMENT_METHODS.map((method) => (
                        <label
                          key={method.id}
                          className={`flex items-center p-4 rounded-xl border-2 transition-all cursor-pointer ${
                            paymentMethod === method.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            value={method.id}
                            checked={paymentMethod === method.id}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="w-5 h-5 text-primary focus:ring-primary"
                          />
                          <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-2xl mr-4 ${method.color}/10`}>
                            {method.icon}
                          </span>
                          <div className="flex-1">
                            <p className="font-medium text-foreground">{method.name}</p>
                            <p className="text-sm text-muted-foreground">{method.description}</p>
                          </div>
                        </label>
                      ))}
                    </div>

                    {paymentMethod === "bank_transfer" && (
                      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                        <h4 className="font-medium text-blue-800 mb-3 flex items-center gap-2">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Bank Transfer Instructions
                        </h4>
                        <div className="space-y-2 text-sm text-blue-700">
                          <p>1. Transfer to: <strong>BDO Account #00-123-456-789</strong> (Orominda Herbal Wellness)</p>
                          <p>2. Amount: <strong>{formatPrice(total)}</strong></p>
                          <p>3. Reference: <strong>{paymentRef}</strong></p>
                          <p>4. Upload proof of transfer below</p>
                        </div>
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-blue-800 mb-2">
                            Upload Transfer Proof (Screenshot/Photo)
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setBankTransferProof(e.target.files?.[0] || null)}
                            className="w-full px-4 py-3 border border-blue-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          {bankTransferProof && (
                            <p className="mt-2 text-sm text-green-700">
                              ✓ {bankTransferProof.name} uploaded
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {paymentMethod === "cod" && (
                      <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-xl">
                        <h4 className="font-medium text-orange-800 mb-2 flex items-center gap-2">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Cash on Delivery
                        </h4>
                        <p className="text-sm text-orange-700">
                          Pay in cash when your order is delivered. Available for orders up to ₱10,000.
                          Please prepare exact amount as couriers may not have change.
                        </p>
                      </div>
                    )}
                  </PremiumCardContent>
                </PremiumCard>

                <div className="flex gap-4">
                  <PremiumButton type="button" variant="outline" size="lg" onClick={() => setStep("shipping")}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                  </PremiumButton>
                  <PremiumButton type="submit" size="lg" variant="default" className="flex-1">
                    Continue to Review
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </PremiumButton>
                </div>
              </form>
            )}

            {/* Step 3: Review */}
            {step === "review" && (
              <div className="space-y-6">
                {/* Order Items Review */}
                <PremiumCard variant="elevated">
                  <PremiumCardHeader>
                    <h2 className="font-display text-xl font-bold text-foreground">Order Items</h2>
                  </PremiumCardHeader>
                  <PremiumCardContent className="space-y-4">
                    {items.map((item) => (
                      <div key={item.product.id} className="flex gap-4">
                        <div className="w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-muted/50 to-muted/30">
                          <span className="absolute inset-0 flex items-center justify-center text-2xl">
                            {item.product.category === "oil" ? "🌿" : "🌱"}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground">{item.product.name}</p>
                          <p className="text-sm text-muted-foreground">{item.product.dosage}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-foreground">Qty: {item.quantity}</p>
                          <p className="font-bold text-foreground">{formatPrice(item.product.price * item.quantity)}</p>
                        </div>
                      </div>
                    ))}
                  </PremiumCardContent>
                </PremiumCard>

                {/* Shipping Review */}
                <PremiumCard variant="elevated">
                  <PremiumCardHeader>
                    <h2 className="font-display text-xl font-bold text-foreground">Shipping Address</h2>
                  </PremiumCardHeader>
                  <PremiumCardContent>
                    <p className="font-medium text-foreground">{shippingForm.fullName}</p>
                    <p className="text-muted-foreground">{shippingForm.phone}</p>
                    <p className="text-muted-foreground">{shippingForm.email}</p>
                    <p className="text-muted-foreground mt-2 whitespace-pre-line">{shippingForm.address}, {shippingForm.city}, {shippingForm.province} {shippingForm.zipCode}</p>
                    {shippingForm.notes && <p className="text-sm text-muted-foreground mt-2">Notes: {shippingForm.notes}</p>}
                    <div className="mt-4 flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Delivery via:</span>
                      <span className="font-medium text-foreground">{selectedCourier?.name}</span>
                      <span className="text-muted-foreground">({selectedCourier?.fee === 0 ? "FREE" : formatPrice(selectedCourier?.fee || 0)})</span>
                    </div>
                  </PremiumCardContent>
                </PremiumCard>

                {/* Payment Review */}
                <PremiumCard variant="elevated">
                  <PremiumCardHeader>
                    <h2 className="font-display text-xl font-bold text-foreground">Payment Method</h2>
                  </PremiumCardHeader>
                  <PremiumCardContent>
                    const selectedPayment = PAYMENT_METHODS.find((m) => m.id === paymentMethod);
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{selectedPayment?.icon}</span>
                      <div>
                        <p className="font-medium text-foreground">{selectedPayment?.name}</p>
                        {paymentMethod === "bank_transfer" && (
                          <p className="text-sm text-muted-foreground">Reference: {paymentRef}</p>
                        )}
                      </div>
                    </div>
                  </PremiumCardContent>
                </PremiumCard>

                {/* Order Summary */}
                <PremiumCard variant="elevated">
                  <PremiumCardHeader>
                    <h2 className="font-display text-xl font-bold text-foreground">Order Summary</h2>
                  </PremiumCardHeader>
                  <PremiumCardContent className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping ({selectedCourier?.name})</span>
                      <span>{selectedCourier?.fee === 0 ? "FREE" : formatPrice(selectedCourier?.fee || 0)}</span>
                    </div>
                    <div className="border-t border-border pt-3 flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                  </PremiumCardContent>
                </PremiumCard>

                {/* Place Order */}
                <div className="flex gap-4">
                  <PremiumButton variant="outline" size="lg" onClick={() => setStep("payment")} className="flex-1">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                  </PremiumButton>
                  <PremiumButton
                    type="button"
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    size="lg"
                    variant="default"
                    className="flex-1"
                    loading={loading}
                  >
                    Place Order
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </PremiumButton>
                </div>

                <p className="text-center text-xs text-muted-foreground">
                  By placing your order, you agree to our
                  <Link href="/terms" className="underline hover:text-foreground">Terms & Conditions</Link>
                  and
                  <Link href="/privacy" className="underline hover:text-foreground">Privacy Policy</Link>.
                  No approved therapeutic claims.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
