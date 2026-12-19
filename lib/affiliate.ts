// ── Affiliate configuration ────────────────────────────────────────────────
// Set your Amazon Associates tag here. One place, used everywhere.
export const AMAZON_TAG = 'commonlys-20'

// Secretlab and AndaSeat affiliate URLs — leave as '#' until you confirm each program
export const BRAND_AFFILIATE_URLS = {
  secretlab: '#', // TODO: replace with your Secretlab affiliate base URL
  andaseat: '#',  // TODO: replace with your AndaSeat affiliate base URL
} as const

// ── Amazon link builder ────────────────────────────────────────────────────
// Pass an ASIN and get a properly tagged Amazon US product URL back.
// Never hard-code the tag anywhere else — always use this function.
export function amazonUrl(asin: string): string {
  return `https://www.amazon.com/dp/${asin}?tag=${AMAZON_TAG}`
}

// ── Brand link builder ─────────────────────────────────────────────────────
// Pass a brand key and an optional product path to get the affiliate URL.
export function brandUrl(brand: keyof typeof BRAND_AFFILIATE_URLS, path = ''): string {
  const base = BRAND_AFFILIATE_URLS[brand]
  if (base === '#') return '#'
  return path ? `${base}${path}` : base
}

// ── Link attributes ────────────────────────────────────────────────────────
// Apply these to every affiliate anchor tag.
export const affiliateLinkProps = {
  target: '_blank',
  rel: 'sponsored nofollow noopener',
} as const

// ── Disclosure text ────────────────────────────────────────────────────────
export const AFFILIATE_DISCLOSURE =
  'As an Amazon Associate, I earn from qualifying purchases. Some links on this page are affiliate links — if you buy through them, I may earn a small commission at no extra cost to you.'
