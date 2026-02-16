'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bookmark, Trash2, ArrowRight } from 'lucide-react'
import HackathonCard from '@/components/HackathonCard'
import { sampleHackathons } from '@/lib/seed-data'
import { Hackathon } from '@/lib/types'
import { useAuth } from '@/components/AuthProvider'
import Link from 'next/link'

export default function BookmarksPage() {
    const { user, signInWithGoogle } = useAuth()
    const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(['seed-0', 'seed-1', 'seed-4'])

    const hackathons: Hackathon[] = sampleHackathons.map((h, i) => ({
        ...h,
        id: `seed-${i}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    }))

    const bookmarkedHackathons = hackathons.filter(h => bookmarkedIds.includes(h.id))

    const toggleBookmark = (id: string) => {
        setBookmarkedIds(prev =>
            prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
        )
    }

    if (!user) {
        return (
            <div className="container" style={{ paddingTop: 'var(--space-3xl)' }}>
                <div className="empty-state">
                    <p className="empty-state__title">Sign in to see your saved events</p>
                    <p style={{ color: 'var(--text-tertiary)', marginBottom: 'var(--space-lg)', fontSize: 'var(--font-size-sm)' }}>
                        Save hackathons and access them anytime
                    </p>
                    <button onClick={signInWithGoogle} className="btn btn-primary">
                        Sign in
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-3xl)' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
                    <div>
                        <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '4px' }}>
                            Saved
                        </h1>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
                            {bookmarkedHackathons.length} event{bookmarkedHackathons.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    {bookmarkedHackathons.length > 0 && (
                        <button
                            className="btn btn-ghost"
                            onClick={() => setBookmarkedIds([])}
                            style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}
                        >
                            <Trash2 size={12} /> Clear all
                        </button>
                    )}
                </div>

                {bookmarkedHackathons.length > 0 ? (
                    <div className="hackathon-grid">
                        {bookmarkedHackathons.map((h, i) => (
                            <HackathonCard
                                key={h.id}
                                hackathon={h}
                                index={i}
                                isBookmarked={true}
                                onToggleBookmark={toggleBookmark}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <p className="empty-state__title">No saved events</p>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)', marginBottom: 'var(--space-lg)' }}>
                            Browse events and bookmark the ones you like
                        </p>
                        <Link href="/hackathons" className="btn btn-primary" style={{ fontSize: 'var(--font-size-sm)' }}>
                            Browse <ArrowRight size={14} />
                        </Link>
                    </div>
                )}
            </motion.div>
        </div>
    )
}
