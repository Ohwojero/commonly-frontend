// ── Site navigation configuration ─────────────────────────────────────────
// Clean category names only. No "Edit" naming. No product names as links.
// Each dropdown has at most 6 links + "View all".
// Reviews & Choice is preserved as a separate nav item.

export type NavSubItem = {
  label: string
  href: string
}

export type NavItem = {
  label: string
  href: string
  dropdown?: NavSubItem[]
}

export const siteNav: NavItem[] = [
  {
    label: 'Chairs & Desks',
    href: '/chairs-desks',
    dropdown: [
      { label: 'Ergonomic Office Chairs', href: '/chairs-desks/ergonomic-office-chairs' },
      { label: 'Gaming Chairs', href: '/chairs-desks/gaming-chairs' },
      { label: 'Standing Desks', href: '/chairs-desks/standing-desks' },
      { label: 'Desk Accessories', href: '/chairs-desks/desk-accessories' },
      { label: 'Secretlab', href: '/brands/secretlab' },
      { label: 'AndaSeat', href: '/brands/andaseat' },
      { label: 'View all', href: '/chairs-desks' },
    ],
  },
  {
    label: 'Security Cameras',
    href: '/security-cameras',
    dropdown: [
      { label: 'Outdoor Cameras', href: '/security-cameras/outdoor-cameras' },
      { label: 'Indoor Cameras', href: '/security-cameras/indoor-cameras' },
      { label: 'Video Doorbells', href: '/security-cameras/video-doorbells' },
      { label: 'Smart Locks', href: '/security-cameras/smart-locks' },
      { label: 'Solar & Battery Cameras', href: '/security-cameras/solar-battery-cameras' },
      { label: 'Baby & Pet Cameras', href: '/security-cameras/baby-pet-cameras' },
      { label: 'View all', href: '/security-cameras' },
    ],
  },
  {
    label: 'Smart Home',
    href: '/smart-home',
    dropdown: [
      { label: 'Smart Speakers & Displays', href: '/smart-home/smart-speakers-displays' },
      { label: 'Smart Plugs & Switches', href: '/smart-home/smart-plugs-switches' },
      { label: 'Smart Lighting', href: '/smart-home/smart-lighting' },
      { label: 'Thermostats & Sensors', href: '/smart-home/thermostats-sensors' },
      { label: 'Robot Vacuums', href: '/smart-home/robot-vacuums' },
      { label: 'Smart Home Hubs', href: '/smart-home/smart-home-hubs' },
      { label: 'View all', href: '/smart-home' },
    ],
  },
  {
    label: 'Desk Tech',
    href: '/desk-tech',
    dropdown: [
      { label: 'Monitors', href: '/desk-tech/monitors' },
      { label: 'Monitor Arms & Stands', href: '/desk-tech/monitor-arms-stands' },
      { label: 'Webcams & Microphones', href: '/desk-tech/webcams-microphones' },
      { label: 'Keyboards & Mice', href: '/desk-tech/keyboards-mice' },
      { label: 'Docks & USB Hubs', href: '/desk-tech/docks-usb-hubs' },
      { label: 'Headphones', href: '/desk-tech/headphones' },
      { label: 'View all', href: '/desk-tech' },
    ],
  },
  {
    label: 'Car Tech',
    href: '/car-tech',
    dropdown: [
      { label: 'Dash Cams', href: '/car-tech/dash-cams' },
      { label: 'Jump Starters & Tire Inflators', href: '/car-tech/jump-starters-tire-inflators' },
      { label: 'Phone Mounts & Chargers', href: '/car-tech/phone-mounts-chargers' },
      { label: 'OBD Scanners & Diagnostics', href: '/car-tech/obd-scanners' },
      { label: 'Car Vacuums & Cleaning', href: '/car-tech/car-vacuums-cleaning' },
      { label: 'Car Organizers & Accessories', href: '/car-tech/car-organizers' },
      { label: 'View all', href: '/car-tech' },
    ],
  },
  {
    label: 'Kitchen',
    href: '/kitchen',
    dropdown: [
      { label: 'Air Fryers', href: '/kitchen/air-fryers' },
      { label: 'Coffee & Espresso', href: '/kitchen/coffee-espresso' },
      { label: 'Food Prep Gadgets', href: '/kitchen/food-prep' },
      { label: 'Kitchen Scales & Thermometers', href: '/kitchen/scales-thermometers' },
      { label: 'Storage & Organization', href: '/kitchen/storage-organization' },
      { label: 'View all', href: '/kitchen' },
    ],
  },
  {
    label: 'Reviews & Choice',
    href: '/reviews',
    dropdown: [
      { label: 'Best Gaming Chairs', href: '/reviews/best-gaming-chairs' },
      { label: 'Best Gaming Desks', href: '/reviews/best-gaming-desks' },
      { label: 'Best Ergonomic Office Chairs', href: '/reviews/best-ergonomic-office-chairs' },
      { label: 'Best Standing Desks', href: '/reviews/best-standing-desks' },
      { label: 'Secretlab vs AndaSeat', href: '/reviews/secretlab-vs-andaseat' },
    ],
  },
]

