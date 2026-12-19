'use client'

import Link from 'next/link'
import { useState } from 'react'
import { X, ArrowRight } from 'lucide-react'
import type { Product } from '@/lib/products'
import { Card, CardContent } from '@/components/ui/card'
import { RegisterGate } from '@/components/register-gate'

interface ProductCardProps {
  product: Product
  onPreview?: (product: Product) => void
}

export function ProductCard({ product }: ProductCardProps) {
  const [open, setOpen] = useState(false)

  const highlights: string[] = Array.isArray(product.highlights) ? product.highlights : []
  const specs: string[] = Array.isArray(product.specs) ? product.specs : []
  const productAny = product as any
  const pros: string[] = Array.isArray(productAny.pros) && productAny.pros.length > 0
    ? productAny.pros
    : highlights.slice(0, Math.ceil(highlights.length / 2))
  const cons: string[] = Array.isArray(productAny.cons) && productAny.cons.length > 0
    ? productAny.cons
    : highlights.slice(Math.ceil(highlights.length / 2))

  return (
    <>
      <Card className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-xl">

        {/* Round image */}
        <div className="flex justify-center pt-6 pb-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="size-28 shrink-0 overflow-hidden rounded-full border border-border/60 bg-white shadow-sm transition-transform duration-200 group-hover:scale-105"
            aria-label={`View details for ${product.name}`}
          >
            <img
              src={product.image}
              alt={product.name}
              className="size-full object-cover"
              loading="lazy"
              onError={(e) => { (e.target as HTMLImageElement).src = '/luxury-placeholder.svg' }}
            />
          </button>
        </div>

        {/* Info */}
        <CardContent className="flex flex-1 flex-col gap-3 px-5 pb-5 pt-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              {product.brand}
            </p>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="mt-1 text-left text-sm font-semibold leading-snug text-foreground hover:text-accent transition-colors line-clamp-2"
            >
              {product.name}
            </button>
            {(product.subcategory || product.category) && (
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {product.subcategory || product.category}
              </p>
            )}
          </div>

          <RegisterGate
            productSlug={product.slug}
            affiliateUrl={
              product.affiliateUrl ||
              `https://www.amazon.com/s?k=${encodeURIComponent(`${product.brand} ${product.name}`)}`
            }
            buttonLabel="View on Amazon"
            buttonClassName="flex h-9 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold uppercase tracking-wider text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
          />

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground hover:text-accent transition-colors"
          >
            <span>See details</span>
            <ArrowRight className="size-3" />
          </button>
        </CardContent>
      </Card>

      {/* Detail modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-background shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border/60 p-5">
              <div className="flex items-center gap-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-full border border-border/60 bg-white">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="size-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/luxury-placeholder.svg' }}
                  />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    {product.brand}
                  </p>
                  <h3 className="text-base font-bold text-foreground leading-snug">{product.name}</h3>
                  {(product.subcategory || product.category) && (
                    <p className="text-[11px] text-muted-foreground">{product.subcategory || product.category}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="shrink-0 rounded-full p-1.5 hover:bg-muted transition-colors"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="divide-y divide-border/50 px-5">
              {/* Description */}
              {product.description && (
                <div className="py-4">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-900 mb-2">Description</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Reasons to buy */}
              {pros.length > 0 && (
                <div className="py-4">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-900 mb-2">Reasons to Buy</p>
                  <ul className="flex flex-col gap-1.5">
                    {pros.map((pro, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="text-green-600 font-bold shrink-0">+</span> {pro}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Reasons to avoid */}
              {cons.length > 0 && (
                <div className="py-4">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-900 mb-2">Reasons to Avoid</p>
                  <ul className="flex flex-col gap-1.5">
                    {cons.map((con, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="text-red-500 font-bold shrink-0">-</span> {con}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Specs */}
              {specs.length > 0 && (
                <div className="py-4">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-900 mb-2">Specifications</p>
                  <ul className="flex flex-col gap-1 text-sm text-gray-600">
                    {specs.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}
            </div>

            {/* CTA */}
            <div className="flex flex-col gap-2 p-5 pt-3">
              <RegisterGate
                productSlug={product.slug}
                affiliateUrl={
                  product.affiliateUrl ||
                  `https://www.amazon.com/s?k=${encodeURIComponent(`${product.brand} ${product.name}`)}`
                }
                buttonLabel="View on Amazon"
                buttonClassName="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-xs font-bold uppercase tracking-widest text-primary-foreground transition-all hover:bg-primary/90 shadow-md"
              />
              <Link
                href={`/products/${product.slug}`}
                onClick={() => setOpen(false)}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-full border border-border text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-muted transition-colors"
              >
                Full Details
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
