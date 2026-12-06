"use server";

import { createServerClientInstance } from "./server";
import { Product } from "./types";

export async function getProducts(): Promise<Product[]> {
  const supabase = createServerClientInstance();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("in_stock", true)
    .order("featured", { ascending: false })
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching products:", error);
    return [];
  }
  return data || [];
}

export async function getProduct(slug: string): Promise<Product | null> {
  const supabase = createServerClientInstance();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) {
    console.error("Error fetching product:", error);
    return null;
  }
  return data;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = createServerClientInstance();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("in_stock", true)
    .eq("featured", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching featured products:", error);
    return [];
  }
  return data || [];
}

export async function getProductsByCategory(category: "capsule" | "oil"): Promise<Product[]> {
  const supabase = createServerClientInstance();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("in_stock", true)
    .eq("category", category)
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching products by category:", error);
    return [];
  }
  return data || [];
}
