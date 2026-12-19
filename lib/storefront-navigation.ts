export type StorefrontSubNiche = {
  label: string
  slug: string
  items: string[]
}

export type StorefrontNavGroup = {
  label: string
  slug: string
  eyebrow?: string
  tagline: string
  description: string
  subNiches: StorefrontSubNiche[]
  items: string[]
  catalogSlugs: string[]
  image: string
  summaryPills: string[]
}

export const storefrontNavGroups: StorefrontNavGroup[] = [
  {
    label: 'Chairs & Desks',
    slug: 'chairs-desks',
    eyebrow: 'Seating & Workspaces',
    tagline: 'Ergonomic seating and standing desk systems',
    description: 'Gaming chairs, ergonomic office chairs, standing desks, and desk accessories.',
    summaryPills: ['Gaming Chairs', 'Ergonomic Chairs', 'Standing Desks'],
    image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=85',
    catalogSlugs: [
      'chairs-desks',
      'ergonomic-edit',
      'the-ergonomic-edit',
      'executive-seating',
      'ergonomic-task-chairs-herman-miller-steelcase',
      'mesh-task-seating',
      'active-posture-stools',
      'aesthetic-desk-systems',
      'solid-wood-desk-tops',
      'motorized-standing-frames',
      'gaming-chairs',
      'ergonomic-office-chairs',
      'standing-desks',
      'desk-accessories',
      'seating',
      'desks',
    ],
    subNiches: [],
    items: [
      'Ergonomic Office Chairs',
      'Gaming Chairs',
      'Standing Desks',
      'Desk Accessories',
    ],
  },
  {
    label: 'Security Cameras',
    slug: 'security-cameras',
    eyebrow: 'Home Security',
    tagline: 'Smart cameras, doorbells and locks',
    description: 'Outdoor cameras, indoor cameras, video doorbells, smart locks, and baby monitors.',
    summaryPills: ['Outdoor Cameras', 'Video Doorbells', 'Smart Locks'],
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1200&q=85',
    catalogSlugs: [
      'security-cameras',
      'smart-home-security',
      'smart-doorbells',
      'outdoor-cameras',
      'indoor-cameras',
      'video-doorbells',
      'smart-locks',
      'solar-battery-cameras',
      'baby-pet-cameras',
    ],
    subNiches: [],
    items: [
      'Outdoor Cameras',
      'Indoor Cameras',
      'Video Doorbells',
      'Smart Locks',
      'Solar & Battery Cameras',
      'Baby & Pet Cameras',
    ],
  },
  {
    label: 'Smart Home',
    slug: 'smart-home',
    eyebrow: 'Connected Living',
    tagline: 'Smart speakers, plugs, lighting and more',
    description: 'Smart speakers, displays, plugs, switches, lighting, thermostats, robot vacuums, and hubs.',
    summaryPills: ['Smart Speakers', 'Smart Lighting', 'Robot Vacuums'],
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1200&q=85',
    catalogSlugs: [
      'smart-home',
      'personal-edit',
      'everyday-edit',
      'the-personal-edit',
      'smart-thermostats',
      'smart-speakers-displays',
      'smart-plugs-switches',
      'smart-lighting',
      'thermostats-sensors',
      'robot-vacuums',
      'smart-home-hubs',
    ],
    subNiches: [],
    items: [
      'Smart Speakers & Displays',
      'Smart Plugs & Switches',
      'Smart Lighting',
      'Thermostats & Sensors',
      'Robot Vacuums',
      'Smart Home Hubs',
    ],
  },
  {
    label: 'Desk Tech',
    slug: 'desk-tech',
    eyebrow: 'Compute & Sound',
    tagline: 'Monitors, audio, keyboards and docks',
    description: 'Monitors, monitor arms, webcams, microphones, keyboards, mice, docks, USB hubs, and headphones.',
    summaryPills: ['Monitors', 'Headphones', 'Docks & Hubs'],
    image: 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=1200&q=85',
    catalogSlugs: [
      'desk-tech',
      'studio-edit',
      'the-studio-edit',
      'acoustic-audio',
      'productivity-displays',
      'ultra-wide-screens',
      'vertical-coding-displays',
      'heavy-duty-arm-mounts',
      'thunderbolt-hubs-compute',
      'external-ssd-hubs',
      'monitors',
      'monitor-arms-stands',
      'webcams-microphones',
      'keyboards-mice',
      'docks-usb-hubs',
      'headphones',
    ],
    subNiches: [],
    items: [
      'Monitors',
      'Monitor Arms & Stands',
      'Webcams & Microphones',
      'Keyboards & Mice',
      'Docks & USB Hubs',
      'Headphones',
    ],
  },
  {
    label: 'Car Tech',
    slug: 'car-tech',
    eyebrow: 'Vehicle & Mobility',
    tagline: 'Dash cams, jump starters and car accessories',
    description: 'Dash cams, jump starters, tire inflators, phone mounts, OBD scanners, and car organizers.',
    summaryPills: ['Dash Cams', 'Jump Starters', 'Phone Mounts'],
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1200&q=85',
    catalogSlugs: [
      'car-tech',
      'vehicle-power-precision',
      '4k-ai-smart-dash-cams',
      'smart-portable-ev-charging-systems',
      'dash-cams',
      'jump-starters-tire-inflators',
      'phone-mounts-chargers',
      'obd-scanners',
      'car-vacuums-cleaning',
      'car-organizers',
    ],
    subNiches: [],
    items: [
      'Dash Cams',
      'Jump Starters & Tire Inflators',
      'Phone Mounts & Chargers',
      'OBD Scanners & Diagnostics',
      'Car Vacuums & Cleaning',
      'Car Organizers & Accessories',
    ],
  },
  {
    label: 'Kitchen',
    slug: 'kitchen',
    eyebrow: 'Kitchen & Culinary',
    tagline: 'Air fryers, coffee makers and kitchen gadgets',
    description: 'Air fryers, coffee and espresso machines, food prep gadgets, scales, thermometers, and storage.',
    summaryPills: ['Air Fryers', 'Coffee & Espresso', 'Food Prep'],
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1200&q=85',
    catalogSlugs: [
      'kitchen',
      'kitchen-culinary',
      'air-fryers',
      'coffee-espresso',
      'food-prep',
      'scales-thermometers',
      'storage-organization',
    ],
    subNiches: [],
    items: [
      'Air Fryers',
      'Coffee & Espresso',
      'Food Prep Gadgets',
      'Kitchen Scales & Thermometers',
      'Storage & Organization',
    ],
  },
]

export const storefrontNavSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export function getStorefrontRouteSlug(slug: string): string {
  return slug
}

export function getNavGroupBySlug(slug: string): StorefrontNavGroup | undefined {
  const normalized = slug.toLowerCase().trim()
  return storefrontNavGroups.find((g) => {
    if (g.slug === normalized) return true
    if (g.label.toLowerCase() === normalized) return true
    if (g.catalogSlugs.includes(normalized)) return true
    if (g.subNiches?.some((sn) => sn.slug === normalized || sn.label.toLowerCase() === normalized))
      return true
    return false
  })
}

export function resolveCatalogSlugs(slug: string): string[] {
  const group = getNavGroupBySlug(slug)
  return group ? group.catalogSlugs : [slug.toLowerCase().trim()]
}
