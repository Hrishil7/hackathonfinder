'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Hackathon } from '@/lib/types'
import { MapPin, Calendar, Globe, ArrowUpRight } from 'lucide-react'

// Module-level cache for scraped images
const scrapedImageCache = new Map<string, string | null>()

interface HackathonCardProps {
    hackathon: Hackathon
    isBookmarked?: boolean
    onToggleBookmark?: (id: string) => void
    index?: number
}

export default function HackathonCard({
    hackathon,
    isBookmarked = false,
    onToggleBookmark,
    index = 0,
}: HackathonCardProps) {
    const [imgError, setImgError] = useState(false)
    const [scrapedImage, setScrapedImage] = useState<string | null>(null)
    const [scraping, setScraping] = useState(false)

    useEffect(() => {
        if (hackathon.banner_image && !imgError) return
        if (scraping || scrapedImage) return

        const scrapeUrl = hackathon.registration_url || hackathon.website_url
        if (!scrapeUrl) return

        if (scrapedImageCache.has(scrapeUrl)) {
            setScrapedImage(scrapedImageCache.get(scrapeUrl)!)
            return
        }

        setScraping(true)
        fetch('/api/scrape-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: scrapeUrl }),
        })
            .then(res => res.json())
            .then(data => {
                const img = data.image || null
                scrapedImageCache.set(scrapeUrl, img)
                setScrapedImage(img)
            })
            .catch(() => { })
            .finally(() => setScraping(false))
    }, [hackathon, imgError, scrapedImage, scraping])

    const getStatus = () => {
        const now = new Date()
        const endDate = new Date(hackathon.end_date)
        const deadline = new Date(hackathon.registration_deadline)

        if (endDate < now) return { label: 'Ended', className: 'card__badge--ended' }
        if (deadline < now) return { label: 'Closed', className: 'card__badge--closed' }

        const diff = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        if (diff <= 3) return { label: `${diff}d left`, className: 'card__badge--ending' }
        return { label: 'Open', className: 'card__badge--open' }
    }

    const status = getStatus()
    const effectiveImage = (hackathon.banner_image && !imgError) ? hackathon.banner_image : scrapedImage

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    }

    return (
        <Link href={`/hackathons/${hackathon.slug}`} style={{ display: 'block', height: '100%' }}>
            <div className="card">
                {/* Image */}
                <div className="card__image">
                    {effectiveImage ? (
                        <>
                            <img
                                src={effectiveImage}
                                alt={hackathon.name}
                                onError={() => setImgError(true)}
                            />
                            <div className="card__image-overlay" />
                        </>
                    ) : (
                        <div className="card__placeholder">
                            <span className="card__placeholder-text">No Preview</span>
                        </div>
                    )}

                    {/* Status Badge */}
                    <span className={`card__badge ${status.className}`}>
                        {status.label}
                    </span>

                    {/* Mode Badge */}
                    <span className="card__mode">
                        {hackathon.mode === 'online' ? '🌐 Online' : `📍 ${hackathon.city || 'In Person'}`}
                    </span>
                </div>

                {/* Body */}
                <div className="card__body">
                    <div className="card__org">{hackathon.organizer}</div>
                    <h3 className="card__title">{hackathon.name}</h3>

                    {hackathon.tags && hackathon.tags.length > 0 && (
                        <div className="card__tags">
                            {hackathon.tags.slice(0, 3).map(tag => (
                                <span key={tag} className="card__tag">{tag}</span>
                            ))}
                        </div>
                    )}

                    <div className="card__meta">
                        <div className="card__meta-item">
                            <Calendar size={14} className="card__meta-icon" />
                            <span>{formatDate(hackathon.start_date)}</span>
                        </div>
                        <ArrowUpRight size={16} className="card__arrow" />
                    </div>
                </div>
            </div>
        </Link>
    )
}
