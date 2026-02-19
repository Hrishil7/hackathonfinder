'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Sparkles } from 'lucide-react'
import HackathonCard from '@/components/HackathonCard'
import AnimatedCounter from '@/components/AnimatedCounter'
import { sampleHackathons } from '@/lib/seed-data'
import { Hackathon } from '@/lib/types'
import { saveHackathons } from '@/lib/hackathon-store'
import { useGeolocation } from '@/hooks/useGeolocation'

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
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
      setError('Failed to load events.')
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

  // Filter logic
  const displayHackathons = useMemo(() => {
    const now = new Date()
    const all = hackathons.length > 0 ? hackathons : seedHackathons
    return all.filter(h => new Date(h.end_date) > now)
  }, [hackathons, seedHackathons])

  const filteredHackathons = useMemo(() => {
    if (!searchQuery.trim()) return displayHackathons
    const q = searchQuery.toLowerCase()
    return displayHackathons.filter(
      h =>
        h.name.toLowerCase().includes(q) ||
        h.tags.some(t => t.toLowerCase().includes(q)) ||
        h.organizer.toLowerCase().includes(q) ||
        (h.city && h.city.toLowerCase().includes(q))
    )
  }, [searchQuery, displayHackathons])

  const stats = {
    total: displayHackathons.length,
    online: displayHackathons.filter(h => h.mode === 'online').length,
    inPerson: displayHackathons.filter(h => h.mode !== 'online').length,
    open: displayHackathons.filter(h => new Date(h.registration_deadline) > new Date()).length,
  }

  return (
    <>
      {/* ===== HERO ===== */}
      <section className="hero">
        <div className="hero__content">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="hero__badge"
          >
            <Sparkles size={14} />
            <span>Curated hackathon discovery</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="hero__title"
          >
            Discover the best hackathons, everywhere.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="hero__subtitle"
          >
            Browse events from Devpost, MLH, Devfolio, and Unstop in one place.
            Filter by mode, location, and deadline.
          </motion.p>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="search"
          >
            <div className="search__input-wrapper">
              <Search className="search__icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hackathons, tags, organizers..."
                className="search__input"
              />
              <div className="search__shortcut">
                <span className="search__key">⌘</span>
                <span className="search__key">K</span>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="stats"
          >
            <div className="stat">
              <div className="stat__value"><AnimatedCounter value={stats.total} /></div>
              <div className="stat__label">Events</div>
            </div>
            <div className="stat">
              <div className="stat__value"><AnimatedCounter value={stats.online} /></div>
              <div className="stat__label">Online</div>
            </div>
            <div className="stat">
              <div className="stat__value"><AnimatedCounter value={stats.inPerson} /></div>
              <div className="stat__label">In-Person</div>
            </div>
            <div className="stat">
              <div className="stat__value"><AnimatedCounter value={stats.open} /></div>
              <div className="stat__label">Open Now</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== RESULTS ===== */}
      <section className="section">
        <div className="section__inner">
          <div className="section__header">
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <h2 className="section__title">All Events</h2>
              <span className="section__count">{filteredHackathons.length} results</span>
            </div>
            <button className="btn btn-secondary" onClick={fetchHackathons} disabled={loading}>
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="loading"
              >
                <div className="loading__spinner" />
                <div className="loading__text">Fetching events from all sources...</div>
              </motion.div>
            ) : filteredHackathons.length > 0 ? (
              <motion.div
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="card-grid"
              >
                {filteredHackathons.map((hackathon, i) => (
                  <motion.div
                    key={hackathon.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: i * 0.04 }}
                  >
                    <HackathonCard hackathon={hackathon} index={i} />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="empty">
                <div className="empty__icon">🔍</div>
                <div className="empty__text">No events found matching &quot;{searchQuery}&quot;</div>
                <button className="empty__action" onClick={() => setSearchQuery('')}>
                  Clear search
                </button>
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p className="footer__text">© {new Date().getFullYear()} HackDiscover. All rights reserved.</p>
      </footer>
    </>
  )
}
