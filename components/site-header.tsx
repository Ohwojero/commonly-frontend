'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, Menu, X, Search } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { siteNav, footerNav, type NavItem } from '@/lib/site-config'
import { AFFILIATE_DISCLOSURE } from '@/lib/affiliate'

// ── Desktop dropdown ───────────────────────────────────────────────────────
function NavDropdown({ item, pathname }: { item: NavItem; pathname: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const isActive = pathname === item.href || pathname.startsWith(item.href + '/')

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link
        href={item.href}
        className={`flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
          isActive
            ? 'text-foreground bg-muted'
            : 'text-foreground hover:text-accent hover:bg-muted/60'
        }`}
      >
        {item.label}
        {item.dropdown && (
          <ChevronDown className={`size-3 transition-transform ${open ? 'rotate-180' : ''}`} />
        )}
      </Link>

      {item.dropdown && open && (
        <div className="absolute left-1/2 top-full z-[70] mt-1 w-52 -translate-x-1/2 rounded-xl border border-border bg-background/98 p-2 shadow-2xl backdrop-blur-xl">
          {item.dropdown.map((sub) => (
            <Link
              key={sub.href}
              href={sub.href}
              className={`flex items-center rounded-md px-3 py-2 text-xs transition-colors ${
                pathname === sub.href
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {sub.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Mobile accordion item ──────────────────────────────────────────────────
function MobileNavItem({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const [open, setOpen] = useState(false)

  if (!item.dropdown) {
    return (
      <Link
        href={item.href}
        onClick={onNavigate}
        className="flex items-center rounded-lg px-4 py-3 text-sm font-medium text-foreground hover:bg-muted"
      >
        {item.label}
      </Link>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm font-medium text-foreground hover:bg-muted"
      >
        {item.label}
        <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="ml-4 mt-1 flex flex-col gap-0.5 border-l border-border/60 pl-3">
          {item.dropdown.map((sub) => (
            <Link
              key={sub.href}
              href={sub.href}
              onClick={onNavigate}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              {sub.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Site Header ────────────────────────────────────────────────────────────
export function SiteHeader() {
  const pathname = usePathname() || ''
  const [mobileOpen, setMobileOpen] = useState(false)

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false) }, [pathname])

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/80 bg-background/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-8">

          {/* Logo */}
          <Link href="/" className="shrink-0 font-sans text-xl font-bold tracking-tight">
            Commonlys.
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex md:items-center md:gap-0.5 lg:gap-1" aria-label="Main navigation">
            {siteNav.map((item) => (
              <NavDropdown key={item.href} item={item} pathname={pathname} />
            ))}
          </nav>

          {/* Desktop right actions */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/deals"
              className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-accent-foreground transition-opacity hover:opacity-90"
            >
              Deals
            </Link>
          </div>

          {/* Mobile right: search + hamburger */}
          <div className="flex items-center gap-2 md:hidden">
            <Link href="/deals" className="rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accent-foreground">
              Deals
            </Link>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-md p-1.5 hover:bg-muted"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex flex-col bg-background pt-16 md:hidden">
          <div className="flex-1 overflow-y-auto px-4 py-4">
            {/* Sticky deals link */}
            <Link
              href="/deals"
              onClick={() => setMobileOpen(false)}
              className="mb-4 flex items-center justify-center rounded-full bg-accent py-3 text-sm font-bold uppercase tracking-wider text-accent-foreground"
            >
              🔥 Today's Deals
            </Link>

            <div className="flex flex-col gap-1">
              {siteNav.map((item) => (
                <MobileNavItem key={item.href} item={item} onNavigate={() => setMobileOpen(false)} />
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ── Site Footer ────────────────────────────────────────────────────────────
export function SiteFooter() {
  return (
    <footer className="border-t bg-primary px-5 py-14 text-primary-foreground lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[2fr_1fr_1fr_1fr_1fr]">

        {/* Brand */}
        <div>
          <Link href="/" className="font-sans text-2xl font-bold">
            Commonlys.
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-primary-foreground/70">
            Independent buying guides for tech gadgets, home office gear, security cameras, car tech, and smart kitchen gadgets. US-focused, honestly written.
          </p>
          <p className="mt-4 text-xs text-primary-foreground/50 leading-relaxed">
            {AFFILIATE_DISCLOSURE}
          </p>
        </div>

        {/* Categories */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary-foreground/50">
            Categories
          </p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-primary-foreground/75">
            {footerNav.categories.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-primary-foreground transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Guides */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary-foreground/50">
            Buying Guides
          </p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-primary-foreground/75">
            {footerNav.guides.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-primary-foreground transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Brands */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary-foreground/50">
            Brands
          </p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-primary-foreground/75">
            {footerNav.brands.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-primary-foreground transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Company */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary-foreground/50">
            Company
          </p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-primary-foreground/75">
            {footerNav.company.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-primary-foreground transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="mx-auto mt-12 flex max-w-7xl flex-col gap-3 border-t border-primary-foreground/20 pt-6 text-xs text-primary-foreground/50 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} Commonlys. All rights reserved.</span>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-primary-foreground">Privacy</Link>
          <Link href="/terms" className="underline underline-offset-2 hover:text-primary-foreground">Terms</Link>
          <Link href="/affiliate-disclosure" className="underline underline-offset-2 hover:text-primary-foreground">Affiliate Disclosure</Link>
          <Link href="/sitemap.xml" className="underline underline-offset-2 hover:text-primary-foreground">Sitemap</Link>
        </div>
      </div>
    </footer>
  )
}

// ── Site Chrome ────────────────────────────────────────────────────────────
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  )
}

export default SiteHeader
