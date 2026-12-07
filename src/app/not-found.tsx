import Link from "next/link";
import { PremiumButton } from "@/components/ui/premium-button";

export default function NotFound() {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-24">
      <div className="text-center max-w-md">
        <p className="font-display text-8xl font-bold text-primary/20 mb-4">404</p>
        <h1 className="font-display text-3xl font-bold text-foreground mb-3">
          Page not found
        </h1>
        <p className="text-muted-foreground mb-8">
          The page you're looking for doesn't exist or may have moved.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/">
            <PremiumButton size="lg" variant="default">
              Back to Home
            </PremiumButton>
          </Link>
          <Link href="/shop">
            <PremiumButton size="lg" variant="outline">
              Browse Products
            </PremiumButton>
          </Link>
        </div>
      </div>
    </main>
  );
}
