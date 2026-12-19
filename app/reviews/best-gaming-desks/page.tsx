'use client'

import { useEffect, useState } from 'react'
import { SiteChrome } from '@/components/site-header'
import { getReviewsByCategory, getPageTitle, type ReviewItem } from '@/lib/reviews-store'

const FALLBACK_DESKS: ReviewItem[] = [
  {
    id: 'desk-1', category: 'desks', rank: 1, badge: 'BEST OVERALL',
    name: 'Secretlab Magnus Pro', highlight: 'Full steel build with magnetic cable management',
    subTitle: 'The best overall gaming desk',
    amazon: 'https://www.amazon.com/s?k=Secretlab+Magnus+Pro',
    secretlab: 'https://secretlab.co/collections/magnus-pro', andaseat: 'https://www.andaseat.com',
    surface: '160 x 60 cm', material: 'Cold-rolled steel', weightCapacity: '80 kg (176 lbs)', warranty: '3 years',
    pros: ['Magnetic cable management system', 'Extremely sturdy steel construction', 'Sleek minimalist design', 'Compatible with Secretlab accessories'],
    cons: ['Very expensive', 'No height adjustment on base model'],
  },
  {
    id: 'desk-2', category: 'desks', rank: 2, badge: 'BEST BUDGET',
    name: 'AndaSeat Mask 2 Desk', highlight: 'Solid surface, easy assembly, great value',
    subTitle: 'The best budget gaming desk',
    amazon: 'https://www.amazon.com/s?k=AndaSeat+gaming+desk',
    secretlab: 'https://secretlab.co', andaseat: 'https://www.andaseat.com/collections/gaming-desks',
    surface: '140 x 60 cm', material: 'MDF + steel frame', weightCapacity: '60 kg (132 lbs)', warranty: '1 year',
    pros: ['Affordable price', 'Easy to assemble', 'Large surface area', 'Sturdy for the price'],
    cons: ['MDF top less durable long-term', 'Basic cable management'],
  },
  {
    id: 'desk-3', category: 'desks', rank: 3, badge: 'BEST HIGH-END',
    name: 'Secretlab Magnus Pro XL', highlight: 'Extra wide surface with monitor arm mount',
    subTitle: 'The best high-end gaming desk',
    amazon: 'https://www.amazon.com/s?k=Secretlab+Magnus+Pro+XL',
    secretlab: 'https://secretlab.co/collections/magnus-pro', andaseat: 'https://www.andaseat.com',
    surface: '177 x 72 cm', material: 'Cold-rolled steel', weightCapacity: '100 kg (220 lbs)', warranty: '5 years',
    pros: ['Massive work surface', 'Built-in monitor arm mount', 'Premium magnetic accessories', 'Exceptional build quality'],
    cons: ['Very large footprint', 'Extremely expensive'],
  },
  {
    id: 'desk-4', category: 'desks', rank: 4, badge: 'BEST STANDING DESK',
    name: 'FlexiSpot E7 Pro', highlight: 'Dual motor, 355 lb capacity, anti-collision',
    subTitle: 'The best standing gaming desk',
    amazon: 'https://www.amazon.com/s?k=FlexiSpot+E7+Pro',
    secretlab: 'https://secretlab.co', andaseat: 'https://www.andaseat.com',
    surface: '140–180 cm (customizable)', material: 'Steel frame + bamboo/MDF top', weightCapacity: '160 kg (355 lbs)', warranty: '15 years on frame',
    pros: ['Dual motor for smooth height adjustment', 'Anti-collision technology', 'Massive weight capacity', 'Long warranty'],
    cons: ['Top sold separately', 'Takes time to assemble'],
  },
  {
    id: 'desk-5', category: 'desks', rank: 5, badge: 'BEST COMPACT',
    name: 'AndaSeat Compact Gaming Desk', highlight: 'Perfect for small rooms and apartments',
    subTitle: 'The best compact gaming desk',
    amazon: 'https://www.amazon.com/s?k=AndaSeat+compact+desk',
    secretlab: 'https://secretlab.co', andaseat: 'https://www.andaseat.com/collections/gaming-desks',
    surface: '100 x 60 cm', material: 'MDF + steel frame', weightCapacity: '50 kg (110 lbs)', warranty: '1 year',
    pros: ['Small footprint fits any room', 'Affordable', 'Quick assembly', 'Decent build quality'],
    cons: ['Limited surface space', 'Not ideal for multi-monitor setups'],
  },
]

