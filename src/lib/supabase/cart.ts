"use server";

import { createServerClientInstance } from "./server";
import { CartItem } from "./types";

export async function getCartItems(userId: string) {
  const supabase = createServerClientInstance();
  const { data, error } = await supabase
    .from("cart_items")
    .select(`
      *,
      products (*)
    `)
    .eq("user_id", userId);

  if (error) {
    console.error("Error fetching cart:", error);
    return [];
  }
  return data || [];
}

export async function addToCart(userId: string, productId: string, quantity: number = 1) {
  const supabase = createServerClientInstance();
  
  // Check if item already exists
  const { data: existing } = await supabase
    .from("cart_items")
    .select("*")
    .eq("user_id", userId)
    .eq("product_id", productId)
    .single();

  if (existing) {
    // Update quantity
    const { data, error } = await supabase
      .from("cart_items")
      .update({ quantity: existing.quantity + quantity })
      .eq("id", existing.id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } else {
    // Insert new
    const { data, error } = await supabase
      .from("cart_items")
      .insert({ user_id: userId, product_id: productId, quantity })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
}

export async function updateCartQuantity(userId: string, productId: string, quantity: number) {
  const supabase = createServerClientInstance();
  
  if (quantity <= 0) {
    return removeFromCart(userId, productId);
  }

  const { data, error } = await supabase
    .from("cart_items")
    .update({ quantity })
    .eq("user_id", userId)
    .eq("product_id", productId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function removeFromCart(userId: string, productId: string) {
  const supabase = createServerClientInstance();
  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("user_id", userId)
    .eq("product_id", productId);
  
  if (error) throw error;
  return true;
}

export async function clearCart(userId: string) {
  const supabase = createServerClientInstance();
  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("user_id", userId);
  
  if (error) throw error;
  return true;
}
