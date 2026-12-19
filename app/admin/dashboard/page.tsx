'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  Globe,
  ImageIcon,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  Sparkles,
  Star,
  Tag,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { type Product } from '@/lib/products'
import { type Category, apiCategoryToCategory } from '@/lib/categories'
import { storefrontNavGroups, getStorefrontRouteSlug } from '@/lib/storefront-navigation'
import { useAuth } from '@/lib/auth-store'
import { parseListInput, reconstructItems, parseItemDetails } from '@/lib/bullet-helpers'
import {
  fetchProducts,
  fetchCategories,
  formatPrice,
  apiCreateProduct,
  apiUpdateProduct,
  apiDeleteProduct,
  apiCreateCategory,
  apiUpdateCategory,
  apiDeleteCategory,
  apiUpdateSubcategoryImage,
  apiAddSubcategory,
  apiUpdateSubcategoryLabel,
  apiRemoveSubcategory,
  apiFetchMedia,
  apiRemoveMedia,
  uploadImageFile,
  type ApiMediaItem,
} from '@/lib/api'
import {
  type ReviewItem,
  type ReviewCategory,
  getReviews,
  upsertReview,
  deleteReview,
  getPageTitle,
  savePageTitle,
} from '@/lib/reviews-store'

// ─── Constants ────────────────────────────────────────────────────────────────
const STORAGE_KEYS = {
  products: 'commonlys-products',
  categories: 'commonlys-categories',
  subImages: 'commonlys-subcategory-images',
}
const FALLBACK_IMG = '/luxury-placeholder.svg'

const emptyProduct: ProductForm = {
  name: '', brand: '', category: 'personal-edit', subcategory: '',
  image: '', images: [], affiliateUrl: '', guideHeadline: '', description: '',
  highlights: '', itemDetails: '', specs: '', tags: '',
  rating: '5.0', views: '0',
  pros: '', cons: '',
}

type ProductForm = {
  name: string; brand: string; category: string; subcategory: string
  image: string; images: string[]; affiliateUrl: string; guideHeadline: string; description: string
  highlights: string; itemDetails: string; specs: string
  tags: string; rating: string; views: string
  pros: string; cons: string
}

type View = 'overview' | 'catalog' | 'categories' | 'media' | 'activity' | 'reviews' | 'settings'

const emptyReview: Omit<ReviewItem, 'id'> = {
  category: 'chairs',
  rank: 1,
  badge: 'BEST OVERALL',
  name: '',
  highlight: '',
  subTitle: '',
  asin: '',
  secretlab: '',
  andaseat: '',
  seatType: '',
  recline: '',
  surface: '',
  material: '',
  weightCapacity: '',
  warranty: '',
  pros: [],
  cons: [],
}

interface ActivityItem {
  id: string; eventName: string; eventType: string; email?: string
  location?: string; productSlug?: string; createdAt: string
}

// ─── Utilities ────────────────────────────────────────────────────────────────
const slugify = (v: string) => v.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const split = (v: string) => v.split(',').map((p) => p.trim()).filter(Boolean)
const formatDate = (iso: string) => {
  try { return new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
  catch { return iso }
}
const formatTime = (iso: string) => {
  try { return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) }
  catch { return '' }
}
const getDateKey = (iso: string) => {
  try {
    const d = new Date(iso)
    if (isNaN(d.getTime())) return 'unknown'
    return d.toISOString().split('T')[0]
  } catch {
    return 'unknown'
  }
}
const formatDayHeading = (dateKey: string) => {
  if (dateKey === 'unknown') return 'Earlier Activity'
  try {
    const [y, m, d] = dateKey.split('-').map(Number)
    const target = new Date(y, m - 1, d)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    const isToday = target.toDateString() === today.toDateString()
    const isYesterday = target.toDateString() === yesterday.toDateString()

    const formattedDate = target.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

    if (isToday) return `Today · ${formattedDate}`
    if (isYesterday) return `Yesterday · ${formattedDate}`
    return formattedDate
  } catch {
    return dateKey
  }
}

