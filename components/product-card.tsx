'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Product } from '@/lib/products'
import { Card, CardContent } from '@/components/ui/card'
import { RegisterGate } from '@/components/register-gate'
import { resolveAffiliateUrl } from '@/lib/affiliate'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const affiliateHref = resolveAffiliateUrl(
    product.affiliateUrl,
    `${product.brand} ${product.name}`.trim()
  )
  const label = product.subcategory || product.category

  return (
    <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-border/70 bg-card py-0 text-sm text-card-foreground shadow-xs ring-0 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lg">
      {/* Full uncropped product image */}
      <Link
        href={`/products/${product.slug}`}
        aria-label={`View details for ${product.name}`}
        className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border-b border-border/50 bg-white p-4"
      >
        <img
          src={product.image || '/luxury-placeholder.svg'}
          alt={product.name}
          className="size-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          loading="lazy"
          onError={(e) => { (e.target as HTMLImageElement).src = '/luxury-placeholder.svg' }}
        />
        {label && (
          <span className="absolute left-3 top-3 max-w-[80%] truncate rounded-full border border-border/60 bg-background/90 px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground shadow-2xs backdrop-blur-sm">
            {label}
          </span>
        )}
      </Link>

      {/* Product info & actions */}
      <CardContent className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-1 flex-col">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            {product.brand}
          </p>
          <Link
            href={`/products/${product.slug}`}
            className="mt-1.5 line-clamp-2 min-h-[2.6rem] text-[15px] font-semibold leading-snug text-foreground transition-colors group-hover:text-accent"
          >
            {product.name}
          </Link>
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-1">
          <RegisterGate
            productSlug={product.slug}
            affiliateUrl={affiliateHref}
            buttonLabel="View on Amazon"
            buttonClassName="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold uppercase tracking-wider text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-[0.99]"
          />

          <Link
            href={`/products/${product.slug}`}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-border/80 bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-muted"
          >
            <span>See details</span>
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
