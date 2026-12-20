'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Sparkles,
  Star,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toggleSave, incrementProductView, fetchReviews, submitReview, updateReview, deleteReview } from '@/lib/api'
import type { ApiReview, ApiReviewsResponse } from '@/lib/api'
import { useAuth } from '@/lib/auth-store'
import { RelatedProducts } from '@/components/related-products'
import { RegisterGate } from '@/components/register-gate'
import type { Product } from '@/lib/products'
import { reconstructItems, parseBullet, parseItemDetails, parseDescription, parseListInput } from '@/lib/bullet-helpers'
import { resolveAffiliateUrl } from '@/lib/affiliate'
import { formatGuideHeadline } from '@/lib/categories'

const FALLBACK_IMG = '/luxury-placeholder.svg'

const asStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []

// Backend stores pros/cons/highlights/tags/itemDetails as arrays, but older records
// and the static catalog sometimes store them as one joined string. Handle both.
const normalizeList = (value: unknown, fallback: string[] = []): string[] => {
  if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string')
  if (typeof value === 'string') return parseListInput(value)
  return fallback
}

const galleryImages = (product: Product): string[] => {
  const raw = [product.image, ...(product.images ?? [])]
  const urls = raw.map((v) => (typeof v === 'string' ? v.trim() : '')).filter(Boolean)
  return Array.from(new Set(urls)).slice(0, 4)
}

