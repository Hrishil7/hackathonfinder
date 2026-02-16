'use client'

import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
    ArrowLeft, Calendar, MapPin, Globe, Users, Trophy, ExternalLink,
    Bookmark, Zap, CheckCircle2, Circle, Clock, Tag, ArrowUpRight
} from 'lucide-react'
import { findHackathonBySlug } from '@/lib/hackathon-store'
import { Hackathon } from '@/lib/types'
import { useAuth } from '@/components/AuthProvider'
import { useProfileStore } from '@/hooks/useProfileStore'
import EnrollmentModal from '@/components/EnrollmentModal'

export default function HackathonDetailPage() {
    const params = useParams()
    const slug = params.slug as string
    const { user, signInWithGoogle } = useAuth()
    const store = useProfileStore(user?.id)
    const [showEnrollModal, setShowEnrollModal] = useState(false)
    const [justEnrolled, setJustEnrolled] = useState(false)
    const [hackathon, setHackathon] = useState<Hackathon | undefined>(undefined)
    const [loaded, setLoaded] = useState(false)

    useEffect(() => {
        setHackathon(findHackathonBySlug(slug))
        setLoaded(true)
    }, [slug])

    if (!loaded) {
        return (
            <div className="container" style={{ paddingTop: 'var(--space-3xl)', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                Loading...
            </div>
        )
    }

    if (!hackathon) {
        return (
            <div className="container" style={{ paddingTop: 'var(--space-3xl)', textAlign: 'center' }}>
                <div className="empty-state">
                    <p className="empty-state__title">Not found</p>
                    <Link href="/hackathons" className="btn btn-primary" style={{ marginTop: 'var(--space-md)', fontSize: 'var(--font-size-sm)' }}>
                        <ArrowLeft size={14} /> Browse
                    </Link>
                </div>
            </div>
        )
    }

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        })
    }

    const formatPrize = (amount: number | null, currency: string) => {
        if (!amount) return '—'
        if (currency === 'INR') return `₹${amount.toLocaleString()}`
        return `$${amount.toLocaleString()}`
    }

    const daysUntilDeadline = () => {
        const now = new Date()
        const deadline = new Date(hackathon.registration_deadline)
        const diff = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        if (diff < 0) return { text: 'Closed', closed: true }
        if (diff === 0) return { text: 'Last day', closed: false }
        return { text: `${diff}d left`, closed: false }
    }

    const deadline = daysUntilDeadline()
    const modeLabel = hackathon.mode === 'in-person' ? 'IRL' : hackathon.mode === 'online' ? 'Online' : 'Hybrid'

    const fieldLabels: Record<string, string> = {
        personal: 'Personal info', education: 'Education',
        github: 'GitHub', linkedin: 'LinkedIn',
        resume: 'Resume', team: 'Team', portfolio: 'Portfolio', skills: 'Skills',
    }

    const enrolled = store.isEnrolled(hackathon.id) || justEnrolled

    const handleEnroll = () => {
        if (!user) { signInWithGoogle(); return }
        setShowEnrollModal(true)
    }

    const confirmEnroll = () => {
        store.enroll(hackathon.id, hackathon.name, hackathon.slug)
        setJustEnrolled(true)
        setShowEnrollModal(false)
    }

    const isBookmarked = store.isBookmarked(hackathon.id)

    const detailRow = (icon: React.ReactNode, label: string, value: React.ReactNode, accent?: string) => (
        <div style={{ display: 'flex', gap: '14px', marginBottom: '20px', alignItems: 'flex-start' }}>
            <div style={{
                width: '36px', height: '36px', borderRadius: '10px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
                flexShrink: 0,
            }}>
                {icon}
            </div>
            <div>
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px', fontWeight: 500 }}>{label}</p>
                <p style={{ fontSize: '14px', fontWeight: 500, color: accent || 'var(--text-primary)' }}>{value}</p>
            </div>
        </div>
    )

    return (
        <div>
            {/* Banner */}
            <div style={{ position: 'relative', height: '260px', overflow: 'hidden' }}>
                {hackathon.banner_image ? (
                    <img
                        src={hackathon.banner_image}
                        alt={hackathon.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(30%)' }}
                    />
                ) : (
                    <div style={{
                        width: '100%', height: '100%',
                        background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)',
                    }} />
                )}
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(to top, #000 0%, transparent 70%)'
                }} />
                <div className="container" style={{ position: 'absolute', bottom: 'var(--space-lg)', left: 0, right: 0 }}>
                    <Link href="/hackathons" style={{
                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                        fontSize: '12px', color: 'rgba(255,255,255,0.5)', textDecoration: 'none',
                    }}>
                        <ArrowLeft size={14} /> Back
                    </Link>
                </div>
            </div>

            <div className="container" style={{ paddingBottom: 'var(--space-3xl)', marginTop: '-20px', position: 'relative', zIndex: 1 }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                    {/* Title */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
                        <div>
                            <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                                <span style={{
                                    padding: '3px 10px', borderRadius: 'var(--radius-full)',
                                    fontSize: '10px', fontWeight: 500, letterSpacing: '0.05em',
                                    textTransform: 'uppercase',
                                    border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.5)',
                                }}>{modeLabel}</span>
                                {enrolled && (
                                    <span style={{
                                        padding: '3px 10px', borderRadius: 'var(--radius-full)',
                                        fontSize: '10px', fontWeight: 500, letterSpacing: '0.05em',
                                        textTransform: 'uppercase',
                                        background: 'rgba(255,255,255,0.1)', color: '#fff',
                                    }}>Enrolled</span>
                                )}
                            </div>
                            <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, lineHeight: 1.05, letterSpacing: '-0.04em', marginBottom: '6px' }}>
                                {hackathon.name}
                            </h1>
                            <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
                                {hackathon.organizer}
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                                onClick={() => store.toggleBookmark(hackathon.id)}
                                style={{
                                    width: '40px', height: '40px', borderRadius: '10px',
                                    background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
                                    color: isBookmarked ? '#fff' : 'rgba(255,255,255,0.3)',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                            </button>
                            {hackathon.website_url && (
                                <a href={`https://www.google.com/search?q=${encodeURIComponent(hackathon.name + ' hackathon')}`} target="_blank" rel="noopener noreferrer"
                                    style={{
                                        height: '40px', padding: '0 16px', borderRadius: '10px',
                                        background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
                                        color: 'rgba(255,255,255,0.5)', cursor: 'pointer',
                                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                                        fontSize: '12px', fontWeight: 500, textDecoration: 'none',
                                        transition: 'all 0.2s ease',
                                    }}
                                >
                                    Website <ExternalLink size={12} />
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
                        {/* Left */}
                        <div>
                            <div style={{ padding: '20px', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', marginBottom: 'var(--space-lg)' }}>
                                <h2 style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>About</h2>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '14px' }}>{hackathon.description}</p>
                            </div>

                            <div style={{ padding: '20px', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px' }}>
                                <h3 style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>Tags</h3>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                    {hackathon.tags.map(tag => (
                                        <span key={tag} style={{
                                            padding: '4px 10px', borderRadius: 'var(--radius-full)',
                                            fontSize: '11px', color: 'rgba(255,255,255,0.4)',
                                            border: '1px solid rgba(255,255,255,0.08)',
                                        }}>{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right */}
                        <div>
                            <div style={{ padding: '20px', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px' }}>
                                {detailRow(<Calendar size={16} color="rgba(255,255,255,0.4)" />, 'Dates',
                                    <>{formatDate(hackathon.start_date)} — {formatDate(hackathon.end_date)}</>
                                )}

                                {detailRow(<Clock size={16} color="rgba(255,255,255,0.4)" />, 'Deadline',
                                    <>{deadline.text} · {formatDate(hackathon.registration_deadline)}</>,
                                    deadline.closed ? 'var(--accent-orange)' : undefined
                                )}

                                {hackathon.mode !== 'online' && hackathon.venue && (
                                    detailRow(<MapPin size={16} color="rgba(255,255,255,0.4)" />, 'Location',
                                        <>{hackathon.venue}, {hackathon.city}</>
                                    )
                                )}

                                {detailRow(<Trophy size={16} color="rgba(255,255,255,0.4)" />, 'Prize Pool',
                                    formatPrize(hackathon.prize_pool, hackathon.currency)
                                )}

                                {detailRow(<Users size={16} color="rgba(255,255,255,0.4)" />, 'Team Size',
                                    <>{hackathon.team_size_min === 1 ? 'Solo or ' : ''}{hackathon.team_size_min}–{hackathon.team_size_max} members</>
                                )}

                                {/* Required Fields */}
                                <div style={{ marginTop: '4px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                                    <p style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>
                                        Requirements
                                    </p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {hackathon.required_fields.map(field => {
                                            const status = user ? store.getFieldStatus(field) : 'missing'
                                            return (
                                                <div key={field} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {status === 'filled'
                                                        ? <CheckCircle2 size={13} color="rgba(255,255,255,0.5)" />
                                                        : <Circle size={13} color="rgba(255,255,255,0.15)" />
                                                    }
                                                    <span style={{
                                                        fontSize: '13px',
                                                        color: status === 'filled' ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.3)',
                                                    }}>
                                                        {fieldLabels[field] || field}
                                                    </span>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>

                                {/* CTA */}
                                <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                                    {enrolled ? (
                                        <div>
                                            <button
                                                disabled
                                                style={{
                                                    width: '100%', padding: '14px', borderRadius: '10px',
                                                    background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)',
                                                    border: 'none', fontSize: '13px', fontWeight: 600,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                                    cursor: 'not-allowed',
                                                }}
                                            >
                                                <CheckCircle2 size={16} /> Enrolled
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={handleEnroll}
                                            disabled={deadline.closed}
                                            style={{
                                                width: '100%', padding: '14px', borderRadius: '10px',
                                                background: deadline.closed ? 'rgba(255,255,255,0.04)' : '#fff',
                                                color: deadline.closed ? 'rgba(255,255,255,0.2)' : '#000',
                                                border: 'none', fontSize: '13px', fontWeight: 600,
                                                cursor: deadline.closed ? 'not-allowed' : 'pointer',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                                transition: 'all 0.2s ease',
                                            }}
                                        >
                                            {!user ? 'Sign in to enroll' : deadline.closed ? 'Closed' : <>Enroll <ArrowUpRight size={14} /></>}
                                        </button>
                                    )}

                                    <a
                                        href={`https://www.google.com/search?q=${encodeURIComponent(hackathon.name + ' hackathon register')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                            width: '100%', padding: '12px', borderRadius: '10px',
                                            background: 'transparent', color: 'rgba(255,255,255,0.4)',
                                            border: '1px solid rgba(255,255,255,0.08)', fontSize: '12px', fontWeight: 500,
                                            marginTop: '8px', textDecoration: 'none',
                                            transition: 'all 0.2s ease',
                                        }}
                                    >
                                        <ExternalLink size={12} /> Official page
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {showEnrollModal && (
                <EnrollmentModal
                    hackathonName={hackathon.name}
                    hackathonId={hackathon.id}
                    requiredFields={hackathon.required_fields}
                    profile={store.profile}
                    teams={store.teams}
                    getFieldStatus={store.getFieldStatus}
                    onUpdateField={store.updateField}
                    onEnroll={confirmEnroll}
                    onClose={() => setShowEnrollModal(false)}
                />
            )}
        </div>
    )
}
