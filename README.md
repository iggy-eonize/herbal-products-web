# Orominda Herbal Wellness - E-commerce Platform

A modern, premium e-commerce web application for **Orominda Herbal Wellness** — premium herbal supplements from Happy Farmers Producers Integrated and Livelihood Association, Catanduanes (est. 2013).

## 🌿 Products

- **Moringa** (Moringa oleifera) - 500mg × 50 capsules
- **Turmeric with Black Pepper** (Curcuma longa) - 500mg × 50 capsules
- **Gotu Kola (Cica) Oil** (Centella asiatica) - 120ml
- **Chanca Piedra** (Phyllanthus niruri) - 500mg × 50 capsules

## ✨ Features

### Customer-Facing
- **Modern Premium UI** — Nature-inspired design with green/earth tones
- **Product Catalog** — Beautiful product cards with images, benefits, ingredients
- **Shopping Cart** — Persistent cart with localStorage
- **Multi-step Checkout** — Shipping → Payment → Review
- **Payment Methods**:
  - GCash
  - Maya
  - Bank Transfer (with proof upload)
  - Cash on Delivery
- **Courier Integration** — J&T Express, Flash Express, LBC, Store Pickup
- **Order Confirmation** — Success page with order details

### Admin Dashboard
- **Dashboard** — Revenue, orders, pending, delivered stats
- **Order Management** — List, filter, search, inline status updates
- **Order Details** — Full order view with status management
- **Real-time Updates** — localStorage persistence (replace with API in production)

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State**: React hooks + localStorage (demo)
- **Fonts**: Inter + Playfair Display
- **Icons**: Inline SVG

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
cd herbal-products-web
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## 📁 Project Structure

```
src/
├── app/
│   ├── admin/                 # Admin dashboard
│   │   ├── orders/            # Order management
│   │   └── products/          # Product management (TODO)
│   ├── shop/
│   │   └── [slug]/            # Product detail pages
│   ├── cart/                  # Shopping cart
│   ├── checkout/              # Multi-step checkout
│   │   └── success/           # Order confirmation
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Homepage
│   └── globals.css            # Global styles
├── components/
│   └── ui/                    # Reusable UI components
│       ├── premium-button.tsx
│       └── premium-card.tsx
├── lib/
│   ├── products.ts            # Product data & types
│   └── utils.ts               # Utility functions
```

## 🎨 Design System

### Colors (OKLCH)
- **Primary**: Forest green (`oklch(0.45 0.18 155)`)
- **Accent**: Warm gold (`oklch(0.85 0.08 90)`)
- **Background**: Off-white with green tint (`oklch(0.99 0.01 120)`)

### Typography
- **Display/Headings**: Playfair Display (serif, elegant)
- **Body/UI**: Inter (sans-serif, clean)

### Components
- `PremiumButton` — 4 variants (default, outline, ghost, accent), 4 sizes
- `PremiumCard` — 4 variants (default, elevated, glass, outlined)

## 🔧 Customization

### Adding Products
Edit `src/lib/products.ts` to add new products with:
- Name, scientific name, subtitle
- Description & short description
- Price, original price, unit, count
- Benefits array, ingredients array
- Images array, thumbnail
- Category (capsule/oil), stock status

### Payment Integration
Replace the mock checkout in `src/app/checkout/page.tsx` with real payment gateway:
- **PayMongo** for GCash/Maya
- **Bank API** for transfers
- Webhook handlers for payment confirmation

### Courier Integration
Add real courier API in checkout:
- J&T Express API
- Flash Express API
- LBC API
- Generate tracking numbers, webhook for status updates

### Database
Replace localStorage with:
- **Prisma + PostgreSQL** (recommended)
- **Supabase** (PostgreSQL + Auth + Realtime)
- **MongoDB** (if preferred)

## 📝 Notes

- **No approved therapeutic claims** — All products labeled per FDA Philippines requirements
- **Demo data** — Orders stored in localStorage, replace with database
- **Images** — Placeholder emojis used; replace with real product photos
- **SEO** — Metadata configured for each page

## 📄 License

Private project for Orominda Herbal Wellness / Happy Farmers Association.

---

**Built with ❤️ for Catanduanes herbal wellness**
