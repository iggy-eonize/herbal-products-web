"use client";

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { useSupabase } from "./provider";
import { Product, mapProductRow } from "@/lib/products";

interface CartItem {
  product: Product;
  quantity: number;
}

interface AddResult {
  ok: boolean;
  needsAuth?: boolean;
}

interface CartContextType {
  items: CartItem[];
  loading: boolean;
  addToCart: (product: Product, quantity?: number) => Promise<AddResult>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  subtotal: number;
  itemCount: number;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { supabase, user, loading: authLoading, configured } = useSupabase();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    if (!user || !configured) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("cart_items")
        .select(`*, products (*)`)
        .eq("user_id", user.id);

      if (error) throw error;

      const cartItems: CartItem[] = (data || [])
        .filter((item: any) => item.products)
        .map((item: any) => ({
          product: mapProductRow(item.products),
          quantity: item.quantity,
        }));
      setItems(cartItems);
    } catch (error) {
      console.error("Error fetching cart:", error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [supabase, user, configured]);

  useEffect(() => {
    if (!authLoading) {
      fetchCart();
    }
  }, [fetchCart, authLoading]);

  const addToCart = async (product: Product, quantity: number = 1): Promise<AddResult> => {
    if (!user) return { ok: false, needsAuth: true };
    if (!configured) return { ok: false };

    try {
      const { data: existing } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", user.id)
        .eq("product_id", product.id)
        .single();

      if (existing) {
        await supabase
          .from("cart_items")
          .update({ quantity: existing.quantity + quantity })
          .eq("id", existing.id);
      } else {
        await supabase
          .from("cart_items")
          .insert({ user_id: user.id, product_id: product.id, quantity });
      }
      await fetchCart();
      return { ok: true };
    } catch (error) {
      console.error("Error adding to cart:", error);
      return { ok: false };
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!user || !configured) return;

    try {
      if (quantity <= 0) {
        await supabase
          .from("cart_items")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", productId);
      } else {
        await supabase
          .from("cart_items")
          .update({ quantity })
          .eq("user_id", user.id)
          .eq("product_id", productId);
      }
      await fetchCart();
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  const removeItem = async (productId: string) => {
    if (!user || !configured) return;

    try {
      await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id)
        .eq("product_id", productId);
      await fetchCart();
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  const clearCart = async () => {
    if (!user || !configured) return;

    try {
      await supabase.from("cart_items").delete().eq("user_id", user.id);
      setItems([]);
    } catch (error) {
      console.error("Error clearing cart:", error);
    }
  };

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        loading: loading || authLoading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        subtotal,
        itemCount,
        refreshCart: fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
