'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, Globe, ArrowRight, Clock, Compass, Loader2, Navigation, RefreshCw, ArrowUpRight } from 'lucide-react'
import HackathonCard from '@/components/HackathonCard'
import AnimatedCounter from '@/components/AnimatedCounter'
import { sampleHackathons } from '@/lib/seed-data'
import { normalizeCountry } from '@/lib/utils'
import { Hackathon } from '@/lib/types'
import { saveHackathons } from '@/lib/hackathon-store'
import { useGeolocation } from '@/hooks/useGeolocation'

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [bookmarks, setBookmarks] = useState<string[]>([])
  const [hackathons, setHackathons] = useState<Hackathon[]>([])
  const [loading, setLoading] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const geo = useGeolocation()

  const seedHackathons: Hackathon[] = sampleHackathons.map((h, i) => ({
    ...h,
    id: `seed-${i}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }))

  const fetchHackathons = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/hackathons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          latitude: geo.latitude,
          longitude: geo.longitude,
          city: geo.city,
          country: geo.country,
          mode: 'all',
        }),
      })
      const data = await res.json()
      if (data.hackathons && data.hackathons.length > 0) {
        setHackathons(data.hackathons)
        saveHackathons(data.hackathons)
      } else {
        setHackathons(seedHackathons)
        saveHackathons(seedHackathons)
      }
      setHasLoaded(true)
    } catch {
      setError('Failed to fetch hackathons')
      setHackathons(seedHackathons)
      saveHackathons(seedHackathons)
      setHasLoaded(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!geo.loading && !hasLoaded) {
      fetchHackathons()
    }
  }, [geo.loading])

  const [showGlobalOnline, setShowGlobalOnline] = useState(false)

  const displayHackathons = useMemo(() => {
    const now = new Date()
    const all = hackathons.length > 0 ? hackathons : seedHackathons
    // Filter out events that have ended or whose registration is closed
    return all.filter(h => {
      const endDate = new Date(h.end_date)
      const regDeadline = new Date(h.registration_deadline)
      // Show if event hasn't ended AND registration is still open
      return endDate > now && regDeadline > now
    })
  }, [hackathons, seedHackathons])

  const onlineHackathons = useMemo(() => {
    const online = displayHackathons.filter(h => h.mode === 'online')
    if (showGlobalOnline) return online
    if (!geo.country) return online.filter(h => h.country === 'India') // Default to India if valid

    return online.filter(h => normalizeCountry(h.country) === normalizeCountry(geo.country))
  }, [displayHackathons, showGlobalOnline, geo.country])

  const nearbyHackathons = useMemo(() => {
    const inPerson = displayHackathons.filter(h => h.mode === 'in-person' || h.mode === 'hybrid')
    if (!geo.country) {
      // Default to India filtering when no country is detected
      return inPerson.filter(h => normalizeCountry(h.country) === 'India')
    }

    // Strict filter: Must be in same country
    const countryFiltered = inPerson.filter(h => normalizeCountry(h.country) === normalizeCountry(geo.country))

    // Sort priority: City > State > Country
    return countryFiltered.sort((a, b) => {
      let scoreA = 0
      if (a.city === geo.city) scoreA += 2
      if (a.state === geo.state) scoreA += 1

      let scoreB = 0
      if (b.city === geo.city) scoreB += 2
      if (b.state === geo.state) scoreB += 1

      return scoreB - scoreA
    })
  }, [displayHackathons, geo.country, geo.city, geo.state])

  const upcomingHackathons = [...displayHackathons]
    .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime())
    .slice(0, 6)

  const toggleBookmark = (id: string) => {
    setBookmarks(prev =>
      prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
    )
  }

  const filteredHackathons = useMemo(() => {
    if (!searchQuery.trim()) return null
    const q = searchQuery.toLowerCase()
    return displayHackathons.filter(
      h =>
        h.name.toLowerCase().includes(q) ||
        h.tags.some(t => t.toLowerCase().includes(q)) ||
        h.organizer.toLowerCase().includes(q) ||
        (h.city && h.city.toLowerCase().includes(q))
    )
  }, [searchQuery, displayHackathons])

  return (
    <div>
      {/* HERO */}
      <section className="hero">
        <div className="hero__bg" />
        <div className="hero__content">
          <motion.p
            style={{
              fontSize: 'var(--font-size-xs)',
              textTransform: 'uppercase',
              letterSpacing: '0.2em',
              color: 'var(--text-tertiary)',
              marginBottom: 'var(--space-lg)',
              fontWeight: 500,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            Discover · Enroll · Build
          </motion.p>

          <motion.h1
            className="hero__title"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            Find your next<br />
            <span>hackathon</span>
          </motion.h1>

          <motion.p
            className="hero__subtitle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {geo.city
              ? `Curated events near ${geo.city} and online`
              : 'Explore hackathons happening worldwide'}
          </motion.p>

          {/* Location indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-sm)',
              marginBottom: 'var(--space-xl)',
            }}
          >
            {geo.loading ? (
              <span style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)',
              }}>
                <Loader2 size={12} className="spin" /> Detecting location
              </span>
            ) : geo.city ? (
              <span style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)',
              }}>
                <Navigation size={11} /> {geo.city}, {geo.state ? `${geo.state}, ` : ''}{geo.country}
              </span>
            ) : geo.error ? (
              <button
                onClick={geo.requestLocation}
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  textDecoration: 'underline', textUnderlineOffset: '3px',
                }}
              >
                <MapPin size={11} /> Enable location for nearby events
              </button>
            ) : null}

            {loading && (
              <span style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)',
              }}>
                <Loader2 size={12} className="spin" /> Finding events...
              </span>
            )}
          </motion.div>

          {/* Search */}
          <motion.div
            className="hero__search"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <div style={{ position: 'relative', flex: 1 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute', left: '18px', top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-tertiary)',
                }}
              />
              <input
                type="text"
                className="input input-lg"
                placeholder="Search hackathons..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '44px', borderRadius: 'var(--radius-full)' }}
              />
            </div>
            <Link href="/hackathons" className="btn btn-primary btn-lg" style={{ borderRadius: 'var(--radius-full)' }}>
              Browse <ArrowRight size={16} />
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="hero__stats"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <div className="hero__stat">
              <div className="hero__stat-value">
                <AnimatedCounter value={displayHackathons.length} suffix="+" />
              </div>
              <div className="hero__stat-label">Events</div>
            </div>
            <div className="hero__stat">
              <div className="hero__stat-value">
                <AnimatedCounter value={onlineHackathons.length} />
              </div>
              <div className="hero__stat-label">Online</div>
            </div>
            <div className="hero__stat">
              <div className="hero__stat-value">
                <AnimatedCounter value={nearbyHackathons.length} />
              </div>
              <div className="hero__stat-label">In-Person</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Loading state — no AI mentions */}
      <AnimatePresence>
        {loading && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="section"
          >
            <div className="container" style={{ textAlign: 'center' }}>
              <div style={{
                padding: 'var(--space-2xl)',
                maxWidth: '400px',
                margin: '0 auto',
              }}>
                <Loader2 size={28} className="spin" style={{ color: 'var(--text-tertiary)', marginBottom: 'var(--space-md)' }} />
                <p style={{ color: 'var(--text-secondary)', fontWeight: 500, marginBottom: '4px' }}>
                  Searching platforms...
                </p>
                <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)' }}>
                  This usually takes a few seconds
                </p>
                <div style={{
                  marginTop: 'var(--space-xl)',
                  height: '2px',
                  background: 'var(--bg-glass)',
                  borderRadius: 'var(--radius-full)',
                  overflow: 'hidden',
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
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Error */}
      {error && (
        <section className="section">
          <div className="container" style={{ textAlign: 'center' }}>
            <div style={{ padding: 'var(--space-xl)', maxWidth: '400px', margin: '0 auto' }}>
              <p style={{ color: 'var(--accent-orange)', fontSize: 'var(--font-size-sm)', marginBottom: 'var(--space-sm)' }}>{error}</p>
              <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)', marginBottom: 'var(--space-md)' }}>
                Showing cached results
              </p>
              <button className="btn btn-secondary" onClick={fetchHackathons} style={{ fontSize: 'var(--font-size-xs)' }}>
                <RefreshCw size={12} /> Retry
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Search Results */}
      {filteredHackathons && (
        <section className="section">
          <div className="container">
            <p className="section-title">
              {filteredHackathons.length} result{filteredHackathons.length !== 1 ? 's' : ''}
            </p>
            {filteredHackathons.length > 0 ? (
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
            ) : (
              <div className="empty-state">
                <p className="empty-state__title">No results</p>
                <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>Try different keywords</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Main sections */}
      {!filteredHackathons && !loading && (
        <>
          {/* Refresh */}
          {hasLoaded && (
            <div className="container" style={{ paddingTop: 'var(--space-lg)', textAlign: 'right' }}>
              <button className="btn btn-ghost" onClick={fetchHackathons} style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
                <RefreshCw size={12} /> Refresh
              </button>
            </div>
          )}

          {/* Nearby */}
          {nearbyHackathons.length > 0 && (
            <section className="section">
              <div className="container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
                  <p className="section-title" style={{ marginBottom: 0 }}>
                    {geo.city ? `Near ${geo.city}` : 'In-person events'}
                  </p>
                  <Link href="/hackathons?mode=in-person" className="btn btn-ghost" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
                    View all <ArrowRight size={12} />
                  </Link>
                </div>
                <div className="hackathon-grid">
                  {nearbyHackathons.slice(0, 6).map((h, i) => (
                    <HackathonCard
                      key={h.id}
                      hackathon={h}
                      index={i}
                      isBookmarked={bookmarks.includes(h.id)}
                      onToggleBookmark={toggleBookmark}
                    />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Online */}
          <section className="section">
            <div className="container">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                  <p className="section-title" style={{ marginBottom: 0 }}>
                    Online events
                  </p>
                  <button
                    onClick={() => setShowGlobalOnline(!showGlobalOnline)}
                    style={{
                      fontSize: '10px',
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-full)',
                      border: '1px solid var(--border-color)',
                      background: showGlobalOnline ? 'var(--text-primary)' : 'transparent',
                      color: showGlobalOnline ? 'var(--bg-primary)' : 'var(--text-tertiary)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {showGlobalOnline ? 'Showing Global' : 'Local Only'}
                  </button>
                </div>
                <Link href="/hackathons?mode=online" className="btn btn-ghost" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
                  View all <ArrowRight size={12} />
                </Link>
              </div>
              {onlineHackathons.length > 0 ? (
                <div className="hackathon-grid">
                  {onlineHackathons.slice(0, 6).map((h, i) => (
                    <HackathonCard
                      key={h.id}
                      hackathon={h}
                      index={i}
                      isBookmarked={bookmarks.includes(h.id)}
                      onToggleBookmark={toggleBookmark}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state" style={{ padding: '40px 0', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)', marginBottom: '8px' }}>
                    No local online events found
                  </p>
                  <button
                    onClick={() => setShowGlobalOnline(true)}
                    className="btn btn-secondary"
                    style={{ fontSize: 'var(--font-size-xs)' }}
                  >
                    <Globe size={12} style={{ marginRight: '6px' }} />
                    Show Global Events
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Upcoming */}
          <section className="section">
            <div className="container">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
                <p className="section-title" style={{ marginBottom: 0 }}>
                  Coming soon
                </p>
                <Link href="/hackathons" className="btn btn-ghost" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
                  View all <ArrowRight size={12} />
                </Link>
              </div>
              <div className="hackathon-grid">
                {upcomingHackathons.map((h, i) => (
                  <HackathonCard
                    key={h.id}
                    hackathon={h}
                    index={i}
                    isBookmarked={bookmarks.includes(h.id)}
                    onToggleBookmark={toggleBookmark}
                  />
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
