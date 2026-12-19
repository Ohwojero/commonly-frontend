import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { SiteChrome } from '@/components/site-header'
import { CategoryProductGrid } from '@/components/category-product-grid'
import { fetchCategory, fetchProducts, formatPrice } from '@/lib/api'
import { apiCategoryToCategory, formatGuideHeadline } from '@/lib/categories'
import { resolveCatalogSlugs, getNavGroupBySlug, getStorefrontRouteSlug } from '@/lib/storefront-navigation'
import { products as fallbackProducts, isNotDummyProduct } from '@/lib/products'

export const dynamic = 'force-dynamic'

const toSlug = (str: string) =>
  str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const searchLabels: Record<string, string> = {
  'heavy-duty-arm-mounts': 'Monitor Arms',
  '4k-ai-smart-dash-cams': 'AI Dash Cams',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; subcategory: string }> | { slug: string; subcategory: string }
}): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params
  const catSlug = decodeURIComponent(resolvedParams?.slug || '').toLowerCase().trim()
  const subSlug = decodeURIComponent(resolvedParams?.subcategory || '').toLowerCase().trim()
  const routeSlug = getStorefrontRouteSlug(catSlug)
  const navGroup = getNavGroupBySlug(catSlug)
  const subNiche = navGroup?.subNiches.find(
    (niche) => niche.slug === subSlug || toSlug(niche.label) === subSlug
  )
  const navItem =
    subNiche?.label ||
    navGroup?.items.find((item) => toSlug(item) === subSlug) ||
    subSlug.replace(/-/g, ' ')
  const itemName = searchLabels[subSlug] || navItem
  const title = `${itemName} products`
  const description = `Explore ${itemName} products, features, and buying details from Commonlys.`
  const canonical = `/category/${routeSlug}/${subSlug}`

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

