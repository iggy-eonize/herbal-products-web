export interface Product {
  id: string;
  slug: string;
  name: string;
  scientificName: string;
  subtitle?: string;
  description: string;
  shortDescription: string;
  category: "capsule" | "oil";
  price: number;
  originalPrice?: number;
  unit: "capsules" | "ml";
  count: string; // "50 capsules" or "120 ml"
  dosage: string; // "500 mg | 50 capsules" or "120 ml"
  benefits: string[];
  ingredients: string[];
  images: string[];
  thumbnail: string;
  inStock: boolean;
  lowStock?: boolean;
  stockQuantity: number;
  lowStockThreshold: number;
  featured: boolean;
  isQuoteOnly?: boolean;
  moq: number;
}

export const products: Product[] = [
  {
    id: "moringa",
    slug: "moringa",
    name: "Moringa",
    scientificName: "Moringa oleifera",
    subtitle: "The Most Nutritious Plant in the World",
    description:
      "Our premium Moringa capsules are sourced from the pristine farms of Catanduanes. Known as the 'Miracle Tree,' Moringa oleifera is packed with 90+ nutrients, 46 antioxidants, and all 9 essential amino acids. Each capsule delivers pure, concentrated nutrition to support your daily wellness journey.",
    shortDescription:
      "Pure Moringa oleifera capsules for energy, immunity, and overall wellness. 500mg × 50 capsules.",
    category: "capsule",
    price: 450,
    originalPrice: 520,
    unit: "capsules",
    count: "50 capsules",
    dosage: "500 mg | 50 Capsules",
    benefits: [
      "Boost Energy for Active Lifestyle",
      "Antioxidant for Good Night Sleep",
      "Supports Lactating / Breastfeeding",
      "Better Digestion & Bowel Movement",
      "Enhancing the Immune System",
      "Rich in Antioxidants",
      "Supports Joint Health",
      "Promotes Healthy Blood Sugar Levels",
    ],
    ingredients: ["100% Pure Moringa oleifera leaf powder", "Vegetable cellulose capsule"],
    images: [
      "/images/moringa-1.jpg",
    ],
    thumbnail: "/images/moringa-1.jpg",
    inStock: true,
    featured: true,
    moq: 1,
  },
  {
    id: "turmeric-black-pepper",
    slug: "turmeric-black-pepper",
    name: "Turmeric with Black Pepper",
    scientificName: "Curcuma longa",
    subtitle: "Enhanced Curcumin Absorption",
    description:
      "Our Turmeric with Black Pepper capsules combine the powerful anti-inflammatory properties of curcumin with piperine from black pepper, which enhances curcumin absorption by up to 2000%. Sourced from organically grown turmeric roots in Catanduanes.",
    shortDescription:
      "Curcuma longa with black pepper for maximum absorption. Anti-inflammatory, joint support, liver detox. 500mg × 50 capsules.",
    category: "capsule",
    price: 480,
    originalPrice: 550,
    unit: "capsules",
    count: "50 capsules",
    dosage: "500 mg | 50 Capsules",
    benefits: [
      "Powerful Anti-Inflammatory",
      "Joint Pain & Rheumatism Relief",
      "Liver Detoxifier & Support",
      "Helps Control Blood Sugar",
      "Supports Weight Management",
      "Rich in Antioxidants",
      "Cancer Prevention Support",
      "Digestive Health",
    ],
    ingredients: [
      "Turmeric root extract (Curcuma longa) - 95% curcuminoids",
      "Black pepper extract (Piper nigrum) - 95% piperine",
      "Vegetable cellulose capsule",
    ],
    images: [
      "/images/turmeric-1.jpg",
    ],
    thumbnail: "/images/turmeric-1.jpg",
    inStock: true,
    featured: true,
    moq: 1,
  },
  {
    id: "gotu-kola-oil",
    slug: "gotu-kola-oil",
    name: "Gotu Kola (Cica) Oil",
    scientificName: "Centella asiatica",
    subtitle: "Skin Regeneration & Collagen Boost",
    description:
      "Our Gotu Kola Oil is a premium topical formulation infused with Centella asiatica, known as the 'herb of longevity.' Blended with coconut oil, vitamin E, lavender, and rose oils for deep skin nourishment. Promotes collagen synthesis, wound healing, and scalp health.",
    shortDescription:
      "Centella asiatica infused oil for skin repair, collagen boost, and hair health. 120ml bottle.",
    category: "oil",
    price: 520,
    originalPrice: 600,
    unit: "ml",
    count: "120 ml",
    dosage: "120 ml",
    benefits: [
      "Stimulates Collagen Synthesis",
      "Skin Toner & Firmer",
      "Heals Wounds, Burns & Scars",
      "Fights Cellulite",
      "Reduces Hair Loss, Improves Scalp Circulation",
      "Soothes Eczema & Psoriasis",
      "Anti-Aging Properties",
      "Reduces Stretch Marks",
    ],
    ingredients: [
      "Coconut oil (Cocos nucifera)",
      "Gotu Kola extract (Centella asiatica)",
      "Vitamin E (Tocopherol)",
      "Lavender essential oil (Lavandula angustifolia)",
      "Rose essential oil (Rosa damascena)",
    ],
    images: [
      "/images/gotu-kola-oil-1.jpg",
      "/images/gotu-kola-1.jpg",
    ],
    thumbnail: "/images/gotu-kola-oil-1.jpg",
    inStock: true,
    featured: true,
    moq: 1,
  },
  {
    id: "chanca-piedra",
    slug: "chanca-piedra",
    name: "Chanca Piedra",
    scientificName: "Phyllanthus niruri",
    subtitle: "Stone Breaker",
    description:
      "Traditionally known as 'Stone Breaker,' Chanca Piedra has been used for centuries in Ayurvedic and Amazonian medicine for kidney and gallbladder health. Our capsules contain pure Phyllanthus niruri to support urinary tract health, liver detoxification, and healthy blood pressure.",
    shortDescription:
      "Phyllanthus niruri for kidney stones, gallstones, and liver support. 500mg × 50 capsules.",
    category: "capsule",
    price: 460,
    originalPrice: 530,
    unit: "capsules",
    count: "50 capsules",
    dosage: "500 mg | 50 Capsules",
    benefits: [
      "Breaks Up Kidney Stones & Gallstones",
      "Detoxifies the Liver",
      "Supports Healthy Kidney Function",
      "Lowers Blood Pressure",
      "Antimicrobial Properties",
      "Natural Anti-Inflammatory",
      "Reduces Fever Symptoms",
      "Promotes Healthy Blood Sugar Levels",
      "Increases Urinary Flow",
    ],
    ingredients: ["100% Pure Phyllanthus niruri herb powder", "Vegetable cellulose capsule"],
    images: [
      "/images/chanca-piedra-1.jpg",
    ],
    thumbnail: "/images/chanca-piedra-1.jpg",
    inStock: true,
    featured: true,
    moq: 1,
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

/** Map a Supabase `products` row (snake_case) to the UI Product shape. */
export function mapProductRow(row: any): Product {
  const images: string[] = Array.isArray(row?.images) ? row.images : [];
  const benefits: string[] = Array.isArray(row?.benefits) ? row.benefits : [];
  const ingredients: string[] = Array.isArray(row?.ingredients) ? row.ingredients : [];
  return {
    id: row?.id ?? "",
    slug: row?.slug ?? "",
    name: row?.name ?? "",
    scientificName: row?.scientific_name ?? "",
    subtitle: row?.subtitle ?? undefined,
    description: row?.description ?? "",
    shortDescription: row?.short_description ?? "",
    category: row?.category === "oil" ? "oil" : "capsule",
    price: row?.price ?? 0,
    originalPrice: row?.original_price ?? undefined,
    unit: row?.unit ?? "pc",
    count: row?.count ?? "",
    dosage: row?.dosage ?? "",
    benefits,
    ingredients,
    images,
    thumbnail: row?.thumbnail || images[0] || "",
    inStock: row?.in_stock ?? false,
    lowStock: row?.low_stock ?? false,
    stockQuantity: row?.stock_quantity ?? 0,
    lowStockThreshold: row?.low_stock_threshold ?? 10,
    featured: row?.featured ?? false,
    isQuoteOnly: row?.is_quote_only ?? false,
    moq: row?.moq ?? 1,
  };
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured && p.inStock);
}

export function getProductsByCategory(category: Product["category"]): Product[] {
  return products.filter((p) => p.category === category && p.inStock);
}
