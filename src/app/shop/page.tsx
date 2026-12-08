import { Metadata } from "next";
import { getCatalog } from "@/lib/catalog-server";
import ShopClient from "./ShopClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Herbal Supplements",
  description: "Browse our complete collection of premium herbal supplements from Catanduanes. Moringa, Turmeric, Gotu Kola Oil, Chanca Piedra.",
};

export default async function ShopPage() {
  const products = await getCatalog();
  return <ShopClient products={products} />;
}
