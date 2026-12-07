import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container-main px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l7-7 3 3-7 7-3-3z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold text-foreground">Orominda</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Premium herbal supplements by the Happy Farmers Producers Integrated and
              Livelihood Association — Baras, Catanduanes, since 2013.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Shop</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/shop" className="text-muted-foreground hover:text-primary transition-colors">All Products</Link></li>
              <li><Link href="/shop/moringa" className="text-muted-foreground hover:text-primary transition-colors">Moringa</Link></li>
              <li><Link href="/shop/turmeric-black-pepper" className="text-muted-foreground hover:text-primary transition-colors">Turmeric</Link></li>
              <li><Link href="/shop/gotu-kola-oil" className="text-muted-foreground hover:text-primary transition-colors">Gotu Kola Oil</Link></li>
              <li><Link href="/shop/chanca-piedra" className="text-muted-foreground hover:text-primary transition-colors">Chanca Piedra</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Company</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">Our Story</Link></li>
              <li><Link href="/cart" className="text-muted-foreground hover:text-primary transition-colors">Cart</Link></li>
              <li><Link href="/login" className="text-muted-foreground hover:text-primary transition-colors">Sign in</Link></li>
              <li><Link href="/admin" className="text-muted-foreground hover:text-primary transition-colors">Admin</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Contact</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <a href="mailto:happyfarmers2013@gmail.com" className="hover:text-primary transition-colors break-all">
                  happyfarmers2013@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Baras, Catanduanes, Philippines</span>
              </li>
            </ul>
            <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
              <span className="px-2 py-1 rounded-md bg-card border border-border">GCash</span>
              <span className="px-2 py-1 rounded-md bg-card border border-border">Maya</span>
              <span className="px-2 py-1 rounded-md bg-card border border-border">COD</span>
            </div>
          </div>
        </div>

        {/* Compliance disclaimer */}
        <div className="mt-10 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground leading-relaxed text-center max-w-3xl mx-auto">
            <strong className="text-foreground">NO APPROVED THERAPEUTIC CLAIMS.</strong>{" "}
            These products are food supplements / herbal preparations and are not intended to
            diagnose, treat, cure, or prevent any disease. Consult your healthcare provider
            before use, especially if pregnant, nursing, taking medication, or have a medical
            condition.
          </p>
          <p className="text-xs text-muted-foreground text-center mt-3">
            © {new Date().getFullYear()} Orominda Herbal Wellness · Happy Farmers Producers Integrated and Livelihood Association
          </p>
        </div>
      </div>
    </footer>
  );
}
