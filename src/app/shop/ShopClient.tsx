"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PremiumCard, PremiumCardContent } from "@/components/ui/premium-card";
import { PremiumButton } from "@/components/ui/premium-button";
import { formatPrice, cn } from "@/lib/utils";
import { type Product } from "@/lib/products";

type Category = "all" | "capsule" | "oil";

const categories: { value: Category; label: string }[] = [
  { value: "all", label: "All Products" },
  { value: "capsule", label: "Capsules" },
  { value: "oil", label: "Oils" },
];

export default function ShopClient({ products }: { products: Product[] }) {
  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");

  const capsules = products.filter((p) => p.category === "capsule").length;
  const oils = products.filter((p) => p.category === "oil").length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = category === "all" || p.category === category;
      const matchesSearch =
        q === "" ||
        p.name.toLowerCase().includes(q) ||
        p.scientificName.toLowerCase().includes(q) ||
        (p.subtitle || "").toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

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

      {/* Filters + Search */}
      <section className="pb-8 px-4">
        <div className="container-main">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <div
              className="flex flex-wrap items-center justify-center gap-2"
              role="group"
              aria-label="Filter by category"
            >
              {categories.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setCategory(c.value)}
                  aria-pressed={category === c.value}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium transition-all",
                    category === c.value
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                      : "border border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
                  )}
                >
                  {c.value === "capsule" ? `Capsules (${capsules})` : c.value === "oil" ? `Oils (${oils})` : c.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              />
            </div>
          </div>

          <p className="text-sm text-muted-foreground text-center mt-4" aria-live="polite">
            {filtered.length} product{filtered.length !== 1 ? "s" : ""}
            {search && ` matching "${search}"`}
          </p>
        </div>
      </section>

      {/* Products Grid */}
      <section className="pb-16 px-4">
        <div className="container-main">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((product) => (
                <Link key={product.id} href={`/shop/${product.slug}`} className="group">
                  <PremiumCard variant="elevated" hover>
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-muted/50 to-muted/30">
                      {product.images[0] ? (
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-6xl opacity-50">
                            {product.category === "oil" ? "🌿" : "🌱"}
                          </span>
                        </div>
                      )}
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
                        <span className="text-sm text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                          View →
                        </span>
                      </div>
                    </PremiumCardContent>
                  </PremiumCard>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🔍</div>
              <h2 className="font-display text-xl font-bold text-foreground mb-2">
                No products found
              </h2>
              <p className="text-muted-foreground mb-6">
                Try a different search term or category.
              </p>
              <PremiumButton
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                }}
              >
                Clear filters
              </PremiumButton>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
