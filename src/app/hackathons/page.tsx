'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, Globe, Zap, Loader2, Navigation, RefreshCw, Code2, Ticket } from 'lucide-react'
import HackathonCard from '@/components/HackathonCard'
import EventCard from '@/components/EventCard'
import { sampleHackathons } from '@/lib/seed-data'
import { Hackathon, TechEvent } from '@/lib/types'
import { saveHackathons } from '@/lib/hackathon-store'
import { useGeolocation } from '@/hooks/useGeolocation'
import { normalizeCountry } from '@/lib/utils'

const ALL_TAGS = ['AI', 'Web3', 'Blockchain', 'Beginner Friendly', 'Health', 'IoT', 'FinTech', 'Social Good', 'Cloud', 'Mobile', 'Data Science', 'Full Stack', 'MLH', 'Open Ended', 'Education', 'Gaming']

type TabKey = 'hackathons' | 'buildathons' | 'tech-events'

const TABS: { key: TabKey; label: string }[] = [
    { key: 'hackathons', label: 'Hackathons' },
    { key: 'buildathons', label: 'Buildathons' },
    { key: 'tech-events', label: 'Tech Events' },
]

export default function BrowsePage() {
    const [activeTab, setActiveTab] = useState<TabKey>('hackathons')
    const [searchQuery, setSearchQuery] = useState('')
    const [modeFilter, setModeFilter] = useState<string>('all')
    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const [bookmarks, setBookmarks] = useState<string[]>([])
    const [hackathons, setHackathons] = useState<Hackathon[]>([])
    const [buildathons, setBuildathons] = useState<TechEvent[]>([])
    const [techEvents, setTechEvents] = useState<TechEvent[]>([])
    const [loading, setLoading] = useState(false)
    const [hasLoaded, setHasLoaded] = useState<Record<TabKey, boolean>>({ hackathons: false, buildathons: false, 'tech-events': false })
    const geo = useGeolocation()

    const seedHackathons: Hackathon[] = sampleHackathons.map((h, i) => ({
        ...h,
        id: `seed-${i}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    }))

    const [showGlobalOnline, setShowGlobalOnline] = useState(false)

    // Fetch hackathons
    const fetchHackathons = async (mode?: string) => {
        setLoading(true)
        try {
            const res = await fetch('/api/hackathons', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    latitude: geo.latitude,
                    longitude: geo.longitude,
                    city: geo.city,
                    country: geo.country,
                    mode: mode || 'all',
                }),
            })
            const data = await res.json()
            if (data.hackathons?.length > 0) {
                setHackathons(data.hackathons)
                saveHackathons(data.hackathons)
            } else {
                setHackathons(seedHackathons)
                saveHackathons(seedHackathons)
            }
        } catch {
            setHackathons(seedHackathons)
            saveHackathons(seedHackathons)
        } finally {
            setLoading(false)
            setHasLoaded(prev => ({ ...prev, hackathons: true }))
        }
    }

    // Fetch buildathons or tech events
    const fetchEvents = async (category: 'buildathons' | 'tech-events') => {
        setLoading(true)
        try {
            const res = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    country: geo.country || 'India',
                    category,
                }),
            })
            const data = await res.json()
            if (data.events?.length > 0) {
                if (category === 'buildathons') setBuildathons(data.events)
                else setTechEvents(data.events)
            }
        } catch {
            // Silently fail — show empty state
        } finally {
            setLoading(false)
            setHasLoaded(prev => ({ ...prev, [category]: true }))
        }
    }

    // Auto-fetch on tab change or geo load
    useEffect(() => {
        if (geo.loading) return
        if (activeTab === 'hackathons' && !hasLoaded.hackathons) {
            fetchHackathons()
        } else if (activeTab === 'buildathons' && !hasLoaded.buildathons) {
            fetchEvents('buildathons')
        } else if (activeTab === 'tech-events' && !hasLoaded['tech-events']) {
            fetchEvents('tech-events')
        }
    }, [geo.loading, activeTab])

    const displayHackathons = useMemo(() => {
        const now = new Date()
        const all = hackathons.length > 0 ? hackathons : seedHackathons
        return all.filter(h => {
            const endDate = new Date(h.end_date)
            return endDate > now
        })
    }, [hackathons, seedHackathons])

    const filteredHackathons = useMemo(() => {
        let filtered = displayHackathons.filter(h => {
            // 1. Mode Filter
            if (modeFilter !== 'all' && h.mode !== modeFilter) return false

            // 2. Tag Filter — case-insensitive partial match
            if (selectedTags.length > 0 && !selectedTags.some(selected => {
                const sel = selected.toLowerCase()
                return h.tags.some(tag => {
                    const t = tag.toLowerCase()
                    return t.includes(sel) || sel.includes(t)
                })
            })) return false

            // 3. Search Query
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase()
                if (!(
                    h.name.toLowerCase().includes(q) ||
                    h.tags.some(t => t.toLowerCase().includes(q)) ||
                    h.organizer.toLowerCase().includes(q) ||
                    (h.city && h.city.toLowerCase().includes(q))
                )) return false
            }

            // 4. Location Filtering (Strict for In-Person, Toggle for Online)
            const userCountry = geo.country || 'India'
            if (h.mode === 'in-person' || h.mode === 'hybrid') {
                // Strict: Must be in same country
                if (normalizeCountry(h.country) !== normalizeCountry(userCountry)) return false
            } else if (h.mode === 'online') {
                // If Global toggle is OFF, show only same-country or country-less (global) events
                if (!showGlobalOnline && h.country && normalizeCountry(h.country) !== normalizeCountry(userCountry)) return false
                // When global is off, still show events with null country (they're accessible from anywhere)
            }

            return true
        })

        // 5. Sort by relevance (Date, then Proximity)
        // Actually user said priority: City > State > Country
        // So we sort by Location Score
        if (geo.country) {
            filtered = filtered.sort((a, b) => {
                let scoreA = 0
                if (a.city === geo.city) scoreA += 3
                if (a.state === geo.state) scoreA += 2
                if (normalizeCountry(a.country) === normalizeCountry(geo.country)) scoreA += 1

                let scoreB = 0
                if (b.city === geo.city) scoreB += 3
                if (b.state === geo.state) scoreB += 2
                if (normalizeCountry(b.country) === normalizeCountry(geo.country)) scoreB += 1

                return scoreB - scoreA
            })
        }

        return filtered
    }, [searchQuery, modeFilter, selectedTags, displayHackathons, geo, showGlobalOnline])

    const filteredEvents = useMemo(() => {
        const events = activeTab === 'buildathons' ? buildathons : techEvents
        if (!searchQuery.trim()) return events
        const q = searchQuery.toLowerCase()
        return events.filter(e =>
            e.name.toLowerCase().includes(q) ||
            e.organizer?.toLowerCase().includes(q) ||
            e.tags?.some(t => t.toLowerCase().includes(q)) ||
            (e.city && e.city.toLowerCase().includes(q))
        )
    }, [searchQuery, activeTab, buildathons, techEvents])

    const toggleTag = (tag: string) => {
        setSelectedTags(prev =>
            prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
        )
    }

    const toggleBookmark = (id: string) => {
        setBookmarks(prev =>
            prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
        )
    }

    const handleRefresh = () => {
        if (activeTab === 'hackathons') fetchHackathons()
        else fetchEvents(activeTab)
    }

    const currentCount = activeTab === 'hackathons'
        ? filteredHackathons.length
        : filteredEvents.length

    return (
        <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-3xl)' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                    <div>
                        <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '4px' }}>
                            Browse
                        </h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                            <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
                                {loading ? 'Searching...' : `${currentCount} events`}
                            </p>
                            {geo.city && (
                                <span style={{
                                    display: 'flex', alignItems: 'center', gap: '4px',
                                    fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)',
                                }}>
                                    <Navigation size={10} /> {geo.city}, {geo.state ? `${geo.state}, ` : ''}{geo.country}
                                </span>
                            )}
                        </div>
                    </div>
                    <button
                        className="btn btn-secondary"
                        onClick={handleRefresh}
                        disabled={loading}
                        style={{ fontSize: 'var(--font-size-xs)' }}
                    >
                        {loading ? <Loader2 size={12} className="spin" /> : <RefreshCw size={12} />}
                        {loading ? 'Loading' : 'Refresh'}
                    </button>
                </div>

                {/* Tabs */}
                <div style={{
                    display: 'flex',
                    gap: '0',
                    marginBottom: 'var(--space-lg)',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}>
                    {TABS.map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            style={{
                                padding: '12px 20px',
                                fontSize: '13px',
                                fontWeight: activeTab === tab.key ? 600 : 400,
                                color: activeTab === tab.key ? '#fff' : 'rgba(255,255,255,0.35)',
                                background: 'none',
                                border: 'none',
                                borderBottom: activeTab === tab.key ? '2px solid #fff' : '2px solid transparent',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                letterSpacing: '-0.01em',
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* Search */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                style={{ marginBottom: 'var(--space-lg)' }}
            >
                <div style={{ position: 'relative' }}>
                    <Search
                        size={16}
                        style={{
                            position: 'absolute', left: '16px', top: '50%',
                            transform: 'translateY(-50%)', color: 'var(--text-tertiary)',
                        }}
                    />
                    <input
                        type="text"
                        className="input"
                        placeholder={
                            activeTab === 'hackathons' ? 'Search by name, tech, city...' :
                                activeTab === 'buildathons' ? 'Search buildathons, code jams...' :
                                    'Search conferences, summits, meetups...'
                        }
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        style={{ paddingLeft: '42px', borderRadius: 'var(--radius-full)', padding: '12px 16px 12px 42px' }}
                    />
                </div>
            </motion.div>

            {/* Mode + Tag Filters — only for hackathons tab */}
            <AnimatePresence mode="wait">
                {activeTab === 'hackathons' && (
                    <motion.div
                        key="hackathon-filters"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="filters">
                            {[
                                { mode: 'all', label: 'All' },
                                { mode: 'in-person', label: 'In-Person', icon: <MapPin size={12} /> },
                                { mode: 'online', label: 'Online', icon: <Globe size={12} /> },
                                { mode: 'hybrid', label: 'Hybrid', icon: <Zap size={12} /> },
                            ].map(f => (
                                <button
                                    key={f.mode}
                                    className={`filter-chip ${modeFilter === f.mode ? 'active' : ''}`}
                                    onClick={() => setModeFilter(f.mode)}
                                >
                                    {f.icon} {f.label}
                                </button>
                            ))}

                            {/* Global/Local Toggle for Online */}
                            {(modeFilter === 'online' || modeFilter === 'all') && (
                                <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '12px', marginLeft: '4px' }}>
                                    <button
                                        onClick={() => setShowGlobalOnline(!showGlobalOnline)}
                                        style={{
                                            fontSize: '11px',
                                            padding: '6px 12px',
                                            borderRadius: 'var(--radius-full)',
                                            border: '1px solid var(--border-color)',
                                            background: showGlobalOnline ? 'var(--text-primary)' : 'transparent',
                                            color: showGlobalOnline ? 'var(--bg-primary)' : 'var(--text-tertiary)',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        <Globe size={10} />
                                        {showGlobalOnline ? 'Showing Global' : 'Local Only'}
                                    </button>
                                </div>
                            )}
                        </div>
                        <div
                            className="filters"
                            style={{ marginBottom: 'var(--space-xl)' }}
                        >
                            {ALL_TAGS.map(tag => (
                                <button
                                    key={tag}
                                    className={`filter-chip ${selectedTags.includes(tag) ? 'active' : ''}`}
                                    onClick={() => toggleTag(tag)}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Loading */}
            <AnimatePresence>
                {loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}
                    >
                        <Loader2 size={24} className="spin" style={{ color: 'var(--text-tertiary)', marginBottom: 'var(--space-md)' }} />
                        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
                            {activeTab === 'hackathons' ? 'Searching platforms...' :
                                activeTab === 'buildathons' ? 'Finding buildathons...' :
                                    'Discovering tech events...'}
                        </p>
                        <div style={{
                            marginTop: 'var(--space-lg)',
                            height: '2px',
                            background: 'var(--bg-glass)',
                            borderRadius: 'var(--radius-full)',
                            overflow: 'hidden',
                            maxWidth: '200px',
                            margin: 'var(--space-lg) auto 0',
                        }}>
                            <motion.div
                                style={{
                                    height: '100%',
                                    background: 'rgba(255,255,255,0.3)',
                                    borderRadius: 'var(--radius-full)',
                                }}
                                initial={{ width: '0%' }}
                                animate={{ width: '100%' }}
                                transition={{ duration: 8, ease: 'easeInOut' }}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Hackathons Results */}
            {!loading && activeTab === 'hackathons' && (
                <motion.div
                    key="hackathons-grid"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                >
                    <div className="hackathon-grid">
                        {filteredHackathons.map((h, i) => (
                            <HackathonCard
                                key={h.id}
                                hackathon={h}
                                index={i}
                                isBookmarked={bookmarks.includes(h.id)}
                                onToggleBookmark={toggleBookmark}
                            />
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Buildathon / Tech Events Results */}
            {!loading && activeTab !== 'hackathons' && (
                <motion.div
                    key={`${activeTab}-grid`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                >
                    {activeTab === 'tech-events' && geo.country && (
                        <p style={{
                            fontSize: '12px',
                            color: 'rgba(255,255,255,0.25)',
                            marginBottom: 'var(--space-md)',
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                        }}>
                            Events in {geo.country}
                        </p>
                    )}
                    <div className="hackathon-grid">
                        {filteredEvents.map((e, i) => (
                            <EventCard
                                key={e.id}
                                event={e}
                                index={i}
                            />
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Empty State */}
            {!loading && (
                (activeTab === 'hackathons' && filteredHackathons.length === 0) ||
                (activeTab !== 'hackathons' && filteredEvents.length === 0 && hasLoaded[activeTab])
            ) && (
                    <div className="empty-state">
                        <p className="empty-state__title">
                            {activeTab === 'hackathons' ? 'No hackathons found' :
                                activeTab === 'buildathons' ? 'No buildathons found' :
                                    'No tech events found'}
                        </p>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)', marginBottom: 'var(--space-md)' }}>
                            {activeTab === 'hackathons' ? 'Try different filters' : 'Try refreshing or check back later'}
                        </p>
                        <button
                            className="btn btn-secondary"
                            style={{ fontSize: 'var(--font-size-xs)' }}
                            onClick={() => {
                                if (activeTab === 'hackathons') {
                                    setSearchQuery('')
                                    setModeFilter('all')
                                    setSelectedTags([])
                                } else {
                                    handleRefresh()
                                }
                            }}
                        >
                            {activeTab === 'hackathons' ? 'Clear filters' : 'Refresh'}
                        </button>
                    </div>
                )}
        </div>
    )
}
