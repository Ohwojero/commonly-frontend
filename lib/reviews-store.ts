export type ReviewCategory = 'chairs' | 'desks'

export type ReviewItem = {
  id: string
  category: ReviewCategory
  rank: number
  badge: string
  name: string
  highlight: string
  subTitle: string
  asin: string
  secretlab: string
  andaseat: string
  // chairs specs
  seatType?: string
  recline?: string
  // desks specs
  surface?: string
  material?: string
  weightCapacity: string
  warranty: string
  pros: string[]
  cons: string[]
}

const KEY = 'commonlys-reviews'
const TITLE_KEY = 'commonlys-review-titles'

function load(): ReviewItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function save(items: ReviewItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items))
}

export function getReviews(): ReviewItem[] {
  return load()
}

export function getReviewsByCategory(category: ReviewCategory): ReviewItem[] {
  return load()
    .filter((r) => r.category === category)
    .sort((a, b) => a.rank - b.rank)
}

export function upsertReview(item: ReviewItem): ReviewItem[] {
  const all = load()
  const idx = all.findIndex((r) => r.id === item.id)
  if (idx >= 0) {
    all[idx] = item
  } else {
    all.push(item)
  }
  save(all)
  return all
}

export function deleteReview(id: string): ReviewItem[] {
  const updated = load().filter((r) => r.id !== id)
  save(updated)
  return updated
}

export function reorderReviews(category: ReviewCategory, orderedIds: string[]): ReviewItem[] {
  const all = load()
  orderedIds.forEach((id, i) => {
    const item = all.find((r) => r.id === id)
    if (item) item.rank = i + 1
  })
  save(all)
  return all
}

// ── Page titles ────────────────────────────────────────────────────────────────
const CURRENT_YEAR = new Date().getFullYear()

const DEFAULT_TITLES: Record<ReviewCategory, string> = {
  chairs: `Best gaming chair in ${CURRENT_YEAR}: I've tested loads of gaming chairs and these are my top picks`,
  desks: `Best gaming desk in ${CURRENT_YEAR}: I've tested loads of gaming desks and these are my top picks`,
}

function loadTitles(): Record<ReviewCategory, string> {
  if (typeof window === 'undefined') return { ...DEFAULT_TITLES }
  try {
    const raw = localStorage.getItem(TITLE_KEY)
    return raw ? { ...DEFAULT_TITLES, ...JSON.parse(raw) } : { ...DEFAULT_TITLES }
  } catch {
    return { ...DEFAULT_TITLES }
  }
}

export function getPageTitle(category: ReviewCategory): string {
  return loadTitles()[category]
}

export function savePageTitle(category: ReviewCategory, title: string): void {
  const titles = loadTitles()
  titles[category] = title
  localStorage.setItem(TITLE_KEY, JSON.stringify(titles))
}
