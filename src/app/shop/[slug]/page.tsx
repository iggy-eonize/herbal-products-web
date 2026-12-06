import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { PremiumButton } from "@/components/ui/premium-button";
import { PremiumCard, PremiumCardContent, PremiumCardHeader } from "@/components/ui/premium-card";
import { products, getProduct, type Product } from "@/lib/products";
import { formatPrice, cn } from "@/lib/utils";
import ProductDetailClient from "./ProductDetailClient";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} | Orominda Herbal Wellness`,
      description: product.shortDescription,
      images: [product.thumbnail],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = getProduct(slug);

  if (!product) notFound();

  return <ProductDetailClient product={product} />;
}
