'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Hackathon } from '@/lib/types'
import { MapPin, Calendar, Users, Bookmark, ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'

// Module-level cache for scraped images
const scrapedImageCache = new Map<string, string | null>()

// Deterministic monochrome patterns
const PATTERNS = [
    'linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%)',
    'linear-gradient(160deg, #111111 0%, #000000 100%)',
    'linear-gradient(145deg, #1c1c1c 0%, #080808 100%)',
    'linear-gradient(130deg, #181818 0%, #050505 100%)',
    'linear-gradient(155deg, #1e1e1e 0%, #0c0c0c 100%)',
]

function getPattern(name: string) {
    let hash = 0
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash)
    }
    return PATTERNS[Math.abs(hash) % PATTERNS.length]
}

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
    const [hovered, setHovered] = useState(false)
    const [scrapedImage, setScrapedImage] = useState<string | null>(null)
    const [scraping, setScraping] = useState(false)

    // Lazy-load image from scraping API when banner_image is missing
    useEffect(() => {
        if (hackathon.banner_image && !imgError) return // Already has image
        if (scraping || scrapedImage) return // Already scraping or done

        const scrapeUrl = hackathon.registration_url || hackathon.website_url
        if (!scrapeUrl) return // No URL to scrape

        // Check module-level cache first
        if (scrapedImageCache.has(scrapeUrl)) {
            setScrapedImage(scrapedImageCache.get(scrapeUrl) || null)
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
                scrapedImageCache.set(scrapeUrl, data.image || null)
                setScrapedImage(data.image || null)
            })
            .catch(() => {
                scrapedImageCache.set(scrapeUrl, null)
            })
            .finally(() => setScraping(false))
    }, [hackathon.banner_image, hackathon.registration_url, hackathon.website_url, imgError, scraping, scrapedImage])

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        })
    }

    const formatPrize = (amount: number | null, currency: string) => {
        if (!amount) return null
        if (currency === 'INR') return `₹${amount.toLocaleString()}`
        return `$${amount.toLocaleString()}`
    }

    const getStatus = () => {
        const now = new Date()
        const endDate = new Date(hackathon.end_date)
        const deadline = new Date(hackathon.registration_deadline)

        // Event has ended
        if (endDate < now) return { label: 'Ended', color: 'rgba(255,60,60,0.7)' }

        // Registration closed but event still running
        if (deadline < now) return { label: 'Reg. Closed', color: 'var(--accent-orange)' }

        // Registration still open
        const diff = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        if (diff === 0) return { label: 'Last day!', color: 'rgba(255,200,60,0.8)' }
        if (diff === 1) return { label: '1 day left', color: 'rgba(255,200,60,0.8)' }
        if (diff <= 7) return { label: `${diff}d left`, color: 'rgba(255,255,255,0.5)' }
        return { label: `${diff}d left`, color: 'var(--text-tertiary)' }
    }

    const effectiveImage = (hackathon.banner_image && !imgError) ? hackathon.banner_image : scrapedImage
    const showPattern = !effectiveImage
    const modeLabel = hackathon.mode === 'in-person' ? 'IRL' : hackathon.mode === 'online' ? 'Online' : 'Hybrid'

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <Link href={`/hackathons/${hackathon.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
                <div style={{
                    background: 'var(--bg-glass)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                    transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
                    boxShadow: hovered ? '0 20px 60px rgba(0,0,0,0.4)' : 'none',
                    borderColor: hovered ? 'var(--border-medium)' : 'var(--border-subtle)',
                }}>
                    {/* Banner */}
                    <div style={{ position: 'relative' }}>
                        {showPattern ? (
                            <div style={{
                                height: '140px',
                                background: getPattern(hackathon.name),
                                display: 'flex',
                                alignItems: 'flex-end',
                                padding: 'var(--space-lg)',
                                borderBottom: '1px solid var(--border-subtle)',
                                position: 'relative',
                                overflow: 'hidden',
                            }}>
                                <span style={{
                                    fontSize: 'var(--font-size-xl)',
                                    fontWeight: 800,
                                    color: 'rgba(255,255,255,0.3)',
                                    letterSpacing: '-0.03em',
                                    lineHeight: 1.1,
                                    maxWidth: '80%',
                                }}>
                                    {hackathon.name}
                                </span>
                                {scraping && (
                                    <div style={{
                                        position: 'absolute',
                                        top: 0, left: '-100%',
                                        width: '200%', height: '100%',
                                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.03), transparent)',
                                        animation: 'shimmer 1.5s infinite',
                                    }} />
                                )}
                            </div>
                        ) : (
                            <img
                                src={effectiveImage!}
                                alt={hackathon.name}
                                style={{ width: '100%', height: '140px', objectFit: 'cover', borderBottom: '1px solid var(--border-subtle)' }}
                                onError={() => {
                                    setImgError(true)
                                    setScrapedImage(null) // Reset scraped image too
                                }}
                            />
                        )}

                        {/* Mode badge */}
                        <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                            <span style={{
                                padding: '3px 10px',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '10px',
                                fontWeight: 500,
                                background: 'rgba(0,0,0,0.7)',
                                color: 'rgba(255,255,255,0.7)',
                                backdropFilter: 'blur(8px)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                letterSpacing: '0.05em',
                                textTransform: 'uppercase',
                            }}>
                                {modeLabel}
                            </span>
                        </div>

                        {/* Arrow indicator on hover */}
                        <motion.div
                            style={{
                                position: 'absolute', bottom: '10px', right: '10px',
                                width: '28px', height: '28px', borderRadius: 'var(--radius-full)',
                                background: 'rgba(255,255,255,0.1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}
                            animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.8 }}
                            transition={{ duration: 0.2 }}
                        >
                            <ArrowUpRight size={14} color="white" />
                        </motion.div>
                    </div>

                    {/* Body */}
                    <div style={{ padding: 'var(--space-lg)' }}>
                        <h3 style={{
                            fontSize: 'var(--font-size-base)',
                            fontWeight: 700,
                            marginBottom: '6px',
                            letterSpacing: '-0.02em',
                            lineHeight: 1.3,
                        }}>
                            {hackathon.name}
                        </h3>

                        <p style={{
                            color: 'var(--text-tertiary)',
                            fontSize: 'var(--font-size-sm)',
                            marginBottom: 'var(--space-sm)',
                        }}>
                            {formatDate(hackathon.start_date)} — {formatDate(hackathon.end_date)}
                            {hackathon.mode !== 'online' && hackathon.city && ` · ${hackathon.city}`}
                        </p>

                        {/* Tags */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: 'var(--space-sm)' }}>
                            {hackathon.tags.slice(0, 3).map((tag) => (
                                <span key={tag} style={{
                                    padding: '2px 8px',
                                    borderRadius: 'var(--radius-full)',
                                    fontSize: '10px',
                                    color: 'var(--text-tertiary)',
                                    border: '1px solid var(--border-subtle)',
                                    letterSpacing: '0.02em',
                                }}>
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px var(--space-lg)',
                        borderTop: '1px solid var(--border-subtle)',
                    }}>
                        <span style={{
                            fontSize: 'var(--font-size-sm)',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                            letterSpacing: '-0.01em',
                        }}>
                            {formatPrize(hackathon.prize_pool, hackathon.currency) || '—'}
                        </span>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {(() => {
                                const status = getStatus()
                                return (
                                    <span style={{
                                        fontSize: '10px',
                                        color: status.color,
                                        fontWeight: 500,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                    }}>
                                        {status.label}
                                    </span>
                                )
                            })()}
                            <button
                                onClick={(e) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    onToggleBookmark?.(hackathon.id)
                                }}
                                style={{
                                    color: isBookmarked ? 'var(--text-primary)' : 'var(--text-tertiary)',
                                    transition: 'color 0.2s ease',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '2px',
                                }}
                            >
                                <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                            </button>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    )
}
