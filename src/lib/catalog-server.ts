import { createServerClientInstance } from "@/lib/supabase/server";
import { mapProductRow, products as FALLBACK_PRODUCTS, type Product } from "@/lib/products";

/**
 * Catalog fetchers for server components. Read from Supabase; fall back to the
 * bundled static catalog when the DB is unreachable or empty, so the storefront
 * never renders blank.
 */

async function fetchAll(): Promise<Product[] | null> {
  try {
    const supabase = createServerClientInstance();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("featured", { ascending: false })
      .order("name", { ascending: true });
    if (error) throw error;
    if (!data || data.length === 0) return null;
    return data.map(mapProductRow);
  } catch (err) {
    console.error("catalog-server fetchAll:", err);
    return null;
  }
}

export async function getCatalog(): Promise<Product[]> {
  return (await fetchAll()) ?? FALLBACK_PRODUCTS;
}

export async function getFeaturedCatalog(): Promise<Product[]> {
  const all = await getCatalog();
  const featured = all.filter((p) => p.featured && p.inStock);
  return featured.length > 0 ? featured : all.filter((p) => p.inStock).slice(0, 4);
}

export async function getCatalogProduct(slug: string): Promise<Product | null> {
  const all = await getCatalog();
  return all.find((p) => p.slug === slug) ?? null;
}
