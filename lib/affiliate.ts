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
  return `https://www.amazon.com/dp/${asin.trim().toUpperCase()}?tag=${AMAZON_TAG}`
}

const ASIN_RE = /^[A-Z0-9]{10}$/i

const AMAZON_SHORT_HOSTS = new Set([
  'amzn.to',
  'a.co',
  'amzn.eu',
  'amzn.asia',
  'link.amazon',
])

const AMAZON_HOST_RE = /^(?:(?:www|smile)\.)?amazon\.(?:com|co\.uk|ca|de|fr|it|es|co\.jp|com\.au|in|com\.mx|com\.br|nl|se|pl|sg|ae|sa|com\.be|eg|com\.tr)$/i

export function isAmazonHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase()
  return AMAZON_SHORT_HOSTS.has(lower) || AMAZON_HOST_RE.test(lower)
}

/**
 * Normalizes an affiliateUrl or ASIN to a direct, safe Amazon product URL.
 * Supports:
 * - Bare 10-character ASINs (e.g. "B09BFXC9B1")
 * - Full Amazon product URLs across regional Amazon domains (e.g. amazon.com/dp/...)
 * - Official Amazon short links (amzn.to, a.co, amzn.eu, amzn.asia, link.amazon)
 * - URLs entered with or without https://
 * Only falls back to an Amazon search URL when no valid product link or ASIN is set.
 */
export function resolveAffiliateUrl(rawValue?: string, fallbackQuery?: string): string {
  const trimmed = (rawValue || '').trim()

  if (trimmed) {
    if (ASIN_RE.test(trimmed)) {
      return amazonUrl(trimmed)
    }

    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    try {
      const url = new URL(withProtocol)
      if (
        (url.protocol === 'https:' || url.protocol === 'http:') &&
        !url.username &&
        !url.password &&
        isAmazonHostname(url.hostname)
      ) {
        url.protocol = 'https:'
        // Preserve short links and existing tags verbatim so redirects stay intact.
        if (
          !AMAZON_SHORT_HOSTS.has(url.hostname.toLowerCase()) &&
          !url.searchParams.has('tag') &&
          /^(?:(?:www|smile)\.)?amazon\.com$/i.test(url.hostname)
        ) {
          url.searchParams.set('tag', AMAZON_TAG)
        }
        return url.toString()
      }
    } catch {}
  }

  return `https://www.amazon.com/s?k=${encodeURIComponent((fallbackQuery || 'best tech').trim())}`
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
