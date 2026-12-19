// ── Updated product schema for the affiliate site rebuild ─────────────────
// Extends the existing Product type with affiliate-specific fields.
// The existing Product type in products.ts is preserved — this adds to it.

export type PriceRange = 'under-50' | '50-100' | '100-200' | '200-500' | '500-plus'

export type AffiliateProduct = {
  // Core identity
  id: string
  slug: string
  name: string           // Short product name — no long Amazon titles
  brand: string
  asin: string           // Amazon ASIN — used with amazonUrl() helper

  // New category structure
  categorySlug: string   // e.g. 'chairs-desks'
  subcategorySlug: string // e.g. 'gaming-chairs'

  // Display
  image: string
  images?: string[]
  summary: string        // 2-line summary shown on product card
  description: string    // Full description for product/guide pages

  // Card fields
  pros: string[]         // Exactly 3 pros shown on card
  cons: string[]         // Exactly 1 con shown on card
  bestFor: string        // e.g. "Long work days", "Budget buyers", "Tall users"
  priceRange: PriceRange // Never a hard price — use range + "check current price"

  // Affiliate
  affiliateUrl?: string  // Built via amazonUrl(asin) — set at render time
  secretlabUrl?: string  // Placeholder until Secretlab program confirmed
  andaseatUrl?: string   // Placeholder until AndaSeat program confirmed

  // SEO / metadata
  rating?: string        // Only if verified — never invented
  reviewCount?: number   // Only if verified — never invented
  views?: number

  // Flags
  prime?: boolean
  isSpotlight?: boolean
  isFeaturedDeal?: boolean // Shows on /deals page

  // Legacy compat — keeps existing admin/API working
  category?: string
  subcategory?: string
  price?: string
  tags?: string[]
  highlights?: string[]
  itemDetails?: string[]
  specs?: string[]
}

// ── Price range labels ─────────────────────────────────────────────────────
export const PRICE_RANGE_LABELS: Record<PriceRange, string> = {
  'under-50': 'Under $50',
  '50-100': '$50 – $100',
  '100-200': '$100 – $200',
  '200-500': '$200 – $500',
  '500-plus': '$500+',
}

// ── Category metadata ──────────────────────────────────────────────────────
// Used for category pages: H1, intro, SEO title/description
export type CategoryMeta = {
  slug: string
  h1: string                // Main keyword H1 — under 60 chars
  intro: string             // Short shopper-focused intro paragraph
  seoTitle: string          // Under 60 chars
  seoDescription: string    // Under 155 chars
  howToChoose: string[]     // Bullet points for "how to choose" section
  faqs: { q: string; a: string }[]
  relatedGuides: { label: string; href: string }[]
}

// ── Comparison page schema ─────────────────────────────────────────────────
export type ComparisonItem = {
  brand: string
  model: string
  asin: string
  secretlabUrl?: string
  andaseatUrl?: string
  image: string
  priceRange: PriceRange
  material: string
  adjustability: string
  warranty: string
  weightLimit: string
  pros: string[]
  cons: string[]
  bestFor: string[]  // e.g. ['Gaming', 'Long work days', 'Budget buyers']
}

// ── Brand page schema ──────────────────────────────────────────────────────
export type BrandPage = {
  slug: string           // e.g. 'secretlab'
  name: string
  overview: string
  models: {
    name: string
    asin?: string
    affiliateUrl?: string
    image: string
    suits: string        // Who this model suits
    priceRange: PriceRange
  }[]
  relatedComparisons: { label: string; href: string }[]
}
