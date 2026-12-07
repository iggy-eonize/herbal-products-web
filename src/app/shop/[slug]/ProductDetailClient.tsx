"use client";

import { useState } from "react";
import Link from "next/link";
import { PremiumButton } from "@/components/ui/premium-button";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { products } from "@/lib/products";
import { type Product } from "@/lib/products";
import { formatPrice, cn } from "@/lib/utils";
import { useCart } from "@/lib/supabase/cart-context";
import { useSupabase } from "@/lib/supabase/provider";
import { useToast } from "@/components/ui/toast";

interface ProductDetailClientProps {
  product: Product;
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { user, configured } = useSupabase();
  const { addToCart, loading: cartLoading } = useCart();
  const { toast } = useToast();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(product.moq);
  const [addedToCart, setAddedToCart] = useState(false);

  const handleAddToCart = async () => {
    if (!configured) {
      toast({
        title: "Store backend not connected",
        description: "Supabase keys need to be configured before ordering.",
        variant: "error",
      });
      return;
    }
    if (!user) {
      toast({
        title: "Sign in to add items",
        description: "Create a free account to start your cart.",
        variant: "info",
        action: { label: "Sign in", href: `/login?redirect=/shop/${product.slug}` },
      });
      return;
    }

    const result = await addToCart(product, quantity);
    if (result.ok) {
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2500);
      toast({
        title: "Added to cart",
        description: `${quantity} × ${product.name}`,
        action: { label: "View cart", href: "/cart" },
      });
    } else {
      toast({ title: "Could not add to cart", description: "Please try again.", variant: "error" });
    }
  };

  const incrementQuantity = () => setQuantity((q) => q + 1);
  const decrementQuantity = () => setQuantity((q) => Math.max(product.moq, q - 1));

  const relatedProducts = products.filter((p) => p.id !== product.id && p.inStock).slice(0, 3);

  return (
    <main className="flex-1">
      {/* Breadcrumb */}
      <nav className="px-4 py-4 sm:py-6" aria-label="Breadcrumb">
        <div className="container-main">
          <ol className="flex items-center gap-2 text-sm text-muted-foreground">
            <li>
              <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/shop" className="hover:text-foreground transition-colors">Shop</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-foreground font-medium truncate max-w-[200px]">{product.name}</li>
          </ol>
        </div>
      </nav>

      {/* Product Content */}
      <section className="px-4 pb-28 lg:pb-16">
        <div className="container-main">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Product Gallery */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-muted/50 to-muted/30">
                {product.images[selectedImage] ? (
                  <img
                    src={product.images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <span className="text-8xl opacity-30">
                      {product.category === "oil" ? "🌿" : "🌱"}
                    </span>
                  </div>
                )}
                {!product.inStock && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg font-medium">
                      Out of Stock
                    </span>
                  </div>
                )}
              </div>

              {product.images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={cn(
                        "relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all",
                        selectedImage === index
                          ? "border-primary"
                          : "border-transparent hover:border-primary/50"
                      )}
                      aria-label={`View image ${index + 1}`}
                      aria-current={selectedImage === index ? "true" : "false"}
                    >
                      <img
                        src={image}
                        alt={`${product.name} - view ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full">
                  {product.category === "capsule" ? "Herbal Supplement" : "Topical Oil"}
                </span>
                {product.featured && (
                  <span className="px-3 py-1 text-xs font-medium bg-accent text-accent-foreground rounded-full">
                    Featured
                  </span>
                )}
              </div>

              <div>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-2">
                  {product.name}
                </h1>
                <p className="text-lg text-muted-foreground italic">{product.scientificName}</p>
              </div>

              {product.subtitle && (
                <p className="text-lg font-medium text-accent">{product.subtitle}</p>
              )}

              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-display text-4xl font-bold text-foreground">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-xl line-through text-muted-foreground">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
                <span className="text-muted-foreground ml-auto">/ {product.unit}</span>
              </div>

              <div className="px-4 py-3 bg-muted/50 rounded-xl border border-border">
                <p className="font-medium text-foreground">{product.dosage}</p>
              </div>

              <p className="text-muted-foreground leading-relaxed">{product.description}</p>

              {/* Quantity Selector */}
              <div className="pt-4 border-t border-border">
                <label htmlFor="quantity" className="block text-sm font-medium text-foreground mb-3">
                  Quantity
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-border rounded-xl overflow-hidden">
                    <button
                      onClick={decrementQuantity}
                      disabled={quantity <= product.moq}
                      className="px-4 py-3 hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Decrease quantity"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                      </svg>
                    </button>
                    <input
                      id="quantity"
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(product.moq, parseInt(e.target.value) || product.moq))}
                      min={product.moq}
                      max={99}
                      className="w-16 text-center border-x border-border bg-transparent focus:outline-none"
                      aria-label="Quantity"
                    />
                    <button
                      onClick={incrementQuantity}
                      className="px-4 py-3 hover:bg-muted transition-colors"
                      aria-label="Increase quantity"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    Minimum: {product.moq} {product.unit}
                  </span>
                </div>
              </div>

              {/* Add to Cart (desktop) */}
              <div className="pt-2 hidden lg:block">
                <PremiumButton
                  onClick={handleAddToCart}
                  disabled={!product.inStock || cartLoading}
                  size="xl"
                  className="w-full"
                  variant="default"
                >
                  {addedToCart ? (
                    <>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Added to Cart!
                    </>
                  ) : (
                    <>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      Add to Cart
                    </>
                  )}
                </PremiumButton>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-border">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>100% Natural</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>No Therapeutic Claims</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  <span>Catanduanes Sourced</span>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Sections */}
          <div className="mt-16 grid lg:grid-cols-2 gap-8">
            <PremiumCard variant="elevated">
              <PremiumCardHeader>
                <h2 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Key Benefits
                </h2>
              </PremiumCardHeader>
              <PremiumCardContent>
                <ul className="space-y-3" role="list">
                  {product.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-3 text-muted-foreground">
                      <svg className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm text-muted-foreground italic">
                  * No approved therapeutic claims. These are traditional uses and benefits.
                  Consult your healthcare provider before use.
                </p>
              </PremiumCardContent>
            </PremiumCard>

            <PremiumCard variant="elevated">
              <PremiumCardHeader>
                <h2 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  Ingredients
                </h2>
              </PremiumCardHeader>
              <PremiumCardContent>
                <ul className="space-y-2" role="list">
                  {product.ingredients.map((ingredient, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground px-3 py-2 bg-muted/30 rounded-lg">
                      <svg className="w-4 h-4 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>{ingredient}</span>
                    </li>
                  ))}
                </ul>
              </PremiumCardContent>
            </PremiumCard>
          </div>

          {/* Usage & Disclaimer */}
          <PremiumCard variant="outlined" className="mt-8">
            <PremiumCardContent className="pt-6">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-display text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    Suggested Use
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {product.category === "capsule" ? (
                      <>
                        <li>• Take 1-2 capsules daily with meals</li>
                        <li>• Best taken with food for optimal absorption</li>
                        <li>• Store in a cool, dry place away from direct sunlight</li>
                        <li>• Keep out of reach of children</li>
                      </>
                    ) : (
                      <>
                        <li>• Apply a few drops to clean skin/scalp</li>
                        <li>• Gently massage until fully absorbed</li>
                        <li>• Use 1-2 times daily or as needed</li>
                        <li>• Store in a cool, dry place away from direct sunlight</li>
                        <li>• For external use only</li>
                      </>
                    )}
                  </ul>
                </div>
                <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-xl">
                  <h3 className="font-display text-lg font-bold text-destructive mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    Important Disclaimer
                  </h3>
                  <p className="text-sm text-destructive-foreground">
                    <strong>NO APPROVED THERAPEUTIC CLAIMS.</strong> This product is a food
                    supplement and is not intended to diagnose, treat, cure, or prevent any
                    disease. Consult your healthcare provider before use, especially if
                    pregnant, nursing, taking medication, or have a medical condition.
                    Discontinue use if adverse reactions occur.
                  </p>
                </div>
              </div>
            </PremiumCardContent>
          </PremiumCard>

          {/* Related Products */}
          <section className="mt-16">
            <h2 className="font-display text-3xl font-bold text-foreground mb-8 text-center">
              You May Also Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <Link key={relatedProduct.id} href={`/shop/${relatedProduct.slug}`} className="group">
                  <PremiumCard variant="elevated" hover>
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-muted/50 to-muted/30">
                      <img
                        src={relatedProduct.images[0]}
                        alt={relatedProduct.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                    <PremiumCardContent className="pt-4">
                      <h3 className="font-display text-lg font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                        {relatedProduct.name}
                      </h3>
                      <p className="text-xs text-muted-foreground italic mb-2">
                        {relatedProduct.scientificName}
                      </p>
                      <div className="flex items-baseline justify-between">
                        <span className="font-display text-xl font-bold text-foreground">
                          {formatPrice(relatedProduct.price)}
                        </span>
                        <span className="text-sm text-primary font-medium">View →</span>
                      </div>
                    </PremiumCardContent>
                  </PremiumCard>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </section>

      {/* Sticky mobile buy bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground truncate">{product.name}</p>
            <p className="font-display text-lg font-bold text-foreground">
              {formatPrice(product.price * quantity)}
            </p>
          </div>
          <PremiumButton
            onClick={handleAddToCart}
            disabled={!product.inStock || cartLoading}
            size="md"
            variant="default"
            className="flex-1"
          >
            {addedToCart ? "Added ✓" : "Add to Cart"}
          </PremiumButton>
        </div>
      </div>
    </main>
  );
}
