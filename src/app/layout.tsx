import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { SupabaseProvider } from "@/lib/supabase/provider";
import { CartProvider } from "@/lib/supabase/cart-context";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Orominda Herbal Wellness",
    template: "%s | Orominda Herbal Wellness",
  },
  description:
    "Premium herbal supplements from Happy Farmers, Catanduanes. Moringa, Turmeric, Gotu Kola, Chanca Piedra — sustainably sourced since 2013.",
  keywords: [
    "herbal supplements",
    "moringa",
    "turmeric",
    "gotu kola",
    "chanca piedra",
    "natural wellness",
    "catanduanes",
    "happy farmers",
    "orominda",
  ],
  openGraph: {
    title: "Orominda Herbal Wellness",
    description: "Premium herbal supplements from Happy Farmers, Catanduanes",
    type: "website",
    locale: "en_PH",
    siteName: "Orominda Herbal Wellness",
  },
  metadataBase: new URL("https://herbal-products-web.vercel.app"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-background font-sans antialiased text-foreground">
        <SupabaseProvider>
          <CartProvider>
            <div className="flex min-h-screen flex-col">
              {children}
            </div>
          </CartProvider>
        </SupabaseProvider>
      </body>
    </html>
  );
}
