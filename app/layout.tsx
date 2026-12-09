import type { Metadata, Viewport } from 'next'
import './globals.css'
import { CookieBanner } from '@/components/cookie-banner'
import { OptionalTrackingScripts } from '@/components/optional-tracking-scripts'
import { AuthProvider } from '@/lib/auth-store'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.commonlys.com'),
  title: 'Curated Tech & Workspace Products | Commonlys',
  description: 'Discover curated workspace and everyday tech products, from monitor arms and desk gear to smart-home and automotive devices. Explore product details and retailer links.',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/icon.svg',
  },
  openGraph: {
    title: 'Curated Tech & Workspace Products | Commonlys',
    description: 'Discover curated workspace and everyday tech products, from monitor arms and desk gear to smart-home and automotive devices. Explore product details and retailer links.',
    url: 'https://www.commonlys.com',
    siteName: 'Commonlys',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Curated Tech & Workspace Products | Commonlys',
    description: 'Discover curated workspace and everyday tech products, from monitor arms and desk gear to smart-home and automotive devices. Explore product details and retailer links.',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      
      <body className="antialiased" suppressHydrationWarning>
        <AuthProvider>
          {children}
          <CookieBanner />
          <OptionalTrackingScripts />
        </AuthProvider>
      </body>
      
    </html>
  )
}