// ── Footer nav ─────────────────────────────────────────────────────────────
export const footerNav = {
  categories: [
    { label: 'Chairs & Desks', href: '/chairs-desks' },
    { label: 'Security Cameras', href: '/security-cameras' },
    { label: 'Smart Home', href: '/smart-home' },
    { label: 'Desk Tech', href: '/desk-tech' },
    { label: 'Car Tech', href: '/car-tech' },
    { label: 'Kitchen', href: '/kitchen' },
  ],
  guides: [
    { label: 'Best Gaming Chairs', href: '/reviews/best-gaming-chairs' },
    { label: 'Best Gaming Desks', href: '/reviews/best-gaming-desks' },
    { label: 'Secretlab vs AndaSeat', href: '/reviews/secretlab-vs-andaseat' },
    { label: 'Deals', href: '/deals' },
  ],
  brands: [
    { label: 'Secretlab', href: '/brands/secretlab' },
    { label: 'AndaSeat', href: '/brands/andaseat' },
  ],
  company: [
    { label: 'About', href: '/about' },
    { label: 'How it works', href: '/how-it-works' },
    { label: 'Contact', href: '/contact' },
    { label: 'Affiliate Disclosure', href: '/affiliate-disclosure' },
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms', href: '/terms' },
  ],
}

// ── Category slug map ──────────────────────────────────────────────────────
// Maps old "Edit" slugs to new clean slugs for re-categorization
export const CATEGORY_SLUG_MAP: Record<string, string> = {
  // Old → New
  'personal-edit': 'smart-home',
  'everyday-edit': 'smart-home',
  'studio-edit': 'desk-tech',
  'ergonomic-edit': 'chairs-desks',
  'smart-home-security': 'security-cameras',
  'smart-thermostats': 'smart-home/thermostats-sensors',
  'smart-doorbells': 'security-cameras/video-doorbells',
  'security-cameras': 'security-cameras/outdoor-cameras',
  'vehicle-power-precision': 'car-tech',
  '4k-ai-smart-dash-cams': 'car-tech/dash-cams',
  'smart-portable-ev-charging-systems': 'car-tech',
  'kitchen-culinary': 'kitchen',
  'acoustic-audio': 'desk-tech/headphones',
  'productivity-displays': 'desk-tech/monitors',
  'ultra-wide-screens': 'desk-tech/monitors',
  'vertical-coding-displays': 'desk-tech/monitors',
  'heavy-duty-arm-mounts': 'desk-tech/monitor-arms-stands',
  'thunderbolt-hubs-compute': 'desk-tech/docks-usb-hubs',
  'external-ssd-hubs': 'desk-tech/docks-usb-hubs',
  'executive-seating': 'chairs-desks/ergonomic-office-chairs',
  'ergonomic-task-chairs-herman-miller-steelcase': 'chairs-desks/ergonomic-office-chairs',
  'mesh-task-seating': 'chairs-desks/ergonomic-office-chairs',
  'aesthetic-desk-systems': 'chairs-desks/standing-desks',
  'motorized-standing-frames': 'chairs-desks/standing-desks',
}

// ── New category slugs (top-level) ─────────────────────────────────────────
export const TOP_LEVEL_CATEGORIES = [
  'chairs-desks',
  'security-cameras',
  'smart-home',
  'desk-tech',
  'car-tech',
  'kitchen',
] as const

export type TopLevelCategory = (typeof TOP_LEVEL_CATEGORIES)[number]
