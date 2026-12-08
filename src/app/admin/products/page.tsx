"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PremiumButton } from "@/components/ui/premium-button";
import { PremiumCard, PremiumCardContent } from "@/components/ui/premium-card";
import { useSupabase } from "@/lib/supabase/provider";
import { useToast } from "@/components/ui/toast";
import { mapProductRow, type Product } from "@/lib/products";
import { formatPrice, cn } from "@/lib/utils";

type ProductRow = Record<string, any>;

const EMPTY_FORM = {
  id: "" as string,
  name: "",
  slug: "",
  scientific_name: "",
  subtitle: "",
  description: "",
  short_description: "",
  category: "capsule" as "capsule" | "oil",
  price: "" as string,
  original_price: "" as string,
  unit: "capsules",
  count: "",
  dosage: "",
  benefits: "",
  ingredients: "",
  images: "",
  in_stock: true,
  low_stock: false,
  stock_quantity: "50",
  low_stock_threshold: "10",
  featured: false,
  moq: "1",
};

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const toLines = (s: string) =>
  s.split("\n").map((l) => l.trim()).filter(Boolean);
const fromLines = (arr: unknown) =>
  Array.isArray(arr) ? (arr as string[]).join("\n") : "";

export default function AdminProductsPage() {
  const { supabase, user, loading: authLoading, configured } = useSupabase();
  const { toast } = useToast();
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    if (!user || !configured) return;
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("featured", { ascending: false })
      .order("name", { ascending: true });
    if (error) {
      toast({ title: "Could not load products", description: error.message, variant: "error" });
      return;
    }
    setRows(data ?? []);
  }, [supabase, user, configured, toast]);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !configured) {
      setLoading(false);
      return;
    }
    (async () => {
      setLoading(true);
      await load();
      setLoading(false);
    })();
  }, [authLoading, user, configured, load]);

  const products = useMemo(() => rows.map(mapProductRow), [rows]);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM });
    setFormOpen(true);
  };

  const openEdit = (row: ProductRow) => {
    setForm({
      id: row.id,
      name: row.name ?? "",
      slug: row.slug ?? "",
      scientific_name: row.scientific_name ?? "",
      subtitle: row.subtitle ?? "",
      description: row.description ?? "",
      short_description: row.short_description ?? "",
      category: row.category === "oil" ? "oil" : "capsule",
      price: String(row.price ?? ""),
      original_price: row.original_price != null ? String(row.original_price) : "",
      unit: row.unit ?? "capsules",
      count: row.count ?? "",
      dosage: row.dosage ?? "",
      benefits: fromLines(row.benefits),
      ingredients: fromLines(row.ingredients),
      images: fromLines(row.images),
      in_stock: row.in_stock ?? true,
      low_stock: row.low_stock ?? false,
      stock_quantity: String(row.stock_quantity ?? 0),
      low_stock_threshold: String(row.low_stock_threshold ?? 10),
      featured: row.featured ?? false,
      moq: String(row.moq ?? 1),
    });
    setFormOpen(true);
  };

  const buildPayload = () => {
    const images = toLines(form.images);
    return {
      slug: (form.slug || slugify(form.name)).slice(0, 80),
      name: form.name.trim(),
      scientific_name: form.scientific_name.trim(),
      subtitle: form.subtitle.trim() || null,
      description: form.description.trim(),
      short_description: form.short_description.trim(),
      category: form.category,
      price: Math.round(Number(form.price) || 0),
      original_price: form.original_price ? Math.round(Number(form.original_price)) : null,
      unit: form.unit.trim() || "pc",
      count: form.count.trim(),
      dosage: form.dosage.trim(),
      benefits: toLines(form.benefits),
      ingredients: toLines(form.ingredients),
      images,
      thumbnail: images[0] || null,
      in_stock: form.in_stock,
      low_stock: form.low_stock,
      stock_quantity: Math.max(0, Math.round(Number(form.stock_quantity) || 0)),
      low_stock_threshold: Math.max(0, Math.round(Number(form.low_stock_threshold) || 0)),
      featured: form.featured,
      moq: Math.max(1, Math.round(Number(form.moq) || 1)),
    };
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast({ title: "Name is required", variant: "error" });
      return;
    }
    setSaving(true);
    const payload = buildPayload();
    const { error } = form.id
      ? await supabase.from("products").update(payload).eq("id", form.id)
      : await supabase.from("products").insert(payload);
    setSaving(false);

    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "error" });
      return;
    }
    toast({ title: form.id ? "Product updated" : "Product created", description: payload.name });
    setFormOpen(false);
    await load();
  };

  const handleDelete = async (row: ProductRow) => {
    if (!window.confirm(`Delete "${row.name}"? This cannot be undone.`)) return;
    setDeletingId(row.id);
    const { error } = await supabase.from("products").delete().eq("id", row.id);
    setDeletingId(null);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "error" });
      return;
    }
    toast({ title: "Product deleted", description: row.name });
    await load();
  };

  const handleToggle = async (row: ProductRow, field: "in_stock" | "featured") => {
    const next = !row[field];
    const { error } = await supabase.from("products").update({ [field]: next }).eq("id", row.id);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "error" });
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, [field]: next } : r)));
  };

  const handleImageUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Only image files are allowed", variant: "error" });
      return;
    }
    setUploading(true);
    const slug = form.slug || slugify(form.name) || "product";
    const path = `${slug}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (error) {
      setUploading(false);
      toast({ title: "Upload failed", description: error.message, variant: "error" });
      return;
    }
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    setForm((f) => ({ ...f, images: f.images.trim() ? `${f.images.trim()}\n${data.publicUrl}` : data.publicUrl }));
    setUploading(false);
    toast({ title: "Image uploaded", action: undefined });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const inputCls =
    "w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent bg-background";
  const labelCls = "block text-xs font-medium text-muted-foreground mb-1";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground mt-1">
            {products.length} product{products.length !== 1 ? "s" : ""} — edits go live on the storefront immediately
          </p>
        </div>
        <PremiumButton onClick={openCreate} variant="default" startIcon={
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        }>
          New Product
        </PremiumButton>
      </div>

      {/* Product list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {products.map((product, i) => {
          const row = rows[i];
          return (
            <PremiumCard key={product.id} variant="elevated">
              <div className="flex gap-4 p-4">
                <div className="relative w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-muted">
                  {product.images[0] ? (
                    <Image src={product.images[0]} alt={product.name} fill className="object-cover" sizes="64px" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-2xl">
                      {product.category === "oil" ? "🌿" : "🌱"}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{product.name}</p>
                      <p className="text-xs text-muted-foreground italic truncate">{product.scientificName}</p>
                    </div>
                    <span className="font-display text-lg font-bold text-foreground flex-shrink-0">
                      {formatPrice(product.price)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <button
                      onClick={() => handleToggle(row, "in_stock")}
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors",
                        product.inStock ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-red-100 text-red-800 hover:bg-red-200"
                      )}
                      title="Toggle stock status"
                    >
                      {product.inStock ? "In stock" : "Out of stock"}
                    </button>
                    <button
                      onClick={() => handleToggle(row, "featured")}
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors",
                        product.featured ? "bg-primary/10 text-primary hover:bg-primary/20" : "bg-muted text-muted-foreground hover:bg-border"
                      )}
                      title="Toggle featured"
                    >
                      {product.featured ? "★ Featured" : "☆ Not featured"}
                    </button>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-muted text-muted-foreground">
                      {product.category === "oil" ? "Oil" : "Capsules"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700">
                      {product.stockQuantity} in stock
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-3">
                    <button onClick={() => openEdit(row)} className="text-xs font-medium text-primary hover:underline">
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(row)}
                      disabled={deletingId === row.id}
                      className="text-xs font-medium text-destructive hover:underline disabled:opacity-50"
                    >
                      {deletingId === row.id ? "Deleting..." : "Delete"}
                    </button>
                    <Link href={`/shop/${product.slug}`} target="_blank" className="text-xs text-muted-foreground hover:text-foreground">
                      View ↗
                    </Link>
                  </div>
                </div>
              </div>
            </PremiumCard>
          );
        })}
      </div>

      {/* Create / edit form */}
      {formOpen && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-start sm:items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-3xl my-8"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="font-display text-xl font-bold text-foreground">
                {form.id ? "Edit Product" : "New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto">
              <div className="sm:col-span-2">
                <label className={labelCls}>Name *</label>
                <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: form.id ? form.slug : slugify(e.target.value) })} required />
              </div>
              <div>
                <label className={labelCls}>Slug (URL)</label>
                <input className={inputCls} value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} placeholder="auto from name" />
              </div>
              <div>
                <label className={labelCls}>Scientific name</label>
                <input className={inputCls} value={form.scientific_name} onChange={(e) => setForm({ ...form, scientific_name: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Subtitle / tagline</label>
                <input className={inputCls} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Category</label>
                <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as "capsule" | "oil" })}>
                  <option value="capsule">Capsule</option>
                  <option value="oil">Oil</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Unit</label>
                <input className={inputCls} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="capsules / ml / pc" />
              </div>
              <div>
                <label className={labelCls}>Price (₱) *</label>
                <input type="number" min="0" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div>
                <label className={labelCls}>Compare-at price (₱, optional)</label>
                <input type="number" min="0" className={inputCls} value={form.original_price} onChange={(e) => setForm({ ...form, original_price: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Pack label (e.g. "50 capsules")</label>
                <input className={inputCls} value={form.count} onChange={(e) => setForm({ ...form, count: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Dosage line (e.g. "500 mg | 50 Capsules")</label>
                <input className={inputCls} value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Minimum order quantity</label>
                <input type="number" min="1" className={inputCls} value={form.moq} onChange={(e) => setForm({ ...form, moq: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Short description (card text)</label>
                <textarea rows={2} className={cn(inputCls, "resize-none")} value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Full description</label>
                <textarea rows={4} className={cn(inputCls, "resize-none")} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Benefits (one per line)</label>
                <textarea rows={5} className={cn(inputCls, "resize-none")} value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Ingredients (one per line)</label>
                <textarea rows={5} className={cn(inputCls, "resize-none")} value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Image URLs (one per line — first is the main image)</label>
                <textarea rows={3} className={cn(inputCls, "resize-none")} value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} />
                <div className="flex items-center gap-3 mt-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f);
                      e.target.value = "";
                    }}
                  />
                  <PremiumButton type="button" size="sm" variant="outline" loading={uploading} onClick={() => fileInputRef.current?.click()}>
                    Upload image
                  </PremiumButton>
                  <span className="text-xs text-muted-foreground">Uploads to the product-images bucket</span>
                </div>
              </div>
              <div>
                <label className={labelCls}>Stock quantity</label>
                <input type="number" min="0" className={inputCls} value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Low-stock alert at</label>
                <input type="number" min="0" className={inputCls} value={form.low_stock_threshold} onChange={(e) => setForm({ ...form, low_stock_threshold: e.target.value })} />
              </div>
              <div className="sm:col-span-2 flex flex-wrap items-center gap-5 pt-1">
                {([
                  ["in_stock", "In stock"],
                  ["low_stock", "Low stock"],
                  ["featured", "Featured on homepage"],
                ] as const).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                      className="w-4 h-4 text-primary focus:ring-primary"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
              <PremiumButton type="button" variant="ghost" onClick={() => setFormOpen(false)}>
                Cancel
              </PremiumButton>
              <PremiumButton type="submit" variant="default" loading={saving}>
                {form.id ? "Save Changes" : "Create Product"}
              </PremiumButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