// ─── ImagePicker ──────────────────────────────────────────────────────────────
function ImagePicker({ value, onChange, label = 'Image' }: { value: string; onChange: (v: string) => void; label?: string }) {
  const ref = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.')
      return
    }
    setUploading(true)
    setError('')
    try {
      onChange(await uploadImageFile(file))
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Image upload failed.')
    } finally {
      setUploading(false)
    }
  }
  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">{label}</label>
      <div
        onClick={() => ref.current?.click()}
        className="relative flex min-h-[110px] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-border/70 bg-muted/30 transition hover:border-primary hover:bg-muted/50"
      >
        {value ? (
          <>
            <img src={value} alt="Preview" className="absolute inset-0 size-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMG }} />
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition hover:opacity-100">
              <p className="text-xs font-semibold text-white">{uploading ? 'Uploading…' : 'Click to change'}</p>
            </div>
          </>
        ) : (
          <>
            <Upload className="size-5 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">{uploading ? 'Uploading to Cloudinary…' : 'Click to upload'}</p>
          </>
        )}
      </div>
      <Input value={value.startsWith('data:') ? '' : value} onChange={(e) => onChange(e.target.value)} placeholder="Or paste image URL…" className="h-8 text-xs" />
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" onChange={handleFile} disabled={uploading} />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function GalleryImagePicker({ images, onChange }: { images: string[]; onChange: (images: string[]) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [imageUrl, setImageUrl] = useState('')
  const [error, setError] = useState('')
  const maxImages = 3

  const addFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    const availableSlots = maxImages - images.length
    if (!files.length || availableSlots <= 0) return

    const selectedFiles = files.slice(0, availableSlots)
    const oversizedFile = selectedFiles.find((file) => file.size > 2 * 1024 * 1024)
    if (oversizedFile) {
      setError('Each gallery image must be 2 MB or smaller.')
      return
    }

    try {
      const uploadedImages = await Promise.all(selectedFiles.map(uploadImageFile))
      onChange([...images, ...uploadedImages])
      setError(files.length > availableSlots ? 'Only three additional images can be added.' : '')
    } catch {
      setError('Could not read one of the selected images.')
    }
  }

  const addUrl = () => {
    const trimmedUrl = imageUrl.trim()
    if (!trimmedUrl || images.length >= maxImages) return
    onChange([...images, trimmedUrl])
    setImageUrl('')
    setError('')
  }

  return (
    <div className="mt-4 space-y-3">
      <p className="text-xs font-medium">Additional Gallery Images</p>
      {images.map((image, index) => (
        <div key={`${index}-${image.slice(0, 32)}`} className="flex items-center gap-3 rounded-md border border-border/70 p-2">
          <img
            src={image}
            alt={`Gallery image ${index + 1} preview`}
            className="size-14 shrink-0 rounded object-cover bg-muted"
            onError={(event) => { (event.target as HTMLImageElement).src = FALLBACK_IMG }}
          />
          <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
            {image.startsWith('data:') ? `Image ${index + 1} uploaded from this device` : image}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove gallery image ${index + 1}`}
            onClick={() => onChange(images.filter((_, imageIndex) => imageIndex !== index))}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ))}

      {images.length < maxImages && (
        <>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={addFiles} />
          <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload className="size-3.5" /> Select from computer
          </Button>
          <div className="flex gap-2">
            <Input
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="Or paste an image URL"
              className="h-8 text-xs"
            />
            <Button type="button" variant="outline" size="sm" onClick={addUrl} disabled={!imageUrl.trim()}>
              Add URL
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">Add up to three images. Device uploads must be 2 MB or smaller each.</p>
        </>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

// ─── Toggle Switch ─────────────────────────────────────────────────────────────
function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-left"
      aria-pressed={checked}
    >
      <div className={`relative h-5 w-9 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-border'}`}>
        <div className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? 'translate-x-4' : 'translate-x-0.5'}`} />
      </div>
      <span className="text-sm">{label}</span>
    </button>
  )
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, trend, accent = false }: { label: string; value: string | number; icon: React.ElementType; trend?: string; accent?: boolean }) {
  return (
    <Card className={`border-border/70 ${accent ? 'bg-primary text-primary-foreground' : ''}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${accent ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>{label}</p>
            <p className={`mt-2 text-3xl font-medium ${accent ? 'text-primary-foreground' : ''}`}>{value}</p>
            {trend && <p className={`mt-1 text-xs ${accent ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>{trend}</p>}
          </div>
          <div className={`rounded-xl p-2.5 ${accent ? 'bg-white/10' : 'bg-muted'}`}>
            <Icon className={`size-4 ${accent ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Admin Login Gate ────────────────────────────────────────────────────────
function AdminLoginGate({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const { user, login, logout } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const role = await login(email.trim(), password)
      if (role !== 'admin') {
        setError('This account does not have administrator privileges. Please log in with an admin account.')
      } else {
        onLoginSuccess()
      }
    } catch (err: any) {
      setError(err?.message || 'Invalid administrator credentials. Please check your email and password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F7F5] flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-border/80 bg-background">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground mb-3 shadow-md">
            <Lock className="size-6" />
          </div>
          <CardTitle className="font-sans text-2xl tracking-tight">Admin Authorization</CardTitle>
          <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
            Administrator credentials are required to add products, modify catalog entries, and manage store assets.
          </p>
        </CardHeader>
        <CardContent className="pt-4">
          {user && user.role !== 'admin' && (
            <div className="mb-4 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-xs text-amber-700">
              <p className="font-medium">Currently signed in as: {user.email}</p>
              <p className="mt-0.5 opacity-80">This account has standard &quot;user&quot; role. Please sign in with an administrator account.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={logout}
                className="mt-2 h-7 text-[11px] rounded-full"
              >
                Log out
              </Button>
            </div>
          )}
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
              <AlertCircle className="size-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Admin Email
              </label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your admin email"
                className="h-10 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Password
              </label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-10 text-sm"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-full text-xs font-semibold uppercase tracking-widest gap-2 shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Authorizing...</span>
                </>
              ) : (
                <span>Sign In to Admin</span>
              )}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <Link href="/" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
              ← Return to Storefront
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function DashboardPage() {
  // — State
  const [items, setItems] = useState<Product[]>([])
  const [groups, setGroups] = useState<Category[]>([])
  const [subImages, setSubImages] = useState<Record<string, string>>({})
  const [subImageForm, setSubImageForm] = useState({ slug: '', url: '' })
  const [categoryForm, setCategoryForm] = useState({ label: '', image: '' })
  const [form, setForm] = useState<ProductForm>(emptyProduct)
  const [editing, setEditing] = useState<string | null>(null)
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [view, setView] = useState<View>('overview')
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState('All')
  const [showProductForm, setShowProductForm] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activityItems, setActivityItems] = useState<ActivityItem[]>([])
  const [activityLoading, setActivityLoading] = useState(false)
  const [dataLoading, setDataLoading] = useState(true)
  const [activityFilter, setActivityFilter] = useState('all')
  const [activityQuery, setActivityQuery] = useState('')
  const [mediaQuery, setMediaQuery] = useState('')
  const [mediaList, setMediaList] = useState<ApiMediaItem[]>([])
  const [mediaTab, setMediaTab] = useState<'all' | 'Product' | 'Category' | 'Subcategory'>('all')
  const [mediaLoading, setMediaLoading] = useState(false)
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([])
  const [bulkDeletingMedia, setBulkDeletingMedia] = useState(false)
  const [selectedProductSlugs, setSelectedProductSlugs] = useState<string[]>([])
  const [bulkDeletingProducts, setBulkDeletingProducts] = useState(false)
  const { user, logout, loading: authLoading } = useAuth()
  const [subImageSaving, setSubImageSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [productSaving, setProductSaving] = useState(false)
  const [productMessage, setProductMessage] = useState('')
  const [resetConfirm, setResetConfirm] = useState(false)
  const [addingSubcategoryTo, setAddingSubcategoryTo] = useState<string | null>(null)
  const [newSubcategoryLabel, setNewSubcategoryLabel] = useState('')
  const [editingSubcategory, setEditingSubcategory] = useState<{ slug: string; label: string; categorySlug: string } | null>(null)
  const [syncingErgonomicSubcategories, setSyncingErgonomicSubcategories] = useState(false)

  // — Reviews state
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>([])
  const [reviewTab, setReviewTab] = useState<ReviewCategory>('chairs')
  const [reviewForm, setReviewForm] = useState<Omit<ReviewItem, 'id'>>(emptyReview)
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewProsInput, setReviewProsInput] = useState('')
  const [reviewConsInput, setReviewConsInput] = useState('')
  const [chairsPageTitle, setChairsPageTitle] = useState('')
  const [desksPageTitle, setDesksPageTitle] = useState('')

  useEffect(() => {
    setReviewItems(getReviews())
    setChairsPageTitle(getPageTitle('chairs'))
    setDesksPageTitle(getPageTitle('desks'))
  }, [])

  // — Fetch live media from database
  const reloadMedia = async () => {
    setMediaLoading(true)
    try {
      const media = await apiFetchMedia()
      setMediaList(media)
    } catch {
      // Fallback: construct from items & groups
      const fallbackMedia: ApiMediaItem[] = [
        ...items.map(p => ({ id: `p-${p.slug}`, title: `${p.brand} - ${p.name}`, slug: p.slug, type: 'Product' as const, url: p.image })),
        ...groups.map(g => ({ id: `c-${g.slug}`, title: g.label, slug: g.slug, type: 'Category' as const, url: g.image })),
      ]
      setMediaList(fallbackMedia)
    } finally {
      setMediaLoading(false)
    }
  }

  // — Fetch live data from PostgreSQL API
  const reloadData = async () => {
    setDataLoading(true)
    try {
      const [prods, cats] = await Promise.all([
        fetchProducts().catch(() => []),
        fetchCategories().catch(() => []),
      ])

      if (prods && prods.length > 0) {
        const mapped: Product[] = prods.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          brand: p.brand,
          category: p.subcategory?.category?.label || p.subcategory?.label || 'Uncategorized',
          subcategory: p.subcategory?.label,
          subcategorySlug: p.subcategory?.slug,
          categorySlug: p.subcategory?.category?.slug,
          price: formatPrice(Number(p.price)),
          rating: Number(p.rating).toFixed(1),
          reviewCount: p.reviewCount ?? 0,
          views: p.views || 0,
          image: p.image,
          images: p.images || [],
          description: p.description,
          tags: p.tags || [],
          affiliateUrl: p.affiliateUrl,
          guideHeadline: p.guideHeadline || '',
          highlights: p.highlights || [],
          itemDetails: p.itemDetails || [],
          specs: p.specs || [],
          pros: p.pros || [],
          cons: p.cons || [],
          prime: !!p.affiliateUrl,
          isSpotlight: !!p.isSpotlight,
        }))
        setItems(mapped)
      }

      if (cats && cats.length > 0) {
        setGroups(cats.map(apiCategoryToCategory))
      }

      await reloadMedia()
    } catch {
    } finally {
      setDataLoading(false)
    }
  }

  useEffect(() => {
    reloadData()
  }, [])

  // — Activity Fetch
  const fetchActivity = async () => {
    setActivityLoading(true)
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('commonlys_token') || localStorage.getItem('commonly_token')
        : null
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}
    try {
      let res = await fetch('/api/activity', { headers })
      let data = res.ok ? await res.json() : null
      if (!Array.isArray(data) && process.env.NEXT_PUBLIC_API_URL) {
        res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/activity`, { headers })
        data = res.ok ? await res.json() : []
      }
      setActivityItems(Array.isArray(data) ? data : [])
    } catch {
      if (process.env.NEXT_PUBLIC_API_URL) {
        try {
          const directRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/activity`, { headers })
          const directData = await directRes.json()
          setActivityItems(Array.isArray(directData) ? directData : [])
        } catch {
          setActivityItems([])
        }
      } else {
        setActivityItems([])
      }
    } finally {
      setActivityLoading(false)
    }
  }
  useEffect(() => { if (view === 'activity' || view === 'overview') fetchActivity() }, [view])
  useEffect(() => { if (view === 'media') reloadMedia() }, [view])

  // — Derived
  const filtered = useMemo(() => items.filter(item => {
    const matchesQuery = `${item.name} ${item.brand} ${item.category} ${item.subcategory || ''}`.toLowerCase().includes(query.toLowerCase())
    const selectedNavGroup = storefrontNavGroups.find(group => group.label === catFilter)
    const matchesCat = catFilter === 'All' || !!selectedNavGroup?.catalogSlugs.includes(item.categorySlug || '')
    return matchesQuery && matchesCat
  }), [items, query, catFilter])

  const filteredActivity = useMemo(() => activityItems.filter(a => {
    const matchesQuery = `${a.email || ''} ${a.productSlug || ''} ${a.eventName}`.toLowerCase().includes(activityQuery.toLowerCase())
    const matchesFilter = activityFilter === 'all' || a.eventType === activityFilter
    return matchesQuery && matchesFilter
  }), [activityItems, activityQuery, activityFilter])

  const [openDays, setOpenDays] = useState<Record<string, boolean>>({})

  const groupedActivity = useMemo(() => {
    const map = new Map<string, ActivityItem[]>()
    for (const item of filteredActivity) {
      const key = getDateKey(item.createdAt)
      const list = map.get(key) || []
      list.push(item)
      map.set(key, list)
    }

    const sortedKeys = Array.from(map.keys()).sort((a, b) => b.localeCompare(a))

    return sortedKeys.map(dateKey => {
      const dayItems = map.get(dateKey) || []
      const counts = {
        total: dayItems.length,
        login: dayItems.filter(i => i.eventType === 'login').length,
        register: dayItems.filter(i => i.eventType === 'register').length,
        affiliate_click: dayItems.filter(i => i.eventType === 'affiliate_click').length,
      }
      return {
        dateKey,
        label: formatDayHeading(dateKey),
        items: dayItems,
        counts,
      }
    })
  }, [filteredActivity])

  const toggleDay = (dateKey: string, index: number) => {
    setOpenDays(prev => {
      const isCurrentlyOpen = prev[dateKey] ?? (index === 0)
      return { ...prev, [dateKey]: !isCurrentlyOpen }
    })
  }

  const allExpanded = useMemo(() => {
    if (groupedActivity.length === 0) return false
    return groupedActivity.every((g, idx) => openDays[g.dateKey] ?? (idx === 0))
  }, [groupedActivity, openDays])

  const toggleAllDays = () => {
    const nextState = !allExpanded
    const updated: Record<string, boolean> = {}
    groupedActivity.forEach(g => {
      updated[g.dateKey] = nextState
    })
    setOpenDays(updated)
  }

  const filteredMedia = useMemo(() => {
    return mediaList.filter(item => {
      const matchesQuery = `${item.title} ${item.slug}`.toLowerCase().includes(mediaQuery.toLowerCase())
      const matchesFilter = mediaTab === 'all' || item.type === mediaTab
      return matchesQuery && matchesFilter
    })
  }, [mediaList, mediaQuery, mediaTab])

  const spotlight = items.find(p => p.isSpotlight) ?? items[0]
  const totalViews = items.reduce((sum, p) => sum + (p.views || 0), 0)
  const primeCount = items.filter(p => p.prime).length

  // — Product CRUD
  const update = (key: keyof ProductForm, value: string | string[] | boolean) => setForm(f => ({ ...f, [key]: value }))

  const openEdit = (item: Product) => {
    setEditing(item.slug)
    const navGroup = storefrontNavGroups.find(group => group.catalogSlugs.includes(item.categorySlug || ''))
    setForm({
      name: item.name, brand: item.brand, category: navGroup?.slug || '',
      subcategory: item.subcategorySlug || '', image: item.image,
      images: item.images || [],
      affiliateUrl: item.affiliateUrl || '',
      guideHeadline: item.guideHeadline || '',
      description: item.description,
      highlights: reconstructItems(item.highlights).join('\n'),
      itemDetails: parseItemDetails(item.itemDetails).map(r => r.hasLabel ? `${r.label}: ${r.value}` : r.value).join('\n'),
      specs: reconstructItems(item.specs).join('\n'),
      tags: reconstructItems(item.tags).join('\n'),
      rating: item.rating,
      views: String(item.views),
      pros: (item.pros || []).join('\n'),
      cons: (item.cons || []).join('\n'),
    })
    setShowProductForm(true)
  }

  const submitProduct = async (e: FormEvent) => {
    e.preventDefault()
    if (productSaving) return
    const slug = editing || slugify(form.name) || `product-${Date.now()}`
    const ratingNum = parseFloat(form.rating) || 5.0

    const selectedNavGroup = storefrontNavGroups.find(group => group.slug === form.category)
    const categorySlug =
      groups.find(group => group.slug === form.category)?.slug ||
      selectedNavGroup?.catalogSlugs.find(slug => groups.some(group => group.slug === slug)) ||
      form.category ||
      groups[0]?.slug ||
      'personal-edit'

    const subcategorySlug = form.subcategory || undefined
    const subcategoryLabel =
      selectedNavGroup?.subNiches
        ?.flatMap(sn => sn.items)
        .find(label => slugify(label) === form.subcategory) ||
      selectedNavGroup?.items.find(label => slugify(label) === form.subcategory) ||
      form.subcategory

    const payload = {
      slug,
      name: form.name.trim(),
      brand: form.brand.trim(),
      price: 0,
      rating: ratingNum,
      views: Number(form.views) || 0,
      image: form.image || (items[0]?.image ?? FALLBACK_IMG),
      images: form.images,
      description: form.description.trim(),
      affiliateUrl: form.affiliateUrl ? form.affiliateUrl.trim() : undefined,
      guideHeadline: form.guideHeadline.trim(),
      highlights: parseListInput(form.highlights),
      itemDetails: parseListInput(form.itemDetails),
      specs: parseListInput(form.specs),
      tags: parseListInput(form.tags),
      categorySlug,
      categoryLabel: selectedNavGroup?.label,
      subcategorySlug,
      subcategoryLabel,
      pros: form.pros
        ? form.pros.split(/\r?\n/).map(s => s.replace(/^[✓✔•\-\*\s]+/, '').trim()).filter(Boolean)
        : [],
      cons: form.cons
        ? form.cons.split(/\r?\n/).map(s => s.replace(/^[✗✘×•\-\*\s]+/, '').trim()).filter(Boolean)
        : [],
    }

    try {
      setProductSaving(true)
      if (editing) {
        await apiUpdateProduct(editing, payload)
      } else {
        await apiCreateProduct(payload)
      }
      setProductMessage(editing ? 'Product updated successfully' : 'Product added successfully')
      setTimeout(() => setProductMessage(''), 3000)
      await reloadData()
      setForm(emptyProduct)
      setEditing(null)
      setShowProductForm(false)
    } catch (err: any) {
      console.error('Failed to save product:', err)
      const isAuthError =
        err?.message?.toLowerCase().includes('unauthorized') ||
        err?.message?.includes('401') ||
        err?.message?.toLowerCase().includes('forbidden') ||
        err?.message?.includes('403')
      if (isAuthError) {
        alert('Unauthorized: You must be logged in as an administrator (admin@commonlys.com) to save or modify products.')
      } else {
        alert(`Error saving product: ${err?.message || 'Check inputs and ensure API is running'}`)
      }
    } finally {
      setProductSaving(false)
    }
  }

  // — Bulk Media Selection Helpers
  const toggleSelectMedia = (id: string) => {
    setSelectedMediaIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const toggleSelectAllMedia = () => {
    const currentFilteredIds = filteredMedia.map(m => m.id)
    const allSelected = currentFilteredIds.length > 0 && currentFilteredIds.every(id => selectedMediaIds.includes(id))
    if (allSelected) {
      setSelectedMediaIds(prev => prev.filter(id => !currentFilteredIds.includes(id)))
    } else {
      setSelectedMediaIds(prev => Array.from(new Set([...prev, ...currentFilteredIds])))
    }
  }

  const bulkRemoveMedia = async () => {
    if (selectedMediaIds.length === 0) return
    const itemsToDelete = mediaList.filter(m => selectedMediaIds.includes(m.id))
    if (!confirm(`Delete the ${itemsToDelete.length} selected item(s)? This action cannot be undone.`)) return

    setBulkDeletingMedia(true)
    try {
      let failed = 0
      for (const item of itemsToDelete) {
        try {
          await apiRemoveMedia(item.type, item.slug)
        } catch {
          failed++
        }
      }
      await reloadMedia()
      await reloadData()
      setSelectedMediaIds([])
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
      if (failed > 0) {
        alert(`Finished removing images, but ${failed} item(s) could not be removed.`)
      }
    } catch (err: any) {
      alert(`Bulk remove failed: ${err?.message || 'Error removing media'}`)
    } finally {
      setBulkDeletingMedia(false)
    }
  }

  // — Bulk Product Selection Helpers
  const toggleSelectProduct = (slug: string) => {
    setSelectedProductSlugs(prev =>
      prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]
    )
  }

  const toggleSelectAllProducts = () => {
    const currentFilteredSlugs = filtered.map(p => p.slug)
    const allSelected = currentFilteredSlugs.length > 0 && currentFilteredSlugs.every(slug => selectedProductSlugs.includes(slug))
    if (allSelected) {
      setSelectedProductSlugs(prev => prev.filter(slug => !currentFilteredSlugs.includes(slug)))
    } else {
      setSelectedProductSlugs(prev => Array.from(new Set([...prev, ...currentFilteredSlugs])))
    }
  }

  const bulkRemoveProducts = async () => {
    if (selectedProductSlugs.length === 0) return
    if (!confirm(`Are you sure you want to delete ${selectedProductSlugs.length} selected product(s) from the database? This cannot be undone.`)) return

    setBulkDeletingProducts(true)
    try {
      let failed = 0
      for (const slug of selectedProductSlugs) {
        try {
          await apiDeleteProduct(slug)
        } catch {
          failed++
        }
      }
      await reloadData()
      setSelectedProductSlugs([])
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
      if (failed > 0) {
        alert(`${failed} product(s) failed to delete.`)
      }
    } catch (err: any) {
      alert(`Bulk delete failed: ${err?.message || 'Error deleting products'}`)
    } finally {
      setBulkDeletingProducts(false)
    }
  }

  const removeProduct = async (slug: string) => {
    if (!confirm('Delete this product from the database? This cannot be undone.')) return
    try {
      await apiDeleteProduct(slug)
      await reloadData()
    } catch {
      setItems(c => c.filter(i => i.slug !== slug))
    }
  }

  // — Category CRUD
  const saveCategory = async (e: FormEvent) => {
    e.preventDefault()
    if (!categoryForm.label.trim()) return
    const slug = editingCategory || slugify(categoryForm.label)
    const payload = {
      slug,
      label: categoryForm.label.trim(),
      eyebrow: `The ${categoryForm.label.toLowerCase()} edit`,
      title: `Explore ${categoryForm.label.toLowerCase()} more intentionally.`,
      description: `A considered collection of ${categoryForm.label.toLowerCase()} products.`,
      image: categoryForm.image || (groups[0]?.image ?? FALLBACK_IMG),
    }

    try {
      if (editingCategory) {
        await apiUpdateCategory(editingCategory, payload)
      } else {
        await apiCreateCategory(payload)
      }
      await reloadData()
    } catch {
      const next: Category = {
        ...payload,
        tone: 'bg-secondary',
        items: [],
      }
      setGroups(current => editingCategory
        ? current.map(item => item.slug === editingCategory ? { ...item, ...next } : item)
        : [...current, next])
    }

    setCategoryForm({ label: '', image: '' })
    setEditingCategory(null)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const removeCategory = async (slug: string) => {
    if (!confirm('Remove this category from the database?')) return
    try {
      await apiDeleteCategory(slug)
      await reloadData()
    } catch {
      setGroups(current => current.filter(item => item.slug !== slug))
    }
  }

  const addSubcategory = async (categorySlug: string) => {
    if (!newSubcategoryLabel.trim()) return
    try {
      await apiAddSubcategory(categorySlug, newSubcategoryLabel.trim())
      await reloadData()
      setAddingSubcategoryTo(null)
      setNewSubcategoryLabel('')
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err: any) {
      alert(`Error adding subcategory: ${err?.message || 'Unknown error'}`)
    }
  }

  const saveSubcategoryEdit = async () => {
    if (!editingSubcategory || !editingSubcategory.label.trim()) return
    try {
      await apiUpdateSubcategoryLabel(editingSubcategory.slug, editingSubcategory.label.trim())
      await reloadData()
      setEditingSubcategory(null)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err: any) {
      alert(`Error updating subcategory: ${err?.message || 'Unknown error'}`)
    }
  }

  const removeSubcategory = async (slug: string) => {
    if (!confirm('Remove this subcategory? Products assigned to it will be unaffected but lose their subcategory.')) return
    try {
      await apiRemoveSubcategory(slug)
      await reloadData()
    } catch (err: any) {
      alert(`Error removing subcategory: ${err?.message || 'Unknown error'}`)
    }
  }

  const syncErgonomicSubcategories = async () => {
    if (syncingErgonomicSubcategories) return
    setSyncingErgonomicSubcategories(true)
    try {
      const category = (await fetchCategories()).find(item => item.slug === 'ergonomic-edit')
      if (!category) {
        alert('Could not find The Ergonomic Edit category in the database.')
        return
      }

      const additions = ['Smart Portable EV Charging Systems', '4K AI Smart Dash Cams']
      const removals = ['Custom Mechanical Keyboards', 'Heavy-Duty Monitor Arm Mounts']
      const existingSlugs = new Set(category.subcategories.map(subcategory => subcategory.slug))
      const subcategoriesToRemove = category.subcategories.filter(subcategory =>
        removals.some(label => slugify(label) === subcategory.slug),
      )

      if (
        subcategoriesToRemove.length > 0 &&
        !confirm('Remove Custom Mechanical Keyboards and Heavy-Duty Monitor Arm Mounts from The Ergonomic Edit? Products assigned to them will remain but lose their subcategory.')
      ) {
        return
      }

      for (const label of additions) {
        if (!existingSlugs.has(slugify(label))) {
          await apiAddSubcategory(category.slug, label)
        }
      }
      for (const subcategory of subcategoriesToRemove) {
        await apiRemoveSubcategory(subcategory.slug)
      }
      await reloadData()
      alert('The Ergonomic Edit subcategories have been updated.')
    } catch (err: any) {
      await reloadData()
      alert(`Error updating The Ergonomic Edit subcategories: ${err?.message || 'Unknown error'}`)
    } finally {
      setSyncingErgonomicSubcategories(false)
    }
  }

  // — Subcategory Image CRUD
  const saveSubImage = async (e: FormEvent) => {
    e.preventDefault()
    if (!subImageForm.slug || !subImageForm.url || subImageSaving) return
    setSubImageSaving(true)
    try {
      await apiUpdateSubcategoryImage(subImageForm.slug, subImageForm.url)
      await reloadMedia()
      await reloadData()
      setSubImageForm({ slug: '', url: '' })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err: any) {
      console.error('Failed to update subcategory image:', err)
      alert(`Error saving subcategory image: ${err?.message || 'Check connection'}`)
      setMediaList(prev => prev.map(m => m.slug === subImageForm.slug ? { ...m, url: subImageForm.url } : m))
    } finally {
      setSubImageSaving(false)
    }
  }

  // — Export helpers
  const exportJson = (data: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    Object.assign(document.createElement('a'), { href: url, download: filename }).click()
    URL.revokeObjectURL(url)
  }

  const exportCsv = (rows: ActivityItem[]) => {
    const headers = ['ID', 'Event Type', 'Event Name', 'Email', 'Location', 'Product', 'Date']
    const lines = rows.map(r => [r.id, r.eventType, r.eventName, r.email || '', r.location || '', r.productSlug || '', r.createdAt].map(v => `"${v}"`).join(','))
    const blob = new Blob([[headers.join(','), ...lines].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    Object.assign(document.createElement('a'), { href: url, download: 'commonlys-activity.csv' }).click()
    URL.revokeObjectURL(url)
  }

  const resetToDefaults = () => {
    reloadData()
    try {
      localStorage.removeItem(STORAGE_KEYS.products)
      localStorage.removeItem(STORAGE_KEYS.categories)
      localStorage.removeItem(STORAGE_KEYS.subImages)
    } catch {}
    setResetConfirm(false)
  }

  // — Navigation
  const nav: { id: View; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'catalog', label: 'Product Catalog', icon: Package },
    { id: 'categories', label: 'Categories', icon: Tag },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'activity', label: 'Activity & Analytics', icon: Activity },
    { id: 'reviews', label: 'Reviews & Choice', icon: Star },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  const currentNavItem = nav.find(n => n.id === view)

  if (authLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#F7F7F5]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
            Checking administrator session...
          </p>
        </div>
      </main>
    )
  }

  if (!user || user.role !== 'admin') {
    return <AdminLoginGate onLoginSuccess={reloadData} />
  }

  return (
    <main className="min-h-screen bg-[#F7F7F5] overflow-x-hidden">
      {/* ── Mobile Header ─────────────────────────────────────── */}
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b bg-background px-4 md:hidden">
        <Link href="/" className="font-sans text-xl">Commonlys.</Link>
        <button type="button" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
          <Menu className="size-5" />
        </button>
      </header>

      {/* ── Sidebar ───────────────────────────────────────────── */}
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-background transition-transform duration-200 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:block`}>
        <div className="flex h-16 items-center justify-between border-b px-6">
          <Link href="/" className="font-sans text-2xl" onClick={() => setSidebarOpen(false)}>Commonlys.</Link>
          <button type="button" className="md:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="size-4" />
          </button>
        </div>

        <div className="px-4 pt-5">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Admin workspace</p>
        </div>

        <nav className="mt-2 flex flex-1 flex-col gap-0.5 px-4">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => { setView(id); setSidebarOpen(false) }}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${view === id ? 'bg-primary/10 text-primary font-semibold' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
            >
              <Icon className="size-4 shrink-0" />
              {label}
              {view === id && <ChevronRight className="ml-auto size-3.5 text-primary" />}
            </button>
          ))}
        </nav>

        <div className="border-t p-4 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <Globe className="size-4" />
            View Storefront
            <ExternalLink className="ml-auto size-3 opacity-50" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false)
              logout()
              window.location.href = '/'
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="size-4 shrink-0" />
            <span className="shrink-0">Log out</span>
            {user?.email && (
              <span className="ml-auto max-w-[100px] truncate text-[11px] text-muted-foreground font-normal">
                {user.email}
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* ── Main Content ──────────────────────────────────────── */}
      <div className="md:pl-64">
        {/* Page Header */}
        <header className="sticky top-14 md:top-0 z-30 border-b bg-background/95 backdrop-blur-sm px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-4 min-w-0">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Admin</span>
                <ChevronRight className="size-3 text-muted-foreground/50 shrink-0" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground truncate">{currentNavItem?.label}</span>
              </div>
              <h1 className="mt-0.5 font-sans text-lg sm:text-xl truncate">{currentNavItem?.label}</h1>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {productMessage && (
                <span role="status" className="hidden sm:flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <Check className="size-3" /> {productMessage}
                </span>
              )}
              {saved && (
                <span className="hidden sm:flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                  <Check className="size-3" /> Saved
                </span>
              )}
              {view === 'catalog' && (
                <Button size="sm" onClick={() => { setEditing(null); setForm(emptyProduct); setShowProductForm(true) }} className="h-8 rounded-full text-xs px-2.5 sm:px-3">
                  <Plus className="size-3.5" />
                  <span className="hidden sm:inline">Add Product</span>
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-full text-xs gap-1.5 px-2.5 sm:px-3"
                onClick={reloadData}
                disabled={dataLoading}
                title="Fetch latest data from PostgreSQL database"
              >
                <RefreshCw className={`size-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Sync DB</span>
              </Button>
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-xs font-medium whitespace-nowrap transition-all hover:bg-muted hover:text-foreground"
                title="View Storefront"
              >
                <Globe className="size-3.5" />
                <span>Storefront</span>
              </Link>
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-full text-xs gap-1.5 px-2.5 sm:px-3 text-destructive border-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 shrink-0"
                onClick={() => {
                  logout()
                  window.location.href = '/'
                }}
                title={user?.email ? `Signed in as ${user.email} (Click to log out)` : 'Log out of admin'}
              >
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Log out</span>
              </Button>
            </div>
          </div>
        </header>

        <section className="p-5 lg:p-8">

          {/* ════════════════════ OVERVIEW ════════════════════ */}
          {view === 'overview' && (
            <div className="space-y-8">
              {/* KPI Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total Products" value={items.length} icon={Package} trend={`${primeCount} Amazon Prime eligible`} accent />
                <StatCard label="Catalog Views" value={totalViews.toLocaleString()} icon={Eye} trend="Across all products" />
                <StatCard label="Categories" value={groups.length} icon={Tag} trend={`${Object.keys(subImages).length} subcategory media`} />
                <StatCard label="Activity Events" value={activityItems.length} icon={TrendingUp} trend="Registrations & clicks" />
              </div>

              {/* Spotlight Preview */}
              <Card className="border-border/70 overflow-hidden">
                <div className="grid lg:grid-cols-[.45fr_1fr]">
                  <div className="relative aspect-[5/3] lg:aspect-auto overflow-hidden bg-muted">
                    <img
                      src={spotlight?.image}
                      alt={spotlight?.name}
                      className="size-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMG }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/30" />
                    <div className="absolute top-4 left-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                        <Sparkles className="size-2.5" /> Clinical Spotlight
                      </span>
                    </div>
                  </div>
                  <CardContent className="p-6 flex flex-col justify-center gap-4">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">{spotlight?.brand}</p>
                      <h2 className="mt-2 font-sans text-2xl leading-snug">{spotlight?.name}</h2>
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{spotlight?.description}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" /> {spotlight?.rating} ({spotlight?.reviewCount?.toLocaleString() ?? 0})
                      </span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">{spotlight?.category}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="h-8 rounded-full text-xs" onClick={() => spotlight && openEdit(spotlight)}>
                        Edit Spotlight
                      </Button>
                      <Link
                        href={`/products/${spotlight?.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-2.5 text-xs font-medium whitespace-nowrap text-primary-foreground transition-all hover:bg-primary/80"
                      >
                        Preview <ExternalLink className="size-3" />
                      </Link>
                    </div>
                  </CardContent>
                </div>
              </Card>

              {/* Recent Products */}
              <Card className="border-border/70">
                <CardHeader className="flex-row items-center justify-between pb-4">
                  <CardTitle className="text-base">Recent Products</CardTitle>
                  <Button variant="ghost" size="sm" className="h-7 rounded-full text-xs" onClick={() => setView('catalog')}>
                    View all <ArrowRight className="size-3" />
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-border/50">
                    {items.slice(0, 5).map(item => (
                      <div key={item.slug} className="flex items-center gap-4 px-6 py-3.5">
                        <img
                          src={item.image}
                          alt=""
                          className="size-11 shrink-0 rounded-lg object-cover bg-muted"
                          onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMG }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{item.name}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{item.brand} · {item.category}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {item.prime && (
                            <span className="hidden rounded-full bg-[#131921] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#FF9900] sm:inline-flex">Prime</span>
                          )}
                          {item.isSpotlight && (
                            <span className="hidden rounded-full bg-rose-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-rose-600 border border-rose-200 sm:inline-flex">Spotlight</span>
                          )}
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(item)}>
                            <Settings className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="border-border/70">
                <CardHeader className="flex-row items-center justify-between pb-4">
                  <CardTitle className="text-base">Recent Activity</CardTitle>
                  <Button variant="ghost" size="sm" className="h-7 rounded-full text-xs" onClick={() => setView('activity')}>
                    View all <ArrowRight className="size-3" />
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  {activityLoading ? (
                    <div className="flex items-center justify-center py-10">
                      <Loader2 className="size-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : activityItems.length === 0 ? (
                    <div className="px-6 py-10 text-center">
                      <Activity className="mx-auto size-8 text-muted-foreground/40" />
                      <p className="mt-3 text-sm text-muted-foreground">No activity recorded yet.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-border/50">
                      {activityItems.slice(0, 6).map(a => (
                        <div key={a.id} className="flex items-center justify-between gap-4 px-6 py-3.5">
                          <div>
                            <p className="text-sm font-medium">{a.eventName}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {a.email || 'Guest'}{a.location ? ` · ${a.location}` : ''}{a.productSlug ? ` · ${a.productSlug}` : ''}
                            </p>
                          </div>
                          <time className="shrink-0 text-[11px] text-muted-foreground">{formatDate(a.createdAt)}</time>
                        </div>
                        ))}
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>
          )}

          {/* ════════════════════ CATALOG ════════════════════ */}
          {view === 'catalog' && (
            <div className="space-y-4">
              {/* Filters */}
              <Card className="border-border/70">
                <CardContent className="p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products…" className="h-9 pl-9 text-sm" />
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {['All', ...storefrontNavGroups.map(group => group.label)].map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCatFilter(cat)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider transition-colors ${catFilter === cat ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground hover:border-primary/40'}`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Product List */}
              <Card className="border-border/70">
                <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 py-4">
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-full text-xs gap-1.5"
                      onClick={toggleSelectAllProducts}
                      disabled={filtered.length === 0}
                    >
                      {filtered.length > 0 && filtered.every(p => selectedProductSlugs.includes(p.slug)) ? (
                        <><CheckSquare className="size-3.5 text-primary" /><span>Deselect All</span></>
                      ) : (
                        <><Square className="size-3.5 text-muted-foreground" /><span>Select All ({filtered.length})</span></>
                      )}
                    </Button>
                    <CardTitle className="text-sm text-muted-foreground font-normal">
                      {filtered.length} product{filtered.length !== 1 ? 's' : ''} found
                    </CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="h-8 rounded-full text-xs" onClick={() => exportJson(items, 'commonlys-catalog.json')}>
                      <Download className="size-3.5" /> Export JSON
                    </Button>
                    <Button size="sm" className="h-8 rounded-full text-xs" onClick={() => { setEditing(null); setForm(emptyProduct); setShowProductForm(true) }}>
                      <Plus className="size-3.5" /> Add Product
                    </Button>
                  </div>
                </CardHeader>
                {selectedProductSlugs.length > 0 && (
                  <div className="flex items-center justify-between gap-3 border-y border-primary/20 bg-primary/5 px-5 py-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                      <CheckSquare className="size-4" />
                      <span>{selectedProductSlugs.length} product{selectedProductSlugs.length > 1 ? 's' : ''} selected</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 rounded-full text-xs"
                        onClick={() => setSelectedProductSlugs([])}
                        disabled={bulkDeletingProducts}
                      >
                        Clear
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="h-7 rounded-full text-xs gap-1.5"
                        onClick={bulkRemoveProducts}
                        disabled={bulkDeletingProducts}
                      >
                        {bulkDeletingProducts ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                        {bulkDeletingProducts ? 'Deleting…' : `Delete Selected (${selectedProductSlugs.length})`}
                      </Button>
                    </div>
                  </div>
                )}
                <CardContent className="p-0">
                  {filtered.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <Package className="mx-auto size-10 text-muted-foreground/30" />
                      <p className="mt-4 text-sm text-muted-foreground">No products found</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-border/50">
                      {filtered.map(item => {
                        const isSelected = selectedProductSlugs.includes(item.slug)
                        return (
                          <div key={item.slug} className={`flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-4 transition-colors ${isSelected ? 'bg-primary/5' : 'hover:bg-muted/30'}`}>
                            <button
                              type="button"
                              aria-label={isSelected ? `Deselect ${item.name}` : `Select ${item.name}`}
                              onClick={() => toggleSelectProduct(item.slug)}
                              className={`flex size-5 shrink-0 items-center justify-center rounded border transition-all ${
                                isSelected
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-muted-foreground/30 hover:border-primary text-transparent'
                              }`}
                            >
                              <Check className={`size-3 stroke-[3] ${isSelected ? 'text-primary-foreground' : 'opacity-0'}`} />
                            </button>
                            <img
                              src={item.image}
                            alt=""
                            className="size-14 shrink-0 rounded-xl object-cover bg-muted"
                            onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMG }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start gap-2 flex-wrap">
                              <p className="font-semibold text-sm">{item.name}</p>
                              {item.prime && <span className="rounded-full bg-[#131921] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#FF9900]">Prime</span>}
                              {item.isSpotlight && <span className="rounded-full bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-600 border border-rose-200">Spotlight</span>}
                            </div>
                            <p className="mt-0.5 text-xs text-muted-foreground">{item.brand} · {item.category}{item.subcategory ? ` / ${item.subcategory}` : ''}</p>
                            <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                              <Star className="size-3 fill-amber-400 text-amber-400" /> {item.rating}
                              <span>({item.reviewCount?.toLocaleString() ?? 0})</span>
                              <span>·</span>
                              <Eye className="size-3" /> {item.views.toLocaleString()} views
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <Button variant="outline" size="sm" className="h-7 rounded-full text-xs" onClick={() => openEdit(item)}>Edit</Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => removeProduct(item.slug)}>
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>
          )}

          {/* ════════════════════ CATEGORIES ════════════════════ */}
          {view === 'categories' && (
            <div className="grid gap-6 lg:grid-cols-[.75fr_1.25fr]">
              <Card className="h-fit border-border/70">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base">{editingCategory ? 'Edit Category' : 'Add Category'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={saveCategory} className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Category Name</label>
                      <Input value={categoryForm.label} onChange={event => setCategoryForm({ ...categoryForm, label: event.target.value })} placeholder="e.g. Smart Automotive Tech" required />
                    </div>
                    <ImagePicker value={categoryForm.image} onChange={value => setCategoryForm({ ...categoryForm, image: value })} label="Hero Image" />
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" className="h-8 rounded-full text-xs">
                        <Save className="size-3.5" /> {editingCategory ? 'Save Changes' : 'Add Category'}
                      </Button>
                      {editingCategory && (
                        <Button type="button" variant="ghost" size="sm" className="h-8 rounded-full text-xs" onClick={() => { setEditingCategory(null); setCategoryForm({ label: '', image: '' }) }}>
                          Cancel
                        </Button>
                      )}
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card className="border-border/70">
                <CardHeader className="pb-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-base">Categories &amp; Navbar Dropdowns ({groups.length})</CardTitle>
                      <p className="mt-0.5 text-xs text-muted-foreground">Each subcategory appears as a link inside the navbar dropdown for that category.</p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-full text-xs"
                      onClick={syncErgonomicSubcategories}
                      disabled={syncingErgonomicSubcategories}
                    >
                      {syncingErgonomicSubcategories ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
                      Sync Ergonomic Edit
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {groups.map(group => (
                    <div key={group.slug} className="overflow-hidden rounded-xl border border-border/70">
                      {group.image && (
                        <div className="relative aspect-[4/1] overflow-hidden bg-muted">
                          <img src={group.image} alt={group.label} className="size-full object-cover" onError={event => { (event.target as HTMLImageElement).src = FALLBACK_IMG }} />
                          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
                          <div className="absolute inset-4"><p className="font-sans text-xl text-white">{group.label}</p></div>
                        </div>
                      )}
                      <div className="p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            {!group.image && <p className="text-sm font-semibold">{group.label}</p>}
                            <p className="mt-0.5 text-xs text-muted-foreground">{group.items.length} subcategories in navbar dropdown</p>
                          </div>
                          <div className="flex shrink-0 gap-1.5">
                            <Button variant="outline" size="sm" className="h-7 rounded-full text-xs" onClick={() => { setEditingCategory(group.slug); setCategoryForm({ label: group.label, image: group.image }) }}>
                              Edit
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => removeCategory(group.slug)}>
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </div>
                        <div className="mt-3 space-y-1.5">
                          {group.items.map(subLabel => {
                            const subSlug = slugify(subLabel)
                            const isEditingSubcategory = editingSubcategory?.slug === subSlug
                            return (
                              <div key={subSlug} className="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
                                {isEditingSubcategory ? (
                                  <>
                                    <Input
                                      autoFocus
                                      value={editingSubcategory.label}
                                      onChange={event => setEditingSubcategory({ ...editingSubcategory, label: event.target.value })}
                                      className="h-7 flex-1 text-xs"
                                      onKeyDown={async event => {
                                        if (event.key === 'Enter') { event.preventDefault(); await saveSubcategoryEdit() }
                                        if (event.key === 'Escape') setEditingSubcategory(null)
                                      }}
                                    />
                                    <Button size="sm" className="h-7 rounded-full px-2 text-xs" onClick={saveSubcategoryEdit}><Check className="size-3" /></Button>
                                    <Button variant="ghost" size="sm" className="h-7 rounded-full px-2 text-xs" onClick={() => setEditingSubcategory(null)}><X className="size-3" /></Button>
                                  </>
                                ) : (
                                  <>
                                    <span className="flex-1 text-xs font-medium">{subLabel}</span>
                                    <Link href={`/category/${getStorefrontRouteSlug(group.slug)}/${subSlug}`} target="_blank" className="text-muted-foreground hover:text-accent"><ExternalLink className="size-3" /></Link>
                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground" onClick={() => setEditingSubcategory({ slug: subSlug, label: subLabel, categorySlug: group.slug })}><Settings className="size-3" /></Button>
                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => removeSubcategory(subSlug)}><Trash2 className="size-3" /></Button>
                                  </>
                                )}
                              </div>
                            )
                          })}

                          {addingSubcategoryTo === group.slug ? (
                            <div className="flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/5 px-3 py-2">
                              <Input
                                autoFocus
                                value={newSubcategoryLabel}
                                onChange={event => setNewSubcategoryLabel(event.target.value)}
                                placeholder="Subcategory name…"
                                className="h-7 flex-1 text-xs"
                                onKeyDown={async event => {
                                  if (event.key === 'Enter') { event.preventDefault(); await addSubcategory(group.slug) }
                                  if (event.key === 'Escape') { setAddingSubcategoryTo(null); setNewSubcategoryLabel('') }
                                }}
                              />
                              <Button size="sm" className="h-7 rounded-full px-2 text-xs" onClick={() => addSubcategory(group.slug)}><Check className="size-3" /></Button>
                              <Button variant="ghost" size="sm" className="h-7 rounded-full px-2 text-xs" onClick={() => { setAddingSubcategoryTo(null); setNewSubcategoryLabel('') }}><X className="size-3" /></Button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => { setAddingSubcategoryTo(group.slug); setNewSubcategoryLabel('') }}
                              className="flex w-full items-center gap-2 rounded-lg border border-dashed border-border/60 px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                            >
                              <Plus className="size-3" /> Add subcategory to {group.label} dropdown
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
              </div>
          )}

          {/* ════════════════════ MEDIA LIBRARY ════════════════════ */}
          {view === 'media' && (
            <div className="space-y-6">
              <Card className="border-border/70">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base">{subImageForm.slug ? `Editing: ${subImageForm.slug}` : 'Add / Update Subcategory Image'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={saveSubImage} className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Subcategory</label>
                      <select
                        value={subImageForm.slug}
                        onChange={e => setSubImageForm({ ...subImageForm, slug: e.target.value })}
                        className="h-9 rounded-md border bg-background px-3 text-sm"
                        required
                      >
                        <option value="">— Select a subcategory —</option>
                        {storefrontNavGroups.map(group => (
                          <optgroup key={group.slug} label={group.label}>
                            {group.items.map(subLabel => {
                              const subSlug = slugify(subLabel)
                              return (
                                <option key={subSlug} value={subSlug}>{subLabel}</option>
                              )
                            })}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    <ImagePicker value={subImageForm.url} onChange={v => setSubImageForm({ ...subImageForm, url: v })} label="Hero Image" />
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" className="rounded-full text-xs h-8" disabled={subImageSaving}>
                        {subImageSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                        {subImageSaving ? 'Saving…' : 'Save Image'}
                      </Button>
                      {subImageForm.slug && (
                        <Button type="button" variant="ghost" size="sm" className="rounded-full text-xs h-8" onClick={() => setSubImageForm({ slug: '', url: '' })} disabled={subImageSaving}>Cancel</Button>
                      )}
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card className="border-border/70">
                <CardHeader className="flex-row items-center justify-between pb-4 flex-wrap gap-4">
                  <div>
                    <CardTitle className="text-base">Media Library ({mediaList.length})</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">Live assets from PostgreSQL (Products, Categories, and Subcategories)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative w-52">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                      <Input value={mediaQuery} onChange={e => setMediaQuery(e.target.value)} placeholder="Search media…" className="h-8 pl-8 text-xs" />
                    </div>
                    <Button variant="outline" size="sm" className="h-8 rounded-full text-xs" onClick={reloadMedia} disabled={mediaLoading}>
                      <RefreshCw className={`size-3.5 ${mediaLoading ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Media Type Filter Tabs & Select All */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 mb-5">
                    <div className="flex gap-1.5 flex-wrap">
                      {[
                        ['all', `All (${mediaList.length})`],
                        ['Product', `Products (${mediaList.filter(m => m.type === 'Product').length})`],
                        ['Category', `Categories (${mediaList.filter(m => m.type === 'Category').length})`],
                        ['Subcategory', `Subcategories (${mediaList.filter(m => m.type === 'Subcategory').length})`],
                      ].map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setMediaTab(val as any)}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${mediaTab === val ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 rounded-full text-xs gap-1.5"
                      onClick={toggleSelectAllMedia}
                      disabled={filteredMedia.length === 0}
                    >
                      {filteredMedia.length > 0 && filteredMedia.every(m => selectedMediaIds.includes(m.id)) ? (
                        <><CheckSquare className="size-3 text-primary" /><span>Deselect All</span></>
                      ) : (
                        <><Square className="size-3 text-muted-foreground" /><span>Select All ({filteredMedia.length})</span></>
                      )}
                    </Button>
                  </div>

                  {/* Multi-Select Action Banner */}
                  {selectedMediaIds.length > 0 && (
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                        <CheckSquare className="size-4 text-primary" />
                        <span>{selectedMediaIds.length} item{selectedMediaIds.length > 1 ? 's' : ''} selected</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-8 rounded-full text-xs"
                          onClick={() => setSelectedMediaIds([])}
                          disabled={bulkDeletingMedia}
                        >
                          Clear Selection
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="h-8 rounded-full text-xs gap-1.5 font-medium px-4 shadow-sm"
                          onClick={bulkRemoveMedia}
                          disabled={bulkDeletingMedia}
                        >
                          {bulkDeletingMedia ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                          {bulkDeletingMedia ? 'Deleting Items…' : `Delete Items Selected (${selectedMediaIds.length})`}
                        </Button>
                      </div>
                    </div>
                  )}

                  {mediaLoading ? (
                    <div className="flex items-center justify-center py-16">
                      <Loader2 className="size-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : filteredMedia.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                      <ImageIcon className="mx-auto size-10 text-muted-foreground/30" />
                      <p className="mt-4 text-sm text-muted-foreground">No media assets found.</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredMedia.map((item) => {
                        const isSelected = selectedMediaIds.includes(item.id)
                        return (
                          <div
                            key={item.id}
                            className={`group relative overflow-hidden rounded-xl border bg-card transition-all ${
                              isSelected
                                ? 'border-primary ring-2 ring-primary/40 shadow-sm'
                                : 'border-border/70 hover:border-primary/40'
                            }`}
                          >
                            <div
                              className="relative aspect-video overflow-hidden bg-muted cursor-pointer"
                              onClick={() => toggleSelectMedia(item.id)}
                            >
                              <img
                                src={item.url}
                                alt={item.title}
                                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMG }}
                              />
                              <div className="absolute top-2 left-2">
                                <span className="rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                                  {item.type}
                                </span>
                              </div>
                              <button
                                type="button"
                                aria-label={isSelected ? `Deselect ${item.title}` : `Select ${item.title}`}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  toggleSelectMedia(item.id)
                                }}
                                className={`absolute top-2 right-2 flex size-6 items-center justify-center rounded-md border transition-all ${
                                  isSelected
                                    ? 'border-primary bg-primary text-primary-foreground shadow-md'
                                    : 'border-white/70 bg-black/50 text-white/40 hover:border-white hover:text-white'
                                }`}
                              >
                                <Check className={`size-3.5 stroke-[3] ${isSelected ? 'text-primary-foreground' : 'opacity-0'}`} />
                              </button>
                            </div>
                            <div className="flex items-center justify-between gap-2 p-3">
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold">{item.title}</p>
                                <p className="truncate text-[10px] text-muted-foreground">{item.slug}</p>
                              </div>
                              <div className="flex shrink-0 gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 rounded-full text-[11px] px-2"
                                  onClick={() => {
                                    setSubImageForm({ slug: item.slug, url: item.url })
                                    window.scrollTo({ top: 0, behavior: 'smooth' })
                                  }}
                                >
                                  Edit
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 rounded-full text-[11px] px-2 text-muted-foreground"
                                  onClick={() => {
                                    navigator.clipboard.writeText(item.url)
                                    setSaved(true)
                                    setTimeout(() => setSaved(false), 2000)
                                  }}
                                >
                                  Copy URL
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 rounded-full text-[11px] px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                                  onClick={async () => {
                                    if (!confirm(`Remove image for ${item.type} "${item.title}"?`)) return
                                    try {
                                      await apiRemoveMedia(item.type, item.slug)
                                      await reloadMedia()
                                      await reloadData()
                                      setSelectedMediaIds(prev => prev.filter(id => id !== item.id))
                                      setSaved(true)
                                      setTimeout(() => setSaved(false), 2000)
                                    } catch (err: any) {
                                      alert(`Failed to remove image: ${err?.message || 'Error'}`)
                                    }
                                  }}
                                >
                                  Remove
                                </Button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Floating Action Bar for Media Library */}
              {selectedMediaIds.length > 0 && (
                <aside aria-label="Bulk actions" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-full border border-border/80 bg-background/95 backdrop-blur-md px-4 py-2.5 shadow-2xl">
                  <span className="text-xs font-semibold text-foreground whitespace-nowrap">
                    {selectedMediaIds.length} item{selectedMediaIds.length > 1 ? 's' : ''} selected
                  </span>
                  <div className="h-4 w-px bg-border" />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 rounded-full text-xs px-2.5 text-muted-foreground hover:text-foreground"
                    onClick={() => setSelectedMediaIds([])}
                    disabled={bulkDeletingMedia}
                  >
                    Clear
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="h-7 rounded-full text-xs gap-1.5 font-medium px-3.5 shadow-sm"
                    onClick={bulkRemoveMedia}
                    disabled={bulkDeletingMedia}
                  >
                    {bulkDeletingMedia ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                    {bulkDeletingMedia ? 'Deleting Items…' : `Delete Items Selected (${selectedMediaIds.length})`}
                  </Button>
                </aside>
              )}
            </div>
          )}

          {/* ════════════════════ ACTIVITY ════════════════════ */}
          {view === 'activity' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard label="Total Events" value={activityItems.length} icon={Activity} />
                <StatCard label="Registrations" value={activityItems.filter(a => a.eventType === 'register').length} icon={Users} accent />
                <StatCard label="Affiliate Clicks" value={activityItems.filter(a => a.eventType === 'affiliate_click').length} icon={ExternalLink} />
              </div>

              <Card className="border-border/70">
                <CardHeader className="flex-row items-center justify-between gap-4 pb-4 flex-wrap">
                  <CardTitle className="text-base">Activity Log</CardTitle>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                      <Input value={activityQuery} onChange={e => setActivityQuery(e.target.value)} placeholder="Search by email or product…" className="h-8 pl-8 text-xs w-56" />
                    </div>
                    <Button variant="outline" size="sm" className="h-8 rounded-full text-xs" onClick={fetchActivity} disabled={activityLoading}>
                      {activityLoading ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />} Refresh
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 rounded-full text-xs" onClick={() => exportCsv(filteredActivity)}>
                      <Download className="size-3.5" /> Export CSV
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {/* Filter Tabs and Controls */}
                  <div className="flex items-center justify-between gap-2 border-b px-5 py-3 flex-wrap">
                    <div className="flex gap-1.5 flex-wrap">
                      {[['all', 'All'], ['register', 'Signups'], ['login', 'Logins'], ['affiliate_click', 'Affiliate Clicks']].map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setActivityFilter(val)}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${activityFilter === val ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {groupedActivity.length > 1 && (
                      <button
                        type="button"
                        onClick={toggleAllDays}
                        className="rounded-full border border-border/80 bg-background px-3 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                      >
                        {allExpanded ? 'Collapse all days' : 'Expand all days'}
                      </button>
                    )}
                  </div>

                  {activityLoading ? (
                    <div className="flex items-center justify-center py-16">
                      <Loader2 className="size-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : filteredActivity.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                      <Activity className="mx-auto size-10 text-muted-foreground/30" />
                      <p className="mt-4 text-sm text-muted-foreground">No activity yet.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-border/60">
                      {groupedActivity.map((group, groupIdx) => {
                        const isOpen = openDays[group.dateKey] ?? (groupIdx === 0)
                        return (
                          <div key={group.dateKey} className="border-b last:border-b-0 border-border/50">
                            {/* Daily Accordion Header */}
                            <button
                              type="button"
                              onClick={() => toggleDay(group.dateKey, groupIdx)}
                              className="flex w-full items-center justify-between gap-3 bg-muted/20 px-5 py-3 hover:bg-muted/40 transition-colors text-left"
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-wrap sm:flex-nowrap">
                                <div className="flex items-center gap-2">
                                  <Calendar className="size-3.5 text-muted-foreground shrink-0" />
                                  <span className="font-semibold text-xs text-foreground tracking-tight">{group.label}</span>
                                </div>
                                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                                  {group.counts.total} {group.counts.total === 1 ? 'event' : 'events'}
                                </span>
                              </div>

                              <div className="flex items-center gap-2.5 shrink-0">
                                {/* Event type pills for the day */}
                                <div className="hidden sm:flex items-center gap-1.5 text-[10px]">
                                  {group.counts.login > 0 && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 px-1.5 py-0.5 text-blue-600 font-medium">
                                      <span className="size-1.5 rounded-full bg-blue-500" />
                                      {group.counts.login} {group.counts.login === 1 ? 'login' : 'logins'}
                                    </span>
                                  )}
                                  {group.counts.register > 0 && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-emerald-600 font-medium">
                                      <span className="size-1.5 rounded-full bg-emerald-500" />
                                      {group.counts.register} {group.counts.register === 1 ? 'signup' : 'signups'}
                                    </span>
                                  )}
                                  {group.counts.affiliate_click > 0 && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-1.5 py-0.5 text-amber-600 font-medium">
                                      <span className="size-1.5 rounded-full bg-amber-500" />
                                      {group.counts.affiliate_click} {group.counts.affiliate_click === 1 ? 'click' : 'clicks'}
                                    </span>
                                  )}
                                </div>
                                <div className="flex size-6 items-center justify-center rounded-md text-muted-foreground">
                                  {isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                                </div>
                              </div>
                            </button>

                            {/* Accordion Content */}
                            {isOpen && (
                              <div className="divide-y divide-border/40 bg-card">
                                {group.items.map(a => (
                                  <div key={a.id} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-muted/10 transition-colors">
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div
                                        className={`size-2 rounded-full shrink-0 ${
                                          a.eventType === 'register'
                                            ? 'bg-emerald-500'
                                            : a.eventType === 'login'
                                            ? 'bg-blue-500'
                                            : 'bg-amber-500'
                                        }`}
                                      />
                                      <div className="min-w-0">
                                        <p className="text-sm font-medium leading-snug">{a.eventName}</p>
                                        <p className="mt-0.5 text-xs text-muted-foreground truncate">
                                          {a.email || 'Guest'}
                                          {a.location ? ` · ${a.location}` : ''}
                                          {a.productSlug ? ` · ${a.productSlug}` : ''}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                      <time className="text-[11px] font-medium text-foreground">{formatTime(a.createdAt)}</time>
                                      <p className="text-[10px] text-muted-foreground">{formatDate(a.createdAt).split(',')[0]}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>
          )}

          {/* ════════════════════ REVIEWS ════════════════════ */}
          {view === 'reviews' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  {(['chairs', 'desks'] as ReviewCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setReviewTab(cat)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                        reviewTab === cat ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground hover:border-primary/40'
                      }`}
                    >
                      {cat === 'chairs' ? 'Gaming Chairs' : 'Gaming Desks'}
                    </button>
                  ))}
                </div>
                <Button
                  size="sm"
                  className="h-8 rounded-full text-xs"
                  onClick={() => {
                    setEditingReviewId(null)
                    setReviewForm({ ...emptyReview, category: reviewTab })
                    setReviewProsInput('')
                    setReviewConsInput('')
                    setShowReviewForm(true)
                  }}
                >
                  <Plus className="size-3.5" /> Add {reviewTab === 'chairs' ? 'Chair' : 'Desk'}
                </Button>
              </div>

              {/* Review items list */}
              <Card className="border-border/70">
                <CardContent className="p-0">
                  {reviewItems.filter((r) => r.category === reviewTab).length === 0 ? (
                    <div className="py-16 text-center">
                      <Star className="mx-auto size-10 text-muted-foreground/30" />
                      <p className="mt-4 text-sm text-muted-foreground">No {reviewTab} added yet.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-border/50">
                      {reviewItems
                        .filter((r) => r.category === reviewTab)
                        .sort((a, b) => a.rank - b.rank)
                        .map((item) => (
                          <div key={item.id} className="flex items-center gap-4 px-5 py-4">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                              {item.rank}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold uppercase tracking-widest text-accent">{item.badge}</p>
                              <p className="text-sm font-semibold">{item.name}</p>
                              <p className="text-xs text-muted-foreground truncate">{item.highlight}</p>
                            </div>
                            <div className="flex shrink-0 gap-1.5">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 rounded-full text-xs"
                                onClick={() => {
                                  setEditingReviewId(item.id)
                                  setReviewForm({
                                    category: item.category,
                                    rank: item.rank,
                                    badge: item.badge,
                                    name: item.name,
                                    highlight: item.highlight,
                                    subTitle: item.subTitle,
                                    asin: item.asin,
                                    secretlab: item.secretlab,
                                    andaseat: item.andaseat,
                                    seatType: item.seatType || '',
                                    recline: item.recline || '',
                                    surface: item.surface || '',
                                    material: item.material || '',
                                    weightCapacity: item.weightCapacity,
                                    warranty: item.warranty,
                                    pros: item.pros,
                                    cons: item.cons,
                                  })
                                  setReviewProsInput(item.pros.join('\n'))
                                  setReviewConsInput(item.cons.join('\n'))
                                  setShowReviewForm(true)
                                }}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                onClick={() => {
                                  if (!confirm('Delete this review item?')) return
                                  setReviewItems(deleteReview(item.id))
                                }}
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Review form modal */}
              {showReviewForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 p-4 backdrop-blur-sm">
                  <Card className="max-h-[92vh] w-full max-w-2xl overflow-auto shadow-2xl">
                    <CardHeader className="sticky top-0 z-10 border-b bg-background flex-row items-center justify-between py-4">
                      <CardTitle className="text-lg font-sans">
                        {editingReviewId ? 'Edit Review Item' : `Add ${reviewTab === 'chairs' ? 'Chair' : 'Desk'}`}
                      </CardTitle>
                      <Button variant="ghost" size="icon" onClick={() => setShowReviewForm(false)}>
                        <X className="size-4" />
                      </Button>
                    </CardHeader>
                    <CardContent className="p-6 space-y-5">

                      {/* Page Title */}
                      <div className="rounded-xl border border-border/70 bg-muted/20 p-4 flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                          Page Title — {reviewTab === 'chairs' ? '/reviews/best-gaming-chairs' : '/reviews/best-gaming-desks'}
                        </label>
                        <p className="text-[11px] text-muted-foreground">The H1 headline visitors see at the top of the review page.</p>
                        <div className="flex gap-2">
                          <Input
                            value={reviewTab === 'chairs' ? chairsPageTitle : desksPageTitle}
                            onChange={(e) => reviewTab === 'chairs' ? setChairsPageTitle(e.target.value) : setDesksPageTitle(e.target.value)}
                            placeholder={reviewTab === 'chairs' ? `Best gaming chair in ${new Date().getFullYear()}: I've tested loads...` : `Best gaming desk in ${new Date().getFullYear()}: I've tested loads...`}
                            className="h-9 text-sm"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-9 rounded-full text-xs shrink-0"
                            onClick={() => {
                              savePageTitle(reviewTab, reviewTab === 'chairs' ? chairsPageTitle : desksPageTitle)
                              setSaved(true)
                              setTimeout(() => setSaved(false), 2500)
                            }}
                          >
                            <Save className="size-3.5" /> Save Title
                          </Button>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Rank</label>
                          <Input
                            type="number" min="1"
                            value={reviewForm.rank}
                            onChange={(e) => setReviewForm((f) => ({ ...f, rank: Number(e.target.value) }))}
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Badge</label>
                          <Input
                            value={reviewForm.badge}
                            onChange={(e) => setReviewForm((f) => ({ ...f, badge: e.target.value }))}
                            placeholder="BEST OVERALL"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Product Name *</label>
                          <Input
                            value={reviewForm.name}
                            onChange={(e) => setReviewForm((f) => ({ ...f, name: e.target.value }))}
                            placeholder="Secretlab Titan Evo 2022"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Highlight (short tagline)</label>
                          <Input
                            value={reviewForm.highlight}
                            onChange={(e) => setReviewForm((f) => ({ ...f, highlight: e.target.value }))}
                            placeholder="Magnetic cushion and covers"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sub-title (expanded section)</label>
                          <Input
                            value={reviewForm.subTitle}
                            onChange={(e) => setReviewForm((f) => ({ ...f, subTitle: e.target.value }))}
                            placeholder="The best overall gaming chair"
                          />
                        </div>
                      </div>

                      {/* Affiliate links */}
                      <div>
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Affiliate Links</p>
                        <div className="space-y-2">
                          <Input value={reviewForm.asin} onChange={(e) => setReviewForm((f) => ({ ...f, asin: e.target.value }))} placeholder="Amazon ASIN (e.g. B08N5WRWNW)" />
                          <Input value={reviewForm.secretlab} onChange={(e) => setReviewForm((f) => ({ ...f, secretlab: e.target.value }))} placeholder="Secretlab URL" />
                          <Input value={reviewForm.andaseat} onChange={(e) => setReviewForm((f) => ({ ...f, andaseat: e.target.value }))} placeholder="Andaseat URL" />
                        </div>
                      </div>

                      {/* Specs */}
                      <div>
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Specifications</p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {reviewTab === 'chairs' ? (
                            <>
                              <div className="flex flex-col gap-1.5">
                                <label className="text-xs text-muted-foreground">Seat Type</label>
                                <Input value={reviewForm.seatType || ''} onChange={(e) => setReviewForm((f) => ({ ...f, seatType: e.target.value }))} placeholder="Racing-style" />
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <label className="text-xs text-muted-foreground">Recline</label>
                                <Input value={reviewForm.recline || ''} onChange={(e) => setReviewForm((f) => ({ ...f, recline: e.target.value }))} placeholder="165 degrees" />
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex flex-col gap-1.5">
                                <label className="text-xs text-muted-foreground">Surface</label>
                                <Input value={reviewForm.surface || ''} onChange={(e) => setReviewForm((f) => ({ ...f, surface: e.target.value }))} placeholder="160 x 60 cm" />
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <label className="text-xs text-muted-foreground">Material</label>
                                <Input value={reviewForm.material || ''} onChange={(e) => setReviewForm((f) => ({ ...f, material: e.target.value }))} placeholder="Cold-rolled steel" />
                              </div>
                            </>
                          )}
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-muted-foreground">Weight Capacity</label>
                            <Input value={reviewForm.weightCapacity} onChange={(e) => setReviewForm((f) => ({ ...f, weightCapacity: e.target.value }))} placeholder="136 kg (300 lbs)" />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-muted-foreground">Warranty</label>
                            <Input value={reviewForm.warranty} onChange={(e) => setReviewForm((f) => ({ ...f, warranty: e.target.value }))} placeholder="3 years" />
                          </div>
                        </div>
                      </div>

                      {/* Pros */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reasons to Buy (one per line)</label>
                        <textarea
                          value={reviewProsInput}
                          onChange={(e) => {
                            setReviewProsInput(e.target.value)
                            setReviewForm((f) => ({ ...f, pros: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) }))
                          }}
                          placeholder="Magnetic memory foam head pillow&#10;Adjustable lumbar support system"
                          className="min-h-24 rounded-md border bg-background p-3 text-sm resize-y"
                        />
                      </div>

                      {/* Cons */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reasons to Avoid (one per line)</label>
                        <textarea
                          value={reviewConsInput}
                          onChange={(e) => {
                            setReviewConsInput(e.target.value)
                            setReviewForm((f) => ({ ...f, cons: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) }))
                          }}
                          placeholder="Premium price point&#10;Leather version runs warm"
                          className="min-h-20 rounded-md border bg-background p-3 text-sm resize-y"
                        />
                      </div>

                      <Button
                        className="w-full rounded-full text-xs uppercase tracking-wider h-10"
                        onClick={() => {
                          if (!reviewForm.name.trim()) return
                          const id = editingReviewId || `review-${Date.now()}`
                          const updated = upsertReview({ id, ...reviewForm })
                          setReviewItems(updated)
                          setShowReviewForm(false)
                          setSaved(true)
                          setTimeout(() => setSaved(false), 2500)
                        }}
                      >
                        <Save className="size-3.5" />
                        {editingReviewId ? 'Save Changes' : 'Add Item'}
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}

          {/* ════════════════════ SETTINGS ════════════════════ */}
          {view === 'settings' && (
            <div className="max-w-2xl space-y-6">
              <Card className="border-border/70">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base">Catalog Management</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-6">
                    Your product catalog, categories, and media library are stored locally in this browser and are immediately reflected on the public storefront.
                  </p>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button variant="outline" size="sm" className="rounded-full text-xs h-8" onClick={() => exportJson(items, 'commonlys-products.json')}>
                      <Download className="size-3.5" /> Export Products JSON
                    </Button>
                    <Button variant="outline" size="sm" className="rounded-full text-xs h-8" onClick={() => exportJson(groups, 'commonlys-categories.json')}>
                      <Download className="size-3.5" /> Export Categories JSON
                    </Button>
                    <Button variant="outline" size="sm" className="rounded-full text-xs h-8" onClick={() => exportJson(subImages, 'commonlys-media.json')}>
                      <Download className="size-3.5" /> Export Media JSON
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/70">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base">Amazon Associates</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="size-4 shrink-0 text-amber-600 mt-0.5" />
                      <div className="text-sm text-amber-800">
                        <p className="font-semibold">Amazon Associates Disclosure</p>
                        <p className="mt-1 leading-6">As an Amazon Associate, we earn from qualifying purchases. All product links are affiliate links. Prices are managed directly on Amazon — do not display static prices on the storefront.</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-200 border">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base text-destructive">Danger Zone</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Restore all products, categories, and media to the original curated factory defaults. All custom edits will be permanently lost.</p>
                  {!resetConfirm ? (
                    <Button variant="outline" size="sm" className="mt-4 rounded-full text-xs h-8 border-destructive text-destructive hover:bg-destructive hover:text-white" onClick={() => setResetConfirm(true)}>
                      Restore Factory Defaults
                    </Button>
                  ) : (
                    <div className="mt-4 flex items-center gap-3">
                      <p className="text-sm text-destructive font-medium">Are you sure? This cannot be undone.</p>
                      <Button variant="destructive" size="sm" className="rounded-full text-xs h-8" onClick={resetToDefaults}>Yes, Reset</Button>
                      <Button variant="ghost" size="sm" className="rounded-full text-xs h-8" onClick={() => setResetConfirm(false)}>Cancel</Button>
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>
          )}
        </section>
      </div>

      {/* ════════════════ PRODUCT FORM MODAL ════════════════ */}
      {showProductForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 p-4 backdrop-blur-sm">
          <Card className="max-h-[92vh] w-full max-w-3xl overflow-auto shadow-2xl">
            <CardHeader className="sticky top-0 z-10 border-b bg-background flex-row items-center justify-between py-4">
              <div>
                <CardTitle className="text-lg font-sans">{editing ? 'Edit Product' : 'New Product'}</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">{editing ? `Editing: ${editing}` : 'Fill in the product details below'}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setShowProductForm(false)} aria-label="Close">
                <X className="size-4" />
              </Button>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={submitProduct} className="space-y-8">

                {/* Basic Info */}
                <div>
                  <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Basic Information</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium">Product Name *</label>
                      <Input value={form.name} onChange={e => update('name', e.target.value)} placeholder="e.g. 4K Dual Dash Cam" required />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium">Brand *</label>
                      <Input value={form.brand} onChange={e => update('brand', e.target.value)} placeholder="e.g. Vantrue" required />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium">Category *</label>
                      <select
                        value={form.category}
                        onChange={e => {
                          update('category', e.target.value)
                          update('subcategory', '')
                        }}
                        className="h-9 rounded-md border bg-background px-3 text-sm"
                        required
                      >
                        <option value="">— Select a category —</option>
                        {storefrontNavGroups.map(group => <option key={group.slug} value={group.slug}>{group.label}</option>)}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium">Subcategory</label>
                      {(() => {
                        const matched = storefrontNavGroups.find(group => group.slug === form.category)
                        const options = matched?.items || []
                        return options.length > 0 ? (
                          <select
                            value={form.subcategory}
                            onChange={e => update('subcategory', e.target.value)}
                            className="h-9 rounded-md border bg-background px-3 text-sm"
                          >
                            <option value="">— None —</option>
                            {matched?.subNiches?.length ? (
                              matched.subNiches.map(sn => (
                                <optgroup key={sn.label} label={sn.label}>
                                  {sn.items.map(item => (
                                    <option key={slugify(item)} value={slugify(item)}>{item}</option>
                                  ))}
                                </optgroup>
                              ))
                            ) : (
                              options.map(item => (
                                <option key={slugify(item)} value={slugify(item)}>{item}</option>
                              ))
                            )}
                            {form.subcategory && !options.some(item => slugify(item) === form.subcategory) && (
                              <option value={form.subcategory}>{form.subcategory}</option>
                            )}
                          </select>
                        ) : (
                          <p className="text-xs text-muted-foreground italic">No subcategories found for this category.</p>
                        )
                      })()}
                    </div>
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label className="text-xs font-medium">Buying Guide Headline (H1)</label>
                      <Input
                        value={form.guideHeadline}
                        onChange={e => update('guideHeadline', e.target.value)}
                        placeholder={`Best gaming monitors in ${new Date().getFullYear()}: the pixel-perfect panels I'd buy myself`}
                      />
                      <p className="text-[11px] text-muted-foreground">
                        Shown as the main H1 headline on this subcategory&apos;s page. Any <code className="bg-muted px-1 rounded">in 2026</code> or <code className="bg-muted px-1 rounded">{'{year}'}</code> updates automatically each year.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Amazon Details */}
                <div>
                  <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Amazon Details</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium">Affiliate URL / ASIN</label>
                      <Input value={form.affiliateUrl} onChange={e => update('affiliateUrl', e.target.value)} placeholder="ASIN (e.g. B08N5WRWNW) or full Amazon URL" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium">Views Count</label>
                      <Input value={form.views} onChange={e => update('views', e.target.value)} placeholder="0" type="number" min="0" />
                    </div>
                  </div>
                </div>

                {/* Image */}
                <div>
                  <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Product Image</h3>
                  <ImagePicker value={form.image} onChange={v => update('image', v)} label="Main Product Image" />
                  <GalleryImagePicker images={form.images} onChange={images => update('images', images)} />
                  <p className="mt-2 text-[11px] text-muted-foreground">The main product image appears first in the review page gallery.</p>
                </div>

                {/* Description */}
                <div>
                  <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Editorial Description</h3>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium">Description ("About this item")</label>
                    <p className="text-[11px] text-muted-foreground">Write a paragraph or paste Amazon bullets. Format: <code className="bg-muted px-1 rounded">• Feature: Detailed write-up</code></p>
                    <textarea value={form.description} onChange={e => update('description', e.target.value)} placeholder="• Ergonomic Office Chair: We've got your back...&#10;• Better Posture: This posture chair has a smart design..." className="min-h-32 rounded-md border bg-background p-3 text-sm resize-y" />
                  </div>
                </div>

                {/* Reasons to Buy / Avoid */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Reasons to Buy</h3>
                    <p className="text-[11px] text-muted-foreground">One per line — shown as ✓ pros</p>
                    <textarea
                      value={form.pros}
                      onChange={e => update('pros', e.target.value)}
                      placeholder="Magnetic memory foam head pillow&#10;Adjustable lumbar support&#10;4D armrests"
                      className="min-h-28 rounded-md border bg-background p-3 text-sm resize-y"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Reasons to Avoid</h3>
                    <p className="text-[11px] text-muted-foreground">One per line — shown as ✗ cons</p>
                    <textarea
                      value={form.cons}
                      onChange={e => update('cons', e.target.value)}
                      placeholder="Premium price point&#10;Leather version runs warm"
                      className="min-h-28 rounded-md border bg-background p-3 text-sm resize-y"
                    />
                  </div>
                </div>

                {/* Product Description Sections */}
                <div className="space-y-5">
                  <div>
                    <h3 className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Product Description Sections</h3>
                    <p className="text-[11px] text-muted-foreground">These 3 sections appear as numbered cards on the product page (no dropdowns).</p>
                  </div>

                  {/* Section 1 */}
                  <div className="rounded-xl border border-border/70 bg-muted/20 p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">1</span>
                      <label className="text-xs font-semibold text-foreground">Item Details</label>
                    </div>
                    <p className="text-[11px] text-muted-foreground pl-7">One per line (or comma-separated). Format: <code className="bg-muted px-1 rounded">Label: Value</code></p>
                    <textarea
                      value={form.itemDetails}
                      onChange={e => update('itemDetails', e.target.value)}
                      placeholder="Brand: DRAGONN&#10;Material: Mesh Metal&#10;Color: Black&#10;Product Dimensions: 26.2 In x 18.7 In&#10;Size: Standard"
                      className="w-full min-h-20 rounded-md border bg-background p-3 text-sm resize-none font-mono text-xs"
                    />
                  </div>

                  {/* Features & Specs (hidden from storefront, internal reference) */}
                  <div className="rounded-xl border border-dashed border-border/60 bg-transparent p-4 space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Features &amp; Specs <span className="font-normal">(internal reference only — not shown on storefront)</span></label>
                    <textarea
                      value={form.specs}
                      onChange={e => update('specs', e.target.value)}
                      placeholder="Packaging: Glass bottle, Application: Morning and evening, Wavelength: 633nm + 830nm"
                      className="w-full min-h-16 rounded-md border bg-background p-3 text-sm resize-none"
                    />
                  </div>
                </div>

                <Button type="submit" disabled={productSaving} className="w-full rounded-full uppercase tracking-wider text-xs h-11">
                  {productSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                  {productSaving ? (editing ? 'Saving Changes…' : 'Adding Product…') : (editing ? 'Save Changes' : 'Add Product')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  )
}
