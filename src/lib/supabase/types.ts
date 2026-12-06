export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          slug: string;
          name: string;
          scientific_name: string;
          subtitle: string | null;
          description: string;
          short_description: string;
          category: "capsule" | "oil";
          price: number;
          original_price: number | null;
          unit: string;
          count: string;
          dosage: string;
          benefits: string[];
          ingredients: string[];
          images: string[];
          thumbnail: string;
          in_stock: boolean;
          low_stock: boolean;
          featured: boolean;
          moq: number;
        };
        Insert: Omit<Database["public"]["Tables"]["products"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
      };
      orders: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          reference: string;
          payment_reference: string;
          user_id: string | null;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          shipping_address: Json;
          courier: Json;
          payment_method: string;
          payment_status: "pending" | "paid" | "failed" | "refunded";
          items: Json;
          subtotal: number;
          shipping_fee: number;
          total: number;
          status: "pending_payment" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
          notes: string | null;
        };
        Insert: Omit<Database["public"]["Tables"]["orders"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["orders"]["Insert"]>;
      };
      cart_items: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          user_id: string;
          product_id: string;
          quantity: number;
        };
        Insert: Omit<Database["public"]["Tables"]["cart_items"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["cart_items"]["Insert"]>;
      };
      profiles: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          full_name: string | null;
          phone: string | null;
          address: Json | null;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      product_category: "capsule" | "oil";
      order_status: "pending_payment" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
      payment_status: "pending" | "paid" | "failed" | "refunded";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type CartItem = Database["public"]["Tables"]["cart_items"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