function ReviewCard({ item, id }: { item: ReviewItem; id: string }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div id={id} className="border-b border-gray-200">
      <div className="flex flex-col md:flex-row items-center gap-6 py-8 px-4">
        <div className="shrink-0 w-36 h-36 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
          <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 10v8a1 1 0 001 1h16a1 1 0 001-1v-8M3 10l2-6h14l2 6" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold tracking-widest text-accent uppercase mb-1">{item.badge}</p>
          <h3 className="text-lg font-bold text-gray-900">{item.rank}. {item.name}</h3>
          <p className="mt-1 text-sm text-gray-600">{item.highlight}</p>
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-2 text-xs font-bold text-gray-700 hover:text-accent transition-colors flex items-center gap-1"
          >
            Read more
            <span className={`transition-transform inline-block ${expanded ? 'rotate-180' : ''}`}>▼</span>
          </button>
        </div>
        <div className="flex flex-col gap-2 w-full md:w-52 shrink-0">
          {item.amazon && (
            <a href={item.amazon} target="_blank" rel="noopener noreferrer"
              className="block w-full text-center bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold uppercase tracking-widest py-3 px-4 transition-colors">
              View at Amazon
            </a>
          )}
          {item.secretlab && (
            <a href={item.secretlab} target="_blank" rel="noopener noreferrer"
              className="block w-full text-center border border-primary text-primary hover:bg-primary hover:text-primary-foreground text-xs font-bold uppercase tracking-widest py-3 px-4 transition-colors">
              View at Secretlab
            </a>
          )}
          {item.andaseat && (
            <a href={item.andaseat} target="_blank" rel="noopener noreferrer"
              className="block w-full text-center border border-primary text-primary hover:bg-primary hover:text-primary-foreground text-xs font-bold uppercase tracking-widest py-3 px-4 transition-colors">
              View at Andaseat
            </a>
          )}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50 px-4 py-6">
          {item.subTitle && <p className="text-center text-sm font-semibold text-gray-500 mb-6">{item.subTitle}</p>}
          <div className="divide-y divide-gray-200">
            <div className="flex flex-col md:flex-row gap-4 py-5">
              <p className="text-xs font-black uppercase tracking-widest text-gray-900 w-40 shrink-0">Specifications</p>
              <div className="flex flex-wrap gap-x-8 gap-y-1 text-sm text-gray-700">
                {item.surface && <span><strong>Surface:</strong> {item.surface}</span>}
                {item.material && <span><strong>Material:</strong> {item.material}</span>}
                {item.weightCapacity && <span><strong>Weight capacity:</strong> {item.weightCapacity}</span>}
                {item.warranty && <span><strong>Warranty:</strong> {item.warranty}</span>}
              </div>
            </div>
            <div className="flex flex-col md:flex-row gap-4 py-5">
              <p className="text-xs font-black uppercase tracking-widest text-gray-900 w-40 shrink-0">Today&apos;s Best Deals</p>
              <div className="flex flex-col gap-1">
                {item.amazon && <a href={item.amazon} target="_blank" rel="noopener noreferrer" className="text-sm text-accent underline hover:opacity-80">Check Amazon</a>}
                {item.secretlab && <a href={item.secretlab} target="_blank" rel="noopener noreferrer" className="text-sm text-accent underline hover:opacity-80">View at Secretlab</a>}
                {item.andaseat && <a href={item.andaseat} target="_blank" rel="noopener noreferrer" className="text-sm text-accent underline hover:opacity-80">View at Andaseat</a>}
              </div>
            </div>
            {item.pros.length > 0 && (
              <div className="flex flex-col md:flex-row gap-4 py-5">
                <p className="text-xs font-black uppercase tracking-widest text-gray-900 w-40 shrink-0">Reasons to Buy</p>
                <ul className="flex flex-col gap-1">
                  {item.pros.map((pro) => (
                    <li key={pro} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="text-green-600 font-bold shrink-0">+</span> {pro}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {item.cons.length > 0 && (
              <div className="flex flex-col md:flex-row gap-4 py-5">
                <p className="text-xs font-black uppercase tracking-widest text-gray-900 w-40 shrink-0">Reasons to Avoid</p>
                <ul className="flex flex-col gap-1">
                  {item.cons.map((con) => (
                    <li key={con} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="text-red-500 font-bold shrink-0">-</span> {con}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function BestGamingDesksPage() {
  const [desks, setDesks] = useState<ReviewItem[]>([])
  const [pageTitle, setPageTitle] = useState('')

  useEffect(() => {
    const stored = getReviewsByCategory('desks')
    setDesks(stored.length > 0 ? stored : FALLBACK_DESKS)
    setPageTitle(getPageTitle('desks'))
  }, [])

  const jumpLinks = desks.map((d, i) => ({
    label: `${i + 1}. ${d.badge.charAt(0) + d.badge.slice(1).toLowerCase()}`,
    id: `desk-${d.id}`,
  }))

  return (
    <SiteChrome>
      <main className="mx-auto max-w-6xl px-4 pt-28 pb-20">
        <div className="mb-6">
          <span className="inline-block bg-accent text-accent-foreground text-xs font-bold uppercase tracking-widest px-3 py-1 mb-4">
            Buying Guides
          </span>
          <h1 className="text-4xl font-black text-gray-900 leading-tight mb-3">
            {pageTitle}
          </h1>
          <p className="text-sm text-gray-500 mb-2">
            By <strong>Commonlys Editorial</strong> · last updated 1 January {new Date().getFullYear()}
          </p>
          <p className="text-base text-gray-700">
            These gaming desks have earned our recommendation over hundreds of hours of testing.
          </p>
          <p className="mt-2 text-xs text-gray-400">
            When you purchase through links on our site, we may earn an affiliate commission.
          </p>
        </div>

        {jumpLinks.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto border-y border-gray-200 py-3 mb-6 text-xs font-semibold text-gray-600 whitespace-nowrap">
            <span className="font-bold text-gray-900 mr-1 shrink-0">JUMP TO:</span>
            {jumpLinks.map((link, i) => (
              <a key={link.id} href={`#${link.id}`}
                className={`px-2 py-1 hover:text-accent transition-colors shrink-0 ${i === 0 ? 'text-accent border-b-2 border-accent' : ''}`}>
                {link.label}
              </a>
            ))}
          </div>
        )}

        <div className="bg-gray-900 text-white px-6 py-4">
          <h2 className="text-xl font-bold">The best gaming desks reviewed by Commonlys</h2>
        </div>

        <div className="border border-gray-200 border-t-0">
          {desks.map((desk) => (
            <ReviewCard key={desk.id} item={desk} id={`desk-${desk.id}`} />
          ))}
        </div>

        <div id="how-we-test" className="mt-14">
          <h2 className="text-2xl font-black text-gray-900 mb-3">How we test gaming desks</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            We compare desks across Amazon, Secretlab, and Andaseat — evaluating surface area, build quality,
            cable management, stability, and value. Each desk is tested over multiple weeks of daily use.
          </p>
        </div>

        <div id="buying-guide" className="mt-10">
          <h2 className="text-2xl font-black text-gray-900 mb-3">Gaming desk buying guide</h2>
          <ul className="list-disc pl-5 text-sm text-gray-600 leading-relaxed space-y-2">
            <li><strong>Surface size</strong> — At least 55&quot; wide for a dual-monitor setup.</li>
            <li><strong>Material</strong> — Steel frames outlast wood; MDF tops are budget-friendly.</li>
            <li><strong>Cable management</strong> — Built-in grommets and trays keep your setup clean.</li>
            <li><strong>Height adjustability</strong> — Standing desks reduce fatigue during long sessions.</li>
            <li><strong>Weight capacity</strong> — Ensure it can hold your monitors, PC, and peripherals.</li>
          </ul>
        </div>
      </main>
    </SiteChrome>
  )
}
