import type { Metadata } from "next";
import Link from "next/link";
import { PremiumButton } from "@/components/ui/premium-button";
import { PremiumCard, PremiumCardContent } from "@/components/ui/premium-card";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Happy Farmers Producers Integrated and Livelihood Association — sustainably grown herbal supplements from Baras, Catanduanes since 2013.",
};

const values = [
  {
    icon: "🌱",
    title: "Sustainably Sourced",
    description:
      "Grown organically in the pristine soils of Catanduanes by cooperative members using traditional farming methods.",
  },
  {
    icon: "🔬",
    title: "Quality Assured",
    description:
      "Processed by Orominda under strict quality control. Each batch checked for purity, potency, and safety.",
  },
  {
    icon: "🤝",
    title: "Community Impact",
    description:
      "Every purchase supports local farming families and keeps traditional herbal knowledge alive.",
  },
];

const timeline = [
  {
    year: "2013",
    title: "A cooperative is born",
    text: "The Happy Farmers Producers Integrated and Livelihood Association is founded in Baras, Catanduanes with a vision to turn the island's herbal wealth into sustainable livelihoods.",
  },
  {
    year: "Orominda",
    title: "From farms to formulas",
    text: "Under the Orominda brand, harvests are cleaned, dried, and processed into capsules and oils — traditional knowledge meets modern quality standards.",
  },
  {
    year: "Today",
    title: "Wellness for every home",
    text: "Moringa, Turmeric with Black Pepper, Gotu Kola Oil, and Chanca Piedra reach customers nationwide, with every capsule traceable to Catanduanes soil.",
  },
];

export default function AboutPage() {
  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="section-padding pb-12">
        <div className="container-main">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20 mb-6">
              Our Story
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Happy Farmers,
              <br />
              <span className="premium-gradient bg-clip-text text-transparent">Healthy Lives</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              "No approved therapeutic claims" — just honest, natural wellness from our
              farms to your home. Here is how it all began.
            </p>
          </div>
        </div>
      </section>

      {/* Story image + timeline */}
      <section className="pb-16 px-4">
        <div className="container-main">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div className="lg:sticky lg:top-24">
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20 shadow-xl">
                <img
                  src="/images/gotu-kola-oil-1.jpg"
                  alt="Orominda herbal products"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="mt-6 p-5 rounded-2xl border border-border bg-card">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">Our promise:</strong> pure
                  ingredients, fair livelihoods for farmers, and products we are proud
                  to bring to our own families' tables.
                </p>
              </div>
            </div>

            <ol className="space-y-8">
              {timeline.map((item, i) => (
                <li key={i} className="relative pl-12">
                  <span className="absolute left-0 top-0 w-9 h-9 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  {i < timeline.length - 1 && (
                    <span className="absolute left-[17px] top-11 bottom-[-2rem] w-px bg-border" aria-hidden="true" />
                  )}
                  <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">
                    {item.year}
                  </p>
                  <h2 className="font-display text-xl font-bold text-foreground mb-2">
                    {item.title}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding bg-muted/30">
        <div className="container-main">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
              What we stand for
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Commitment to quality, sustainability, and community empowerment
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((v, i) => (
              <PremiumCard key={i} variant="elevated" className="p-8 text-center" hover>
                <div className="text-5xl mb-4">{v.icon}</div>
                <h3 className="font-display text-xl font-bold text-foreground mb-3">{v.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{v.description}</p>
              </PremiumCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding">
        <div className="container-main">
          <div className="relative rounded-3xl premium-gradient p-8 sm:p-12 text-center overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
                Try nature's finest today
              </h2>
              <p className="text-primary-foreground/90 mb-8">
                Free shipping on orders over ₱2,000 · GCash, Maya, bank transfer, and cash on delivery
              </p>
              <Link href="/shop">
                <PremiumButton size="xl" variant="ghost" className="bg-white/10 hover:bg-white/20 text-white border-2 border-white/30 hover:border-white">
                  Shop All Products
                </PremiumButton>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
