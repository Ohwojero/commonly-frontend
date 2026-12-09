import type { MetadataRoute } from 'next'
import { fetchCategories, fetchProducts, type ApiProduct } from '@/lib/api'
import { isNotDummyProduct, products as fallbackProducts, type Product } from '@/lib/products'
import {
  getStorefrontRouteSlug,
  storefrontNavGroups,
  storefrontNavSlug,
} from '@/lib/storefront-navigation'

const siteUrl = 'https://www.commonlys.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, apiProducts] = await Promise.all([
    fetchCategories().catch(() => []),
    fetchProducts().catch(() => []),
  ])
  const urls = new Map<string, MetadataRoute.Sitemap[number]>()

  const add = (path: string) => {
    urls.set(path, { url: new URL(path, siteUrl).toString() })
  }

  const productMap = new Map<string, Product | ApiProduct>()
  for (const product of fallbackProducts) {
    if (isNotDummyProduct(product.slug)) productMap.set(product.slug, product)
  }
  for (const product of apiProducts) {
    if (isNotDummyProduct(product.slug)) productMap.set(product.slug, product)
  }
  const liveProducts = Array.from(productMap.values())
  const getProductCategorySlug = (product: Product | ApiProduct) =>
    'createdAt' in product
      ? product.subcategory?.category?.slug
      : product.categorySlug
  const getProductSubcategorySlug = (product: Product | ApiProduct) =>
    'createdAt' in product
      ? product.subcategory?.slug
      : product.subcategorySlug
  const getProductSubcategoryLabel = (product: Product | ApiProduct) =>
    'createdAt' in product
      ? product.subcategory?.label
      : product.subcategory

  add('/')
  add('/about')
  add('/how-it-works')
  add('/contact')
  add('/privacy-policy')
  add('/terms')
  add('/affiliate-disclosure')

  for (const group of storefrontNavGroups) {
    const hasGroupProducts = liveProducts.some((product) => {
      const categorySlug = getProductCategorySlug(product)
      const subcategorySlug = getProductSubcategorySlug(product)
      return (
        group.catalogSlugs.includes(categorySlug || '') ||
        group.catalogSlugs.includes(subcategorySlug || '')
      )
    })
    if (!hasGroupProducts) continue

    const categoryPath = `/category/${getStorefrontRouteSlug(group.slug)}`
    add(categoryPath)
    for (const niche of group.subNiches) {
      const nicheSlugs = new Set([niche.slug, ...niche.items.map(storefrontNavSlug)])
      const hasNicheProducts = liveProducts.some((product) => (
        nicheSlugs.has(getProductCategorySlug(product) || '') ||
        nicheSlugs.has(getProductSubcategorySlug(product) || '') ||
        niche.items.some(
          (item) => item.toLowerCase() === getProductSubcategoryLabel(product)?.toLowerCase()
        )
      ))
      if (hasNicheProducts) add(`${categoryPath}/${niche.slug}`)
    }
  }

  for (const category of categories) {
    const categoryProducts = liveProducts.filter(
      (product) => getProductCategorySlug(product) === category.slug
    )
    if (!categoryProducts.length) continue

    const categoryPath = `/category/${getStorefrontRouteSlug(category.slug)}`
    add(categoryPath)
    for (const subcategory of category.subcategories ?? []) {
      if (categoryProducts.some(
        (product) => getProductSubcategorySlug(product) === subcategory.slug
      )) {
        add(`${categoryPath}/${subcategory.slug}`)
      }
    }
  }

  for (const product of liveProducts) {
    add(`/products/${product.slug}`)
    const categorySlug = getProductCategorySlug(product)
    const subcategorySlug = getProductSubcategorySlug(product)
    if (categorySlug && subcategorySlug) {
      add(
        `/category/${getStorefrontRouteSlug(categorySlug)}/${storefrontNavSlug(subcategorySlug)}`,
      )
    }
  }

  return Array.from(urls.values())
}
