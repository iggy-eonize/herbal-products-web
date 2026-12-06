import { Metadata } from "next";
import { products, getProductsByCategory } from "@/lib/products";
import { PremiumCard, PremiumCardContent } from "@/components/ui/premium-card";
import { PremiumButton } from "@/components/ui/premium-button";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Shop Herbal Supplements",
  description: "Browse our complete collection of premium herbal supplements from Catanduanes. Moringa, Turmeric, Gotu Kola Oil, Chanca Piedra.",
};

export default function ShopPage() {
  const capsules = getProductsByCategory("capsule");
  const oils = getProductsByCategory("oil");

  return (
    <main className="flex-1">
      {/* Page Header */}
      <section className="section-padding pt-12 pb-8">
        <div className="container-main">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-4">
              Our Herbal Collection
            </h1>
            <p className="text-lg text-muted-foreground">
              Premium supplements and oils sustainably sourced from Catanduanes.
              Each product is crafted with care by Happy Farmers cooperative members.
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="pb-8 px-4">
        <div className="container-main">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium"
              aria-pressed="true"
            >
              All Products
            </button>
            <button
              className="px-4 py-2 rounded-full border border-border text-sm font-medium hover:bg-accent transition-colors"
              aria-pressed="false"
            >
              Capsules ({capsules.length})
            </button>
            <button
              className="px-4 py-2 rounded-full border border-border text-sm font-medium hover:bg-accent transition-colors"
              aria-pressed="false"
            >
              Oils ({oils.length})
            </button>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="pb-16 px-4">
        <div className="container-main">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product, index) => (
              <Link
                key={product.id}
                href={`/shop/${product.slug}`}
                className="group"
              >
                <PremiumCard variant="elevated" hover>
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-muted/50 to-muted/30">
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    {product.featured && (
                      <span className="absolute top-3 left-3 px-2 py-1 text-xs font-medium bg-primary/90 text-primary-foreground rounded-full">
                        Featured
                      </span>
                    )}
                    {!product.inStock && (
                      <span className="absolute top-3 right-3 px-2 py-1 text-xs font-medium bg-destructive/90 text-destructive-foreground rounded-full">
                        Out of Stock
                      </span>
                    )}
                    {product.lowStock && product.inStock && (
                      <span className="absolute top-3 right-3 px-2 py-1 text-xs font-medium bg-yellow-500/90 text-yellow-500-foreground rounded-full">
                        Low Stock
                      </span>
                    )}
                  </div>

                  <PremiumCardContent className="pt-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        {product.category === "capsule" ? "Capsules" : "Topical Oil"}
                      </span>
                      <span>•</span>
                      <span>{product.count}</span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-xs text-muted-foreground italic mb-3">
                      {product.scientificName}
                    </p>

                    {product.subtitle && (
                      <p className="text-sm font-medium text-accent mb-3">
                        {product.subtitle}
                      </p>
                    )}

                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {product.shortDescription}
                    </p>

                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="font-display text-2xl font-bold text-foreground">
                          {formatPrice(product.price)}
                        </span>
                        {product.originalPrice && (
                          <span className="ml-2 text-sm line-through text-muted-foreground">
                            {formatPrice(product.originalPrice)}
                          </span>
                        )}
                      </div>
                      <PremiumButton size="sm" variant="outline" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        Add to Cart
                      </PremiumButton>
                    </div>
                  </PremiumCardContent>
                </PremiumCard>
              </Link>
            ))}
          </div>

          {products.length === 0 && (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">No products found.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
