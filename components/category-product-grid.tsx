'use client'

import Link from 'next/link'
import type { Product } from '@/lib/products'
import { ProductCard } from '@/components/product-card'

interface CategoryProductGridProps {
  products: Product[]
  title?: string
  subtitle?: string
  updatedLabel?: string
  badgeLabel?: string
}

export function CategoryProductGrid({
  products,
  title = 'Best picks',
  subtitle,
  updatedLabel,
  badgeLabel = 'Buying Guides',
}: CategoryProductGridProps) {
  return (
    <section>
      <header className="max-w-4xl border-b border-border/70 pb-6">
        <span className="inline-block bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent-foreground">
          {badgeLabel}
        </span>
        <h1 className="mt-4 font-sans text-3xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {updatedLabel && (
          <p className="mt-3 text-sm text-muted-foreground">
            By <strong className="font-semibold text-foreground">Commonlys Editorial</strong> · {updatedLabel}
          </p>
        )}
        {subtitle && (
          <p className="mt-3 text-base leading-relaxed text-foreground/80">
            {subtitle}
          </p>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          When you purchase through links on our site, we may earn an affiliate commission.{' '}
          <Link href="/how-it-works" className="underline underline-offset-2 transition-colors hover:text-foreground">
            Here&apos;s how it works
          </Link>
          .
        </p>
      </header>
      {products.length > 0 && (
        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
