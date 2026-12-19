// ── Product types ─────────────────────────────────────────────────────────
// These types mirror what the NestJS API returns (mapped for frontend display)

export type Product = {
  id: string
  slug: string
  name: string
  brand: string
  category: string        // derived from subcategory.category.label
  subcategory?: string    // subcategory.label
  subcategorySlug?: string
  categorySlug?: string
  price: string           // formatted as "$XXX.XX"
  rating: string          // formatted as "X.X"
  reviewCount: number
  views: number
  image: string
  images?: string[]
  description: string
  tags: string[]
  affiliateUrl?: string
  guideHeadline?: string
  prime?: boolean
  isSpotlight?: boolean
  highlights?: string[]
  itemDetails?: string[]
  specs?: string[]
  pros?: string[]
  cons?: string[]
  asin?: string
}

// ── Format helpers ─────────────────────────────────────────────────────────

export const formatNumber = (value: number) => new Intl.NumberFormat('en-US').format(value)

export const products: Product[] = [
  // ── THE EVERYDAY TECH EDIT (The 5 Curated Essentials) ──
  // ── THE STUDIO EDIT ──
]

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug)
}

export const LEGACY_DUMMY_SLUGS = new Set([
  'anova-precision-oven-combi-steam',
  'ring-video-doorbell-pro-2',
  'ecobee-smart-thermostat-premium',
  'eufycam-s330-4k-solar-security-system',
  'escort-max-360c-mkii-radar',
  'ecoflow-delta-2-power-station',
  'dell-ultrasharp-40-curved-5k',
  'caldigit-ts4-thunderbolt-4-dock',
  'herman-miller-aeron-chair',
  'omnilux-contour-face',
  'eltamd-uv-clear-spf-46',
  'supergoop-unseen-sunscreen',
  'nuface-trinity-plus',
  'augustinus-bader-the-rich-cream',
  'baccarat-rouge-540-extrait',
  'vantrue-n4-pro-4k-dash-cam',
  'schumacher-level-2-portable-ev-charger',
  'fellow-stagg-ekg-pro-studio',
  'garmin-dash-cam-67w',
  '70mai-a800s-4k-dual-dash-cam',
  'blink-ev-charger-level2-48a',
  'wallbox-pulsar-plus-ev-charger',
  'breville-barista-express-impress',
  'anker-solix-c300-portable-power-station',
  'carlinkit-5-wireless-carplay-adapter',
  'fanttik-x8-apex-smart-tire-inflator',
  'rove-r2-4k-dual-dash-cam',
  'anova-precision-cooker-3-wifi',
  'keychron-q1-pro-wireless-custom',
  'logitech-mx-master-3s',
  'tesla-universal-wall-connector',
  'blackvue-dr970x-2ch-plus-4k',
  'breville-barista-touch-impress',
  'anova-precision-oven-combi-steam',
  'chargepoint-home-flex-50a',
])

export function isNotDummyProduct(slug?: string): boolean {
  return !slug || !LEGACY_DUMMY_SLUGS.has(slug)
}

export default products
