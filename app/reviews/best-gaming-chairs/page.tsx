'use client'

import { useEffect, useState } from 'react'
import { SiteChrome } from '@/components/site-header'
import { getReviewsByCategory, getPageTitle, type ReviewItem } from '@/lib/reviews-store'

const FALLBACK_CHAIRS: ReviewItem[] = [
  {
    id: 'chair-1', category: 'chairs', rank: 1, badge: 'BEST OVERALL',
    name: 'Secretlab Titan Evo 2022', highlight: 'Magnetic cushion and covers',
    subTitle: 'The best overall gaming chair',
    amazon: 'https://www.amazon.com/s?k=Secretlab+Titan+Evo',
    secretlab: 'https://secretlab.co/collections/titan-series', andaseat: 'https://www.andaseat.com',
    seatType: 'Racing-style', recline: '165 degrees', weightCapacity: '136 kg (300 lbs)', warranty: '3 years',
    pros: ['Magnetic memory foam head pillow', 'Adjustable lumbar support system', 'Premium SoftWeave fabric option', 'Highly adjustable 4D armrests'],
    cons: ['Premium price point', 'Leather version runs warm'],
  },
  {
    id: 'chair-2', category: 'chairs', rank: 2, badge: 'BEST BUDGET',
    name: 'AndaSeat Kaiser 3', highlight: 'Great lumbar support at low price',
    subTitle: 'The best budget gaming chair',
    amazon: 'https://www.amazon.com/s?k=AndaSeat+Kaiser+3',
    secretlab: 'https://secretlab.co', andaseat: 'https://www.andaseat.com/collections/kaiser-3',
    seatType: 'Task chair', recline: '125 degrees', weightCapacity: '136 kg (300 lbs)', warranty: '1 year',
    pros: ['Easy to build', 'Firm but comfortable', 'Synchronous tilt great for long sessions', 'Highly adjustable armrests'],
    cons: ['No extra lumbar support pillow', 'Short warranty'],
  },
  {
    id: 'chair-3', category: 'chairs', rank: 3, badge: 'BEST HIGH-END',
    name: 'Secretlab Titan Evo XL', highlight: 'Premium SoftWeave fabric & cold-cure foam',
    subTitle: 'The best high-end gaming chair',
    amazon: 'https://www.amazon.com/s?k=Secretlab+Titan+Evo+XL',
    secretlab: 'https://secretlab.co/collections/titan-series', andaseat: 'https://www.andaseat.com',
    seatType: 'Racing-style XL', recline: '165 degrees', weightCapacity: '180 kg (396 lbs)', warranty: '5 years',
    pros: ['Cold-cure foam for lasting comfort', 'Extra wide seat for larger builds', 'Full-length backrest', 'Premium build quality'],
    cons: ['Very expensive', 'Large footprint'],
  },
  {
    id: 'chair-4', category: 'chairs', rank: 4, badge: 'BEST FOR LARGER PEOPLE',
    name: 'AndaSeat Jungle 2', highlight: 'Supports up to 440 lbs',
    subTitle: 'The best gaming chair for larger people',
    amazon: 'https://www.amazon.com/s?k=AndaSeat+Jungle+2',
    secretlab: 'https://secretlab.co', andaseat: 'https://www.andaseat.com/collections/jungle-series',
    seatType: 'XL Task chair', recline: '145 degrees', weightCapacity: '200 kg (440 lbs)', warranty: '2 years',
    pros: ['Massive weight capacity', 'Wide seat pan', 'Dense foam padding', 'Sturdy steel frame'],
    cons: ['Bulky design', 'Limited color options'],
  },
  {
    id: 'chair-5', category: 'chairs', rank: 5, badge: 'BEST OFFICE',
    name: 'Secretlab Skins Chair', highlight: 'Clean look for office environments',
    subTitle: 'The best gaming chair for the office',
    amazon: 'https://www.amazon.com/s?k=Secretlab+chair',
    secretlab: 'https://secretlab.co', andaseat: 'https://www.andaseat.com',
    seatType: 'Task chair', recline: '130 degrees', weightCapacity: '136 kg (300 lbs)', warranty: '3 years',
    pros: ['Subtle professional aesthetic', 'Comfortable for all-day use', 'Easy to clean surface', 'Compact footprint'],
    cons: ['Less adjustability than full gaming chairs', 'Fewer color choices'],
  },
]

function ReviewCard({ item, id }: { item: ReviewItem; id: string }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div id={id} className="border-b border-gray-200">
      <div className="flex flex-col md:flex-row items-center gap-6 py-8 px-4">
        <div className="shrink-0 w-36 h-36 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
          <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a10 10 0 1 1 0 20A10 10 0 0 1 12 2z" />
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
                {item.seatType && <span><strong>Seat type:</strong> {item.seatType}</span>}
                {item.recline && <span><strong>Recline:</strong> {item.recline}</span>}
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

export default function BestGamingChairsPage() {
  const [chairs, setChairs] = useState<ReviewItem[]>([])
  const [pageTitle, setPageTitle] = useState('')

  useEffect(() => {
    const stored = getReviewsByCategory('chairs')
    setChairs(stored.length > 0 ? stored : FALLBACK_CHAIRS)
    setPageTitle(getPageTitle('chairs'))
  }, [])

  const jumpLinks = chairs.map((c, i) => ({
    label: `${i + 1}. ${c.badge.charAt(0) + c.badge.slice(1).toLowerCase()}`,
    id: `chair-${c.id}`,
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
            These gaming chairs have earned our recommendation over hundreds of hours of testing.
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
          <h2 className="text-xl font-bold">The best gaming chairs reviewed by Commonlys</h2>
        </div>

        <div className="border border-gray-200 border-t-0">
          {chairs.map((chair) => (
            <ReviewCard key={chair.id} item={chair} id={`chair-${chair.id}`} />
          ))}
        </div>

        <div id="how-we-test" className="mt-14">
          <h2 className="text-2xl font-black text-gray-900 mb-3">How we test gaming chairs</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            We compare chairs across Amazon, Secretlab, and Andaseat — evaluating build quality, lumbar support,
            adjustability, material durability, and value for money. Each chair is tested over multiple weeks of daily use.
          </p>
        </div>

        <div id="buying-guide" className="mt-10">
          <h2 className="text-2xl font-black text-gray-900 mb-3">Gaming chair buying guide</h2>
          <ul className="list-disc pl-5 text-sm text-gray-600 leading-relaxed space-y-2">
            <li><strong>Lumbar support</strong> — Look for adjustable lumbar pillows or built-in lumbar curves.</li>
            <li><strong>Material</strong> — PU leather is easy to clean; fabric breathes better in warm climates.</li>
            <li><strong>Weight capacity</strong> — Check the max weight rating before buying.</li>
            <li><strong>Recline & armrests</strong> — 4D armrests and full recline give the most flexibility.</li>
            <li><strong>Price</strong> — Budget picks start around $200; premium chairs go up to $600+.</li>
          </ul>
        </div>
      </main>
    </SiteChrome>
  )
}