export default async function SubcategoryPage({
  params,
}: {
  params: Promise<{ slug: string; subcategory: string }> | { slug: string; subcategory: string }
}) {
  const resolvedParams = params instanceof Promise ? await params : params
  const catSlug = decodeURIComponent(resolvedParams?.slug || '').toLowerCase().trim()
  const subSlug = decodeURIComponent(resolvedParams?.subcategory || '').toLowerCase().trim()
  const routeSlug = getStorefrontRouteSlug(catSlug)
  if (routeSlug !== catSlug) redirect(`/category/${routeSlug}/${subSlug}`)
  const navGroup = getNavGroupBySlug(catSlug)
  const catalogSlugs = resolveCatalogSlugs(catSlug)

  let category: ReturnType<typeof apiCategoryToCategory>
  let item = subSlug

  try {
    const candidateSlugs = Array.from(new Set([catSlug, ...catalogSlugs]))
    const fetchedCategories = (
      await Promise.all(
        candidateSlugs.map((slugToFetch) => fetchCategory(slugToFetch).catch(() => null))
      )
    ).filter(Boolean) as any[]

    const raw = fetchedCategories[0] || (await fetchCategory(catalogSlugs[0]))
    category = apiCategoryToCategory(raw)
    category.slug = routeSlug

    // Search all candidate categories for this subcategory
    let foundSub: { label: string; slug: string } | undefined
    for (const cat of fetchedCategories) {
      const match = cat.subcategories?.find((s: any) => s.slug === subSlug)
      if (match) {
        foundSub = match
        break
      }
    }

    if (foundSub) {
      item = foundSub.label
    } else {
      if (navGroup) {
        const subNicheMatch = navGroup.subNiches.find(
          (sn) => sn.slug === subSlug || toSlug(sn.label) === subSlug
        )
        const navItemMatch = navGroup.items.find((i) => toSlug(i) === subSlug)
        if (subNicheMatch) item = subNicheMatch.label
        else if (navItemMatch) item = navItemMatch
      }
    }

    if (navGroup) {
      category.label = navGroup.label
      if (navGroup.image) {
        category.image = navGroup.image
      }

    }
  } catch {
    category = {
      slug: routeSlug,
      label: navGroup?.label || catSlug,
      eyebrow: navGroup?.eyebrow || 'Curated Edit',
      title: navGroup?.tagline || '',
      description: navGroup?.description || '',
      image: navGroup?.image || '',
      tone: 'bg-muted/10',
      items: navGroup?.items || [],
    }
    if (navGroup) {
      const subNicheMatch = navGroup.subNiches.find(
        (sn) => sn.slug === subSlug || toSlug(sn.label) === subSlug
      )
      const navItemMatch = navGroup.items.find((i) => toSlug(i) === subSlug)
      if (subNicheMatch) item = subNicheMatch.label
      else if (navItemMatch) item = navItemMatch
    }
  }
  category.slug = routeSlug
  item = searchLabels[subSlug] || item

  // Fetch products filtered by subcategory across all catalogSlugs
  const rawProductsArrays = await Promise.all(
    catalogSlugs.map((cSlug) => fetchProducts({ category: cSlug, subcategory: subSlug }).catch(() => []))
  )
  const seenIds = new Set<string>()
  let rawProducts = rawProductsArrays.flat().filter((p) => {
    if (seenIds.has(p.id)) return false
    if (!isNotDummyProduct(p.slug)) return false
    seenIds.add(p.id)
    return true
  })

  // If none found with category filter, fetch by subcategory alone as fallback
  if (!rawProducts.length) {
    rawProducts = (await fetchProducts({ subcategory: subSlug }).catch(() => []))
      .filter((p) => isNotDummyProduct(p.slug))
  }

  let subcategoryProducts = rawProducts.map((p) => ({
    ...p,
    price: formatPrice(Number(p.price)),
    rating: Number(p.rating).toFixed(1),
    category: p.subcategory?.category?.label || category.label || '',
    categorySlug: p.subcategory?.category?.slug || catSlug,
    subcategory: p.subcategory?.label || item,
    subcategorySlug: p.subcategory?.slug || subSlug,
    prime: !!p.affiliateUrl,
  }))

  if (!subcategoryProducts.length) {
    subcategoryProducts = fallbackProducts.filter((fp) => {
      const matchCat =
        catalogSlugs.includes(fp.categorySlug || '') || fp.categorySlug === catSlug
      const matchSub =
        fp.subcategorySlug === subSlug ||
        toSlug(fp.subcategory || '') === subSlug ||
        (navGroup &&
          navGroup.subNiches.some(
            (sn) =>
              (sn.slug === subSlug || toSlug(sn.label) === subSlug) &&
              (sn.slug === fp.subcategorySlug ||
                sn.items.some((i) => toSlug(i) === fp.subcategorySlug))
          ))
      return matchCat && matchSub
    }) as any
  }

  const currentYear = new Date().getFullYear()
  const updatedDate = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const customHeadline = subcategoryProducts.find((p: any) => typeof p.guideHeadline === 'string' && p.guideHeadline.trim())?.guideHeadline
  const guideTitle = customHeadline
    ? formatGuideHeadline(customHeadline, currentYear)
    : `Best ${item} in ${currentYear}: the top picks worth buying`
  const guideSubtitle = `These ${item.toLowerCase()} have earned our recommendation after careful comparison of build quality, comfort, features, and value.`

  return (
    <SiteChrome>
      <main className="min-h-screen bg-background pt-28">
        <section className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-10">
          <CategoryProductGrid
            products={subcategoryProducts.length ? subcategoryProducts as any : [] as any}
            title={guideTitle}
            subtitle={guideSubtitle}
            updatedLabel={`last updated ${updatedDate}`}
          />

          {!subcategoryProducts.length && (
            <p className="mt-8 text-center text-muted-foreground">New products for this category are coming soon.</p>
          )}
        </section>
      </main>
    </SiteChrome>
  )
}