export function ProductGallery({
  product,
  relatedProducts = [],
}: {
  product: Product
  relatedProducts?: Product[]
}) {
  const { user } = useAuth()
  const effectiveAffiliateUrl = resolveAffiliateUrl(
    product.affiliateUrl,
    `${product.brand || ''} ${product.name || ''}`.trim()
  )
  const images = galleryImages(product)
  const [activeImage, setActiveImage] = useState(0)
  const [reviewsData, setReviewsData] = useState<ApiReviewsResponse | null>(null)
  const [myReview, setMyReview] = useState<ApiReview | null>(null)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewBody, setReviewBody] = useState('')
  const [reviewHover, setReviewHover] = useState(0)
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const [editingReview, setEditingReview] = useState(false)

  // Desktop empty-space product carousel state
  const [carouselIndex, setCarouselIndex] = useState(0)
  const [carouselPaused, setCarouselPaused] = useState(false)
  const carouselPageSize = 2
  const totalCarouselPages = Math.ceil((relatedProducts?.length || 0) / carouselPageSize)

  const handleNextCarouselPage = () => {
    setCarouselIndex((prev) => (prev + 1 >= totalCarouselPages ? 0 : prev + 1))
  }
  const handlePrevCarouselPage = () => {
    setCarouselIndex((prev) => (prev - 1 < 0 ? Math.max(0, totalCarouselPages - 1) : prev - 1))
  }

  useEffect(() => {
    if (!relatedProducts || relatedProducts.length <= carouselPageSize || carouselPaused) return
    const timer = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1 >= totalCarouselPages ? 0 : prev + 1))
    }, 7000)
    return () => clearInterval(timer)
  }, [relatedProducts, totalCarouselPages, carouselPaused])

  const visibleCarouselProducts = relatedProducts ? relatedProducts.slice(
    carouselIndex * carouselPageSize,
    carouselIndex * carouselPageSize + carouselPageSize
  ) : []

  useEffect(() => {
    incrementProductView(product.slug).catch(() => {})
    fetchReviews(product.slug).then((data) => {
      setReviewsData(data)
    }).catch(() => {})
  }, [product.slug])

  useEffect(() => {
    if (reviewsData && user) {
      const mine = reviewsData.reviews.find((r) => r.user.id === user.id) ?? null
      setMyReview(mine)
      if (mine && !editingReview) {
        setReviewRating(mine.rating)
        setReviewBody(mine.body ?? '')
      }
    }
  }, [reviewsData, user, editingReview])

  const handleSubmitReview = async () => {
    if (!reviewRating) return
    setReviewSubmitting(true)
    setReviewError('')
    try {
      let data: ApiReviewsResponse
      if (myReview && editingReview) {
        data = await updateReview(myReview.id, reviewRating, reviewBody || undefined)
      } else {
        data = await submitReview(product.slug, reviewRating, reviewBody || undefined)
      }
      setReviewsData(data)
      setEditingReview(false)
    } catch (e: any) {
      setReviewError(e.message || 'Failed to submit review')
    } finally {
      setReviewSubmitting(false)
    }
  }

  const handleDeleteReview = async (reviewId: string) => {
    try {
      const data = await deleteReview(reviewId)
      setReviewsData(data)
      if (myReview?.id === reviewId) {
        setMyReview(null)
        setReviewRating(0)
        setReviewBody('')
      }
    } catch {}
  }
  const [saved, setSaved] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showStickyBar, setShowStickyBar] = useState(false)
  const ctaRef = useRef<HTMLDivElement>(null)

  const handleToggleSave = async () => {
    if (!user) {
      window.dispatchEvent(new CustomEvent('commonlys:open-auth'))
      return
    }
    if (saveLoading || !product.id) return
    setSaveLoading(true)
    try {
      const res = await toggleSave(product.id)
      setSaved(res.saved)
    } catch {
    } finally {
      setSaveLoading(false)
    }
  }

  // IntersectionObserver to show mobile sticky CTA only when main CTA scrolls out of view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0)
      },
      { threshold: 0 }
    )
    const current = ctaRef.current
    if (current) observer.observe(current)
    return () => {
      if (current) observer.unobserve(current)
    }
  }, [])

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${product.brand} - ${product.name} | Commonlys`,
          url: window.location.href,
        })
      } catch {
        // User dismissed native share sheet
      }
    } else if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    }
  }

  const toRows = (items: string[], fallback: string[] = []) =>
    parseItemDetails(items.length ? items : fallback)


  return (
    <div className="min-h-screen bg-background pt-24 sm:pt-28">
      <div className="mx-auto max-w-[1280px] px-4 pb-10 sm:px-6 lg:px-8">
        {/* Editorial Breadcrumbs Trail */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted-foreground">
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="size-3 opacity-50" />
          <Link
            href={product.categorySlug ? `/category/${product.categorySlug}` : `/#${product.category.toLowerCase().replace(/\s+/g, '-')}`}
            className="capitalize transition-colors hover:text-foreground"
          >
            {product.category}
          </Link>
          <ChevronRight className="size-3 opacity-50" />
          <span className="font-medium text-foreground truncate max-w-[200px] sm:max-w-none">
            {product.brand}
          </span>
        </nav>

        {/* Editorial Buying Guide Headline (when set on the product) */}
        {product.guideHeadline?.trim() && (
          <div className="mb-8 max-w-4xl border-b border-border/70 pb-5">
            <span className="inline-block bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent-foreground">
              Buying Guides
            </span>
            <h1 className="mt-3 font-sans text-2xl font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              {formatGuideHeadline(product.guideHeadline)}
            </h1>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(380px,.85fr)] lg:gap-12">
          {/* Left Column: Product Gallery & Desktop-Only Curated Products Carousel */}
          <div className="flex min-w-0 flex-col gap-5">
            {/* Product Gallery Section */}
            <section className="flex min-w-0 flex-col-reverse gap-3.5 sm:grid sm:grid-cols-[64px_minmax(0,1fr)] sm:gap-4">
              {/* Thumbnails: horizontal scroll on mobile, vertical stack on desktop */}
              <div className="flex gap-2.5 overflow-x-auto pb-1 sm:flex-col sm:overflow-visible sm:pb-0 scrollbar-none">
                {images.map((image, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={activeImage === index}
                    onClick={() => setActiveImage(index)}
                    className={`size-14 sm:size-16 shrink-0 aspect-square overflow-hidden rounded-xl border-2 bg-muted transition-all duration-200 ${
                      activeImage === index
                        ? 'border-primary ring-2 ring-primary/20 opacity-100'
                        : 'border-transparent opacity-60 hover:opacity-100 hover:border-border'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Product view ${index + 1}`}
                      className="size-full bg-white object-contain p-1"
                      onError={(e) => {
                        ;(e.target as HTMLImageElement).src = FALLBACK_IMG
                      }}
                    />
                  </button>
                ))}
              </div>

              {/* Main Image with Zoom */}
              <div
                className="relative flex min-w-0 aspect-[4/3] min-h-[320px] items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-white shadow-xs sm:min-h-0"
              >
                <img
                  src={images[activeImage]}
                  alt={`${product.name} - image ${activeImage + 1}`}
                  className="size-full object-contain p-5 transition-opacity duration-200 sm:p-8"
                  onError={(e) => {
                    ;(e.target as HTMLImageElement).src = FALLBACK_IMG
                  }}
                />

                {/* Quick Action Overlay: Wishlist */}
                <div className="absolute right-4 top-4">
                  <Button
                    variant="secondary"
                    size="icon"
                    disabled={saveLoading}
                    onClick={handleToggleSave}
                    aria-label={saved ? 'Remove from saved' : 'Save product'}
                    className={`size-10 rounded-full shadow-sm backdrop-blur-md transition-all ${
                      saved
                        ? 'bg-rose-500 text-white hover:bg-rose-600'
                        : 'bg-background/80 text-foreground hover:bg-background'
                    } ${saveLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <Heart className={`size-4.5 ${saved ? 'fill-current' : ''}`} />
                  </Button>
                </div>
              </div>
            </section>

            {/* Desktop-Only Empty-Space Filler: Curated Products Carousel */}
            {relatedProducts && relatedProducts.length > 0 && (
              <div className="hidden lg:block">
                <div
                  className="overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-xs transition-all"
                  onMouseEnter={() => setCarouselPaused(true)}
                  onMouseLeave={() => setCarouselPaused(false)}
                >
                  {/* Carousel Header */}
                  <div className="flex items-center justify-between pb-3.5 border-b border-border/50">
                    <div className="flex items-center gap-2">
                      <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Sparkles className="size-3.5" />
                      </span>
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">
                          More Curated Products
                        </h3>
                        <p className="text-[11px] text-muted-foreground">
                          More products to explore
                        </p>
                      </div>
                    </div>

                    {/* Navigation Controls */}
                    {totalCarouselPages > 1 && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-medium text-muted-foreground mr-1 tabular-nums">
                          {carouselIndex + 1} / {totalCarouselPages}
                        </span>
                        <button
                          type="button"
                          onClick={handlePrevCarouselPage}
                          aria-label="Previous curated products"
                          className="grid size-7 place-items-center rounded-full border border-border bg-background text-foreground transition-all hover:bg-muted active:scale-95"
                        >
                          <ChevronLeft className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNextCarouselPage}
                          aria-label="Next curated products"
                          className="grid size-7 place-items-center rounded-full border border-border bg-background text-foreground transition-all hover:bg-muted active:scale-95"
                        >
                          <ChevronRight className="size-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Product Cards Grid (2 items side-by-side) */}
                  <div className="grid grid-cols-2 gap-3.5 pt-4">
                    {visibleCarouselProducts.map((item) => (
                      <div
                        key={item.slug}
                        className="group flex flex-col justify-between overflow-hidden rounded-xl border border-border/60 bg-muted/20 p-3 transition-all hover:border-accent/40 hover:bg-muted/40 hover:shadow-xs"
                      >
                        <div>
                          <Link
                            href={`/products/${item.slug}`}
                            className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-white border border-border/40 p-2.5"
                          >
                            <img
                              src={item.image || FALLBACK_IMG}
                              alt={item.name}
                              className="size-full object-contain transition-transform duration-300 group-hover:scale-105"
                              onError={(e) => {
                                ;(e.target as HTMLImageElement).src = FALLBACK_IMG
                              }}
                            />
                          </Link>
                          <div className="mt-2.5">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                              {item.brand}
                            </p>
                            <Link href={`/products/${item.slug}`} className="block">
                              <h4 className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-foreground transition-colors hover:text-accent">
                                {item.name}
                              </h4>
                            </Link>
                          </div>
                        </div>

                        <div className="mt-3">
                          <RegisterGate
                            productSlug={item.slug}
                            affiliateUrl={resolveAffiliateUrl(
                              item.affiliateUrl,
                              `${item.brand || ''} ${item.name || ''}`.trim()
                            )}
                            buttonLabel="View At Amazon"
                            buttonClassName="flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground shadow-2xs transition-all hover:bg-primary/90 active:scale-[0.99]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination Dots Indicator */}
                  {totalCarouselPages > 1 && (
                    <div className="mt-4 flex items-center justify-center gap-1.5">
                      {Array.from({ length: totalCarouselPages }).map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCarouselIndex(idx)}
                          aria-label={`Go to slide ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all ${
                            carouselIndex === idx ? 'w-5 bg-primary' : 'w-1.5 bg-border hover:bg-muted-foreground/40'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Product Details & Editorial Section */}
          <section className="flex min-w-0 flex-col lg:pt-1">
            {/* Brand, Category & Tag Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-[0.18em] font-semibold text-accent">
                {product.brand}
              </span>
              <span className="text-muted-foreground/40">•</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider">
                {product.subcategory || product.category}
              </span>
            </div>

            {/* Product Title & Share */}
            <div className="mt-2.5 flex items-start justify-between gap-4">
              {product.guideHeadline?.trim() ? (
                <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight tracking-tight text-foreground">
                  {product.name}
                </h2>
              ) : (
                <h1 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight tracking-tight text-foreground">
                  {product.name}
                </h1>
              )}
              <Button
                variant="outline"
                size="icon"
                onClick={handleShare}
                aria-label="Share product"
                className="size-9 rounded-full shrink-0 border-border/80 text-muted-foreground hover:text-foreground relative"
              >
                <Share2 className="size-4" />
                {copied && (
                  <span className="absolute -bottom-8 right-0 rounded-md bg-foreground px-2 py-0.5 text-[10px] font-medium text-background shadow-md whitespace-nowrap animate-in fade-in">
                    Link copied!
                  </span>
                )}
              </Button>
            </div>

            {/* Commonlys review summary */}
            <div className="mt-3.5 flex items-center gap-3 border-b border-border/70 pb-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5 font-medium text-foreground">
                <div className="flex items-center text-amber-500" aria-label="Rate this product">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setReviewRating(i + 1)
                        if (myReview) setEditingReview(true)
                        document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }}
                      aria-label={`Rate ${i + 1} out of 5 stars`}
                      title={`Rate ${i + 1} out of 5`}
                      className="rounded-sm p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Star
                        className={`size-3.5 ${
                          i < Math.floor(reviewsData?.rating ?? 0)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-muted text-muted'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              {reviewsData?.reviewCount ? (
                <>
                  <span>{reviewsData.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground/40">•</span>
                  <span>{reviewsData.reviewCount.toLocaleString()} Commonlys reviews</span>
                </>
              ) : (
                <span>No Commonlys reviews yet</span>
              )}
            </div>

            {/* Technical Editorial Verdict / About this item Card */}
            <div className="mt-5 rounded-2xl border border-border/70 bg-gradient-to-br from-muted/30 to-muted/10 p-4 sm:p-5 shadow-2xs">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Sparkles className="size-3.5" />
                  </span>
                  <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-foreground">
                    About this item
                  </span>
                </div>
              </div>
              {(() => {
                const descData = parseDescription(product.description)
                if (descData.isList && descData.items.length > 0) {
                  return (
                    <ul className="mt-3 space-y-2.5">
                      {descData.items.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed">
                          <span className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-foreground" />
                          <span className="min-w-0 break-words">
                            {item.label ? (
                              <>
                                <span className="font-semibold text-foreground">{item.label}:</span>{' '}
                                <span className="text-muted-foreground">{item.value}</span>
                              </>
                            ) : (
                              <span className="text-muted-foreground">{item.value}</span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )
                }
                return (
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-muted-foreground font-sans">
                    {product.description}
                  </p>
                )
              })()}
              {normalizeList(product.highlights).length > 0 && (
                <div className="mt-3.5 flex flex-wrap gap-1.5 pt-3 border-t border-border/50">
                  {reconstructItems(normalizeList(product.highlights)).slice(0, 4).map((item, idx) => {
                    const { label, value } = parseBullet(item)
                    const textToShow = label || (value.length > 35 ? value.slice(0, 32) + '…' : value)
                    return (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-md bg-background/80 px-2 py-1 text-[11px] font-semibold text-foreground shadow-2xs border border-border/40"
                      >
                        <Check className="size-3 text-emerald-600 stroke-[2.5]" />
                        {textToShow}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>

            {/* ── Reasons to Buy & Reasons to Avoid ── */}
            {(() => {
              const pros = normalizeList(product.pros)
              const cons = normalizeList(product.cons)
              if (!pros.length && !cons.length) return null
              const hasBoth = pros.length > 0 && cons.length > 0
              return (
                <div className={`mt-5 grid gap-3.5 ${hasBoth ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
                  {pros.length > 0 && (
                    <div className="rounded-2xl border border-emerald-500/25 bg-emerald-50/40 p-4 sm:p-5">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="flex size-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                          <Check className="size-3.5 stroke-[2.5]" />
                        </span>
                        <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-800">
                          Reasons to buy
                        </h2>
                      </div>
                      <ul className="space-y-2">
                        {pros.map((pro, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-foreground/85">
                            <Check className="mt-1 size-3.5 shrink-0 text-emerald-600 stroke-[2.5]" />
                            <span className="min-w-0 break-words">{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {cons.length > 0 && (
                    <div className="rounded-2xl border border-rose-500/25 bg-rose-50/40 p-4 sm:p-5">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="flex size-6 items-center justify-center rounded-full bg-rose-600 text-white">
                          <X className="size-3.5 stroke-[2.5]" />
                        </span>
                        <h2 className="text-xs font-bold uppercase tracking-widest text-rose-800">
                          Reasons to avoid
                        </h2>
                      </div>
                      <ul className="space-y-2">
                        {cons.map((con, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-foreground/85">
                            <X className="mt-1 size-3.5 shrink-0 text-rose-600 stroke-[2.5]" />
                            <span className="min-w-0 break-words">{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )
            })()}

            {/* ── Product Description Sections ── */}
            <div id="product-specs-section" className="mt-6 space-y-4">

              {/* 1. Item Details */}
              {product.itemDetails && normalizeList(product.itemDetails).length > 0 && (
                <div className="overflow-hidden border border-border/60 bg-card shadow-xs">
                  <div className="flex items-center gap-2.5 border-b border-border/50 bg-muted/30 px-4 py-3 sm:px-5">
                    <span className="flex size-5 items-center justify-center bg-primary text-[10px] font-bold text-primary-foreground">1</span>
                    <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-foreground">Item Details</h3>
                  </div>
                  <div className="divide-y divide-border/40 px-4 sm:px-5">
                    {toRows(normalizeList(product.itemDetails), []).map((row, i) => (
                      <div
                        key={i}
                        className={
                          row.hasLabel
                            ? 'grid min-w-0 grid-cols-[140px_minmax(0,1fr)] sm:grid-cols-[180px_minmax(0,1fr)] gap-3 py-2.5 text-left text-xs leading-relaxed sm:gap-4 sm:text-sm'
                            : 'py-2.5 text-xs sm:text-sm leading-relaxed text-foreground/90 font-medium'
                        }
                      >
                        {row.hasLabel ? (
                          <>
                            <span className="min-w-0 break-words font-semibold text-foreground">{row.label}</span>
                            <span className="min-w-0 break-words text-muted-foreground">{row.value}</span>
                          </>
                        ) : (
                          <span className="text-muted-foreground">{row.value}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Why You Should Buy It */}
              {normalizeList(product.highlights).length > 0 && (
                <div className="overflow-hidden border border-border/60 bg-card shadow-xs">
                  <div className="flex items-center gap-2.5 border-b border-border/50 bg-muted/30 px-4 py-3 sm:px-5">
                    <span className="flex size-5 items-center justify-center bg-primary text-[10px] font-bold text-primary-foreground">2</span>
                    <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-foreground">Why You Should Buy It</h3>
                  </div>
                  <ul className="divide-y divide-border/40 px-4 sm:px-5">
                    {reconstructItems(normalizeList(product.highlights)).map((item, i) => {
                      const { label, value } = parseBullet(item)
                      return (
                        <li key={i} className="flex min-w-0 items-start gap-3 py-3 text-xs leading-relaxed sm:text-sm">
                          <span className="shrink-0 pt-0.5 font-bold text-foreground tabular-nums select-none min-w-[1.25rem]">
                            {i + 1}.
                          </span>
                          <span className="min-w-0 break-words pt-0.5">
                            {label ? (
                              <>
                                <span className="font-semibold text-foreground">{label}:</span>{' '}
                                <span className="text-muted-foreground">{value}</span>
                              </>
                            ) : (
                              <span className="text-muted-foreground">{value}</span>
                            )}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}

              {/* 3. Who Can Make Use of It */}
              {normalizeList(product.tags).length > 0 && (
                <div className="overflow-hidden border border-border/60 bg-card shadow-xs">
                  <div className="flex items-center gap-2.5 border-b border-border/50 bg-muted/30 px-4 py-3 sm:px-5">
                    <span className="flex size-5 items-center justify-center bg-primary text-[10px] font-bold text-primary-foreground">3</span>
                    <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-foreground">Who Can Make Use of It</h3>
                  </div>
                  <div className="px-4 py-4 sm:px-5">
                    <ul className="space-y-3">
                      {reconstructItems(normalizeList(product.tags)).map((tag, index) => {
                        const { label, value } = parseBullet(tag)
                        return (
                          <li key={`${index}-${tag}`} className="flex items-start gap-3 text-xs leading-relaxed sm:text-sm">
                            <span className="mt-0.5 shrink-0 font-bold text-foreground/80 select-none text-base leading-none">
                              ○
                            </span>
                            <span className="min-w-0 break-words">
                              {label ? (
                                <>
                                  <span className="font-semibold text-foreground">{label}:</span>{' '}
                                  <span className="text-muted-foreground">{value}</span>
                                </>
                              ) : (
                                <span className="text-muted-foreground">{value}</span>
                              )}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </div>
              )}

            </div>

            {/* Primary Action Area */}
            <div ref={ctaRef} className="mt-6 flex flex-col gap-3.5">
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <RegisterGate
                    productSlug={product.slug}
                    affiliateUrl={effectiveAffiliateUrl}
                    buttonLabel="View At Amazon"
                    buttonClassName="w-full inline-flex h-14 sm:h-12 items-center justify-center gap-2.5 rounded-full bg-primary px-7 text-sm font-bold uppercase tracking-wider text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg active:scale-[0.99]"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setSaved(!saved)}
                  aria-label={saved ? 'Remove from saved' : 'Save product'}
                  className={`size-14 sm:size-12 rounded-full border-border/80 transition-colors shrink-0 ${
                    saved
                      ? 'text-rose-500 border-rose-200 bg-rose-50/50 dark:bg-rose-950/20'
                      : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Heart className={`size-5 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
                </Button>
              </div>

              {/* Amazon Associates disclosure */}
              <p className="mt-1 text-[11px] text-muted-foreground/80 leading-relaxed border border-border/40 rounded-xl bg-muted/20 px-3.5 py-2">
                As an Amazon Associate I earn from qualifying purchases. Check the retailer listing for current price, availability, shipping, and return details.
              </p>
            </div>
          </section>
        </div>

        {/* Mobile Sticky Bottom Conversion Bar */}
        <div
          className={`fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur-md border-t border-border/80 p-3 sm:hidden transition-transform duration-300 shadow-xl ${
            showStickyBar ? 'translate-y-0' : 'translate-y-full pointer-events-none'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={images[0]}
                alt=""
                className="size-10 rounded-lg object-cover border border-border/60 shrink-0 bg-muted"
                onError={(e) => {
                  ;(e.target as HTMLImageElement).src = FALLBACK_IMG
                }}
              />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-accent truncate">
                  {product.brand}
                </p>
                <p className="text-xs font-medium text-foreground truncate">{product.name}</p>
              </div>
            </div>
            <div className="shrink-0">
              <RegisterGate
                productSlug={product.slug}
                affiliateUrl={effectiveAffiliateUrl}
                buttonLabel="View At Amazon"
                buttonClassName="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-md active:scale-95"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div id="reviews" className="mx-auto max-w-[1280px] scroll-mt-24 px-4 pb-16 sm:px-6 lg:px-8">
        <div className="border-t border-border/60 pt-10">
          <h2 className="font-sans text-xl sm:text-2xl font-normal tracking-tight text-foreground mb-6">
            Ratings & Reviews
            {reviewsData && reviewsData.reviewCount > 0 && (
              <span className="ml-3 text-sm font-sans font-normal text-muted-foreground">
                {reviewsData.reviewCount} {reviewsData.reviewCount === 1 ? 'review' : 'reviews'} · {reviewsData.rating.toFixed(1)} avg
              </span>
            )}
          </h2>

          {/* Submit / Edit form */}
          {user ? (
            (!myReview || editingReview) && (
              <div className="mb-8 rounded-2xl border border-border/60 bg-muted/20 p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                  {editingReview ? 'Edit your review' : 'Leave a review'}
                </p>
                {/* Star selector */}
                <div className="relative z-10 flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      onMouseEnter={() => setReviewHover(star)}
                      onMouseLeave={() => setReviewHover(0)}
                      aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                      className="p-0.5 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`size-6 transition-colors ${
                          star <= (reviewHover || reviewRating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-muted text-muted-foreground/30'
                        }`}
                      />
                    </button>
                  ))}
                  {reviewRating > 0 && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      {['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][reviewRating]}
                    </span>
                  )}
                </div>
                <textarea
                  value={reviewBody}
                  onChange={(e) => setReviewBody(e.target.value)}
                  placeholder="Share your experience (optional)"
                  rows={3}
                  className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                />
                {reviewError && <p className="mt-1.5 text-xs text-red-500">{reviewError}</p>}
                <div className="mt-3 flex gap-2">
                  <Button
                    onClick={handleSubmitReview}
                    disabled={!reviewRating || reviewSubmitting}
                    className="rounded-full px-6 text-xs font-bold uppercase tracking-wider h-9"
                  >
                    {reviewSubmitting ? 'Submitting…' : editingReview ? 'Save changes' : 'Submit review'}
                  </Button>
                  {editingReview && (
                    <Button
                      variant="outline"
                      onClick={() => { setEditingReview(false); setReviewRating(myReview!.rating); setReviewBody(myReview!.body ?? '') }}
                      className="rounded-full px-5 text-xs h-9"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            )
          ) : (
            <div className="mb-8 flex flex-wrap items-center gap-3 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5 text-sm text-muted-foreground">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('commonlys:open-auth'))}
                className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-foreground shadow-xs transition-all duration-200 hover:bg-primary/90 active:scale-95"
              >
                Sign in
              </button>
              <span>to leave a review.</span>
            </div>
          )}

          {/* Review list */}
          {reviewsData && reviewsData.reviews.length > 0 ? (
            <div className="divide-y divide-border/60">
              {reviewsData.reviews.map((review) => {
                const isOwner = user?.id === review.user.id
                const isAdmin = user?.role === 'admin'
                const isMine = isOwner && !editingReview
                return (
                  <div key={review.id} className="py-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="size-8 rounded-full bg-muted flex items-center justify-center text-xs font-semibold text-foreground uppercase">
                          {(review.user.name || review.user.email).charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-foreground">
                            {review.user.name || review.user.email.split('@')[0]}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`size-3 ${
                                s <= review.rating ? 'fill-amber-400 text-amber-400' : 'fill-muted text-muted'
                              }`}
                            />
                          ))}
                        </div>
                        {isMine && (
                          <button
                            onClick={() => { setEditingReview(true); setReviewRating(review.rating); setReviewBody(review.body ?? '') }}
                            className="ml-1 text-muted-foreground hover:text-foreground transition-colors"
                            aria-label="Edit review"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                        )}
                        {(isOwner || isAdmin) && (
                          <button
                            onClick={() => handleDeleteReview(review.id)}
                            className="text-muted-foreground hover:text-red-500 transition-colors"
                            aria-label="Delete review"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    {review.body && (
                      <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed pl-10">
                        {review.body}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No reviews yet. Be the first to share your experience.
            </p>
          )}
        </div>
      </div>

      {/* Related Products Recommendations */}
      {relatedProducts.length > 0 && <RelatedProducts products={relatedProducts} />}
    </div>
  )
}
