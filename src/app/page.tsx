import Link from "next/link";
import { PremiumButton } from "@/components/ui/premium-button";
import { PremiumCard, PremiumCardContent } from "@/components/ui/premium-card";
import { getFeaturedCatalog } from "@/lib/catalog-server";
import { formatPrice } from "@/lib/utils";
import Image from "next/image";

export const dynamic = "force-dynamic";

const benefits = [
  {
    icon: "🌱",
    title: "Sustainably Sourced",
    description:
      "Grown organically in the pristine soils of Catanduanes by Happy Farmers cooperative members using traditional farming methods.",
  },
  {
    icon: "🔬",
    title: "Quality Assured",
    description:
      "Processed by Orominda under strict quality control. Each batch tested for purity, potency, and safety.",
  },
  {
    icon: "🤝",
    title: "Community Impact",
    description:
      "Your purchase supports the Happy Farmers Producers Integrated and Livelihood Association, empowering local farming families since 2013.",
  },
];

export default async function HomePage() {
  const featuredProducts = await getFeaturedCatalog();
  const heroImages = [
    featuredProducts[0]?.images[0] || "/images/moringa-1.jpg",
    featuredProducts[1]?.images[0] || "/images/turmeric-1.jpg",
    featuredProducts[2]?.images[0] || "/images/chanca-piedra-1.jpg",
  ];

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative section-padding overflow-hidden">
        <div className="container-main">
          <div className="max-w-4xl mx-auto text-center lg:hidden">
            <div className="animate-fade-in mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Since 2013 • Catanduanes, Philippines
              </span>
            </div>

            <h1 className="animate-fade-in animate-delay-100 font-display text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight text-foreground mb-6">
              Nature's Finest
              <br />
              <span className="premium-gradient bg-clip-text text-transparent">
                Herbal Wellness
              </span>
            </h1>

            <p className="animate-fade-in animate-delay-200 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Premium herbal supplements from Happy Farmers Producers Integrated
              and Livelihood Association. Sustainably grown in Catanduanes,
              processed by Orominda — pure, potent, and trusted since 2013.
            </p>

            <div className="animate-fade-in animate-delay-300 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/shop">
                <PremiumButton size="xl" variant="default" startIcon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                }>
                  Shop All Products
                </PremiumButton>
              </Link>
              <Link href="/about">
                <PremiumButton size="xl" variant="outline" endIcon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }>
                  Our Story
                </PremiumButton>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="animate-fade-in animate-delay-400 mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="p-4">
                <div className="text-3xl font-display font-bold text-primary mb-1">2013</div>
                <div className="text-sm text-muted-foreground">Established</div>
              </div>
              <div className="p-4">
                <div className="text-3xl font-display font-bold text-primary mb-1">4+</div>
                <div className="text-sm text-muted-foreground">Premium Products</div>
              </div>
              <div className="p-4">
                <div className="text-3xl font-display font-bold text-primary mb-1">100%</div>
                <div className="text-sm text-muted-foreground">Natural</div>
              </div>
              <div className="p-4">
                <div className="text-3xl font-display font-bold text-primary mb-1">Catanduanes</div>
                <div className="text-sm text-muted-foreground">Sourced</div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop split hero */}
        <div className="hidden lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center mt-4">
          <div>
            <div className="animate-fade-in mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Since 2013 • Catanduanes, Philippines
              </span>
            </div>

            <h1 className="animate-fade-in animate-delay-100 font-display text-5xl xl:text-6xl 2xl:text-7xl font-bold tracking-tight text-foreground mb-6">
              Nature's Finest
              <br />
              <span className="premium-gradient bg-clip-text text-transparent">
                Herbal Wellness
              </span>
            </h1>

            <p className="animate-fade-in animate-delay-200 text-lg text-muted-foreground mb-10 leading-relaxed max-w-xl">
              Premium herbal supplements from Happy Farmers Producers Integrated and
              Livelihood Association. Sustainably grown in Catanduanes, processed by
              Orominda — pure, potent, and trusted since 2013.
            </p>

            <div className="animate-fade-in animate-delay-300 flex items-center gap-4">
              <Link href="/shop">
                <PremiumButton size="xl" variant="default" startIcon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                }>
                  Shop All Products
                </PremiumButton>
              </Link>
              <Link href="/about">
                <PremiumButton size="xl" variant="outline">
                  Our Story
                </PremiumButton>
              </Link>
            </div>

            <div className="animate-fade-in animate-delay-400 mt-12 grid grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-display font-bold text-primary">2013</div>
                <div className="text-xs text-muted-foreground">Established</div>
              </div>
              <div>
                <div className="text-2xl font-display font-bold text-primary">4+</div>
                <div className="text-xs text-muted-foreground">Products</div>
              </div>
              <div>
                <div className="text-2xl font-display font-bold text-primary">100%</div>
                <div className="text-xs text-muted-foreground">Natural</div>
              </div>
              <div>
                <div className="text-2xl font-display font-bold text-primary">FREE</div>
                <div className="text-xs text-muted-foreground">over ₱2,000</div>
              </div>
            </div>
          </div>

          {/* Product collage */}
          <div className="animate-fade-in animate-delay-200 relative">
            <div className="relative aspect-square max-w-md mx-auto rounded-3xl overflow-hidden shadow-2xl">
              <img
                src={heroImages[0]}
                alt="Featured herbal product"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 w-36 h-36 rounded-2xl overflow-hidden shadow-xl border-4 border-background -rotate-6">
              <img
                src={heroImages[1]}
                alt="Featured herbal product"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="absolute -top-4 -right-2 w-32 h-32 rounded-2xl overflow-hidden shadow-xl border-4 border-background rotate-6">
              <img
                src={heroImages[2]}
                alt="Featured herbal product"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="absolute bottom-8 right-4 px-4 py-2.5 rounded-xl bg-card/90 backdrop-blur shadow-lg border border-border">
              <p className="text-xs font-semibold text-foreground">Free shipping</p>
              <p className="text-[11px] text-muted-foreground">on orders over ₱2,000</p>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" aria-hidden="true" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" aria-hidden="true" />
      </section>

      {/* Featured Products */}
      <section className="section-padding bg-muted/30">
        <div className="container-main">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-4">
              Our Herbal Collection
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Each product is carefully formulated using traditional wisdom and modern
              quality standards. No approved therapeutic claims — just nature's goodness
              in every capsule and drop.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, index) => (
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
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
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
                      <p className="text-sm font-medium text-accent-foreground text-accent mb-3">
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
                      <span className="text-sm text-primary font-medium">
                        Add to Cart →
                      </span>
                    </div>
                  </PremiumCardContent>
                </PremiumCard>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/shop">
              <PremiumButton size="lg" variant="outline">
                View All Products
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </PremiumButton>
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="section-padding">
        <div className="container-main">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-4">
              Why Choose Orominda?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Commitment to quality, sustainability, and community empowerment
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <PremiumCard key={index} variant="glass" className="p-8 text-center">
                <div className="text-5xl mb-4">{benefit.icon}</div>
                <h3 className="font-display text-xl font-bold text-foreground mb-3">
                  {benefit.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {benefit.description}
                </p>
              </PremiumCard>
            ))}
          </div>
        </div>
      </section>

      {/* About/Brand Story */}
      <section className="section-padding bg-muted/30">
        <div className="container-main">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-8xl opacity-30">🌿</span>
                </div>
              </div>
            </div>
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                Our Story
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-6">
                Happy Farmers, Healthy Lives
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Founded in 2013 in Baras, Catanduanes, the Happy Farmers Producers
                  Integrated and Livelihood Association began with a vision: to transform
                  the abundant herbal wealth of the island into sustainable livelihoods
                  for farming families.
                </p>
                <p>
                  Under the Orominda brand, we process premium herbal supplements using
                  traditional knowledge passed down through generations, combined with
                  modern quality standards. Every capsule and bottle represents the
                  dedication of our farmer-members and the purity of Catanduanes soil.
                </p>
                <p className="font-medium text-foreground">
                  "No approved therapeutic claims" — just honest, natural wellness
                  from our farms to your home.
                </p>
              </div>
              <Link href="/about" className="mt-6 inline-block">
                <PremiumButton variant="default">
                  Learn More About Us
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </PremiumButton>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding">
        <div className="container-main">
          <div className="relative rounded-3xl premium-gradient p-8 sm:p-12 lg:p-16 text-center overflow-hidden">
            <div className="absolute inset-0 bg-[url('/patterns/leaves.svg')] opacity-10" aria-hidden="true" />
            <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-white mb-6">
                Start Your Wellness Journey Today
              </h2>
              <p className="text-lg text-primary-foreground/90 mb-8 max-w-xl mx-auto">
                Experience the power of Catanduanes herbs. Free shipping on orders
                over ₱2,000. Cash on delivery available.
              </p>
              <Link href="/shop">
                <PremiumButton size="xl" variant="ghost" className="bg-white/10 hover:bg-white/20 text-white border-2 border-white/30 hover:border-white">
                  Shop Now
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </PremiumButton>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
