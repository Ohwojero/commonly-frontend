import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { SiteChrome } from '@/components/site-header'
import { CategoryProductGrid } from '@/components/category-product-grid'
import { fetchCategory, fetchProducts, formatPrice } from '@/lib/api'
import { apiCategoryToCategory, formatGuideHeadline } from '@/lib/categories'
import { resolveCatalogSlugs, getNavGroupBySlug, getStorefrontRouteSlug } from '@/lib/storefront-navigation'
import { products as fallbackProducts, isNotDummyProduct } from '@/lib/products'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }> | { slug: string }
}): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params
  const slug = decodeURIComponent(resolvedParams?.slug || '').toLowerCase().trim()
  const routeSlug = getStorefrontRouteSlug(slug)
  const navGroup = getNavGroupBySlug(slug)
  const categoryName = navGroup?.label || slug.replace(/-/g, ' ')
  const title = navGroup?.tagline || `${categoryName} products`
  const description =
    navGroup?.description ||
    `Explore ${categoryName} products, key features, and retailer links at Commonlys.`
  const canonical = `/category/${routeSlug}`

  return {
    title: `${title} | Commonlys`,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} | Commonlys`,
      description,
      url: canonical,
      siteName: 'Commonlys',
      type: 'website',
      ...(navGroup?.image ? { images: [navGroup.image] } : {}),
    },
  }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }> | { slug: string }
}) {
  const resolvedParams = params instanceof Promise ? await params : params
  const slug = decodeURIComponent(resolvedParams?.slug || '').toLowerCase().trim()
  const routeSlug = getStorefrontRouteSlug(slug)
  if (routeSlug !== slug) redirect(`/category/${routeSlug}`)
  const navGroup = getNavGroupBySlug(slug)
  const catalogSlugs = resolveCatalogSlugs(slug)

  let category: ReturnType<typeof apiCategoryToCategory>
  try {
    // Try fetching the category directly, or fall back to the first catalogSlug
    const raw = await fetchCategory(slug).catch(() => fetchCategory(catalogSlugs[0]))
    category = apiCategoryToCategory(raw)
    category.slug = routeSlug
    if (navGroup) {
      category.label = navGroup.label
      if (navGroup.eyebrow) category.eyebrow = navGroup.eyebrow
      if (navGroup.tagline) category.title = navGroup.tagline
      if (navGroup.description) category.description = navGroup.description
      if (navGroup.image) category.image = navGroup.image
      if (navGroup.items.length) {
        category.items = navGroup.items
      }
    }
  } catch {
    category = {
      slug,
      label: navGroup?.label || slug,
      eyebrow: navGroup?.eyebrow || 'Curated Edit',
      title: navGroup?.tagline || 'Curated Workspace Gadgets & Desk Setup Gear',
      description: navGroup?.description || '',
      image: navGroup?.image || '',
      tone: 'bg-muted/10',
      items: navGroup?.items || [],
    }
  }
  category.slug = routeSlug

  const rawProductsArrays = await Promise.all(
    catalogSlugs.map((cSlug) => fetchProducts({ category: cSlug }).catch(() => []))
  )
  const seenIds = new Set<string>()
  const rawProducts = rawProductsArrays.flat().filter((p) => {
    if (seenIds.has(p.id)) return false
    if (!isNotDummyProduct(p.slug)) return false
    seenIds.add(p.id)
    return true
  })
  let categoryProducts = rawProducts.map((product) => ({
    ...product,
    price: formatPrice(Number(product.price)),
    rating: Number(product.rating).toFixed(1),
    reviewCount: product.reviewCount ?? 0,
    category: product.subcategory?.category?.label || '',
    categorySlug: product.subcategory?.category?.slug || slug,
    subcategory: product.subcategory?.label,
    subcategorySlug: product.subcategory?.slug,
    prime: !!product.affiliateUrl,
  }))

  if (!categoryProducts.length) {
    categoryProducts = fallbackProducts.filter(
      (fp) => catalogSlugs.includes(fp.categorySlug || '') || fp.categorySlug === slug
    ) as any
  }

  const currentYear = new Date().getFullYear()
  const updatedDate = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const customHeadline = categoryProducts.find((p: any) => typeof p.guideHeadline === 'string' && p.guideHeadline.trim())?.guideHeadline
  const guideTitle = customHeadline
    ? formatGuideHeadline(customHeadline, currentYear)
    : `Best ${category.label} in ${currentYear}: the top picks worth buying`
  const guideSubtitle =
    category.description ||
    `These ${category.label.toLowerCase()} picks have earned our recommendation after careful comparison of features, durability, and value.`

  return (
    <SiteChrome>
      <main className="min-h-screen bg-background pt-28">
        <section className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-10">
          <CategoryProductGrid
            products={categoryProducts as any}
            title={guideTitle}
            subtitle={guideSubtitle}
            updatedLabel={`last updated ${updatedDate}`}
          />
          {!categoryProducts.length && (
            <p className="mt-8 text-muted-foreground">New products are coming soon.</p>
          )}
        </section>
      </main>
    </SiteChrome>
  )
}
