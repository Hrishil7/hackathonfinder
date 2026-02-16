'use client'

import { motion } from 'framer-motion'
import { Calendar, MapPin, Globe, ExternalLink, Users, Tag } from 'lucide-react'
import { TechEvent } from '@/lib/types'

const TYPE_LABELS: Record<string, string> = {
    buildathon: 'BUILDATHON',
    conference: 'CONFERENCE',
    meetup: 'MEETUP',
    summit: 'SUMMIT',
    workshop: 'WORKSHOP',
    devfest: 'DEVFEST',
    hackathon: 'HACKATHON',
}

interface EventCardProps {
    event: TechEvent
    index: number
}

export default function EventCard({ event, index }: EventCardProps) {
    const startDate = new Date(event.start_date)
    const endDate = new Date(event.end_date)

    const formatDate = (d: Date) =>
        d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

    const isFuture = startDate > new Date()
    const daysLeft = Math.ceil((startDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(event.name + ' ' + (event.organizer || '') + ' event')}`

    return (
        <motion.a
            href={searchUrl}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
                display: 'block',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '14px',
                overflow: 'hidden',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                cursor: 'pointer',
            }}
            whileHover={{
                borderColor: 'rgba(255,255,255,0.15)',
                y: -2,
            }}
        >
            {/* Header Bar */}
            <div style={{
                padding: '16px 20px',
                borderBottom: '1px solid rgba(255,255,255,0.04)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <span style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'rgba(255,255,255,0.35)',
                }}>
                    {TYPE_LABELS[event.type] || event.type?.toUpperCase()}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {event.is_free && (
                        <span style={{
                            fontSize: '10px',
                            fontWeight: 600,
                            letterSpacing: '0.08em',
                            padding: '3px 8px',
                            borderRadius: '20px',
                            border: '1px solid rgba(255,255,255,0.15)',
                            color: 'rgba(255,255,255,0.5)',
                        }}>
                            FREE
                        </span>
                    )}
                    <span style={{
                        fontSize: '10px',
                        fontWeight: 600,
                        letterSpacing: '0.08em',
                        padding: '3px 8px',
                        borderRadius: '20px',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: 'rgba(255,255,255,0.4)',
                    }}>
                        {event.mode === 'in-person' ? 'IRL' : event.mode === 'online' ? 'ONLINE' : 'HYBRID'}
                    </span>
                </div>
            </div>

            {/* Body */}
            <div style={{ padding: '20px' }}>
                <h3 style={{
                    fontSize: '16px',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    marginBottom: '6px',
                    lineHeight: 1.3,
                }}>
                    {event.name}
                </h3>
                <p style={{
                    fontSize: '12px',
                    color: 'rgba(255,255,255,0.35)',
                    fontWeight: 500,
                    marginBottom: '12px',
                }}>
                    {event.organizer}
                </p>
                <p style={{
                    fontSize: '13px',
                    color: 'rgba(255,255,255,0.45)',
                    lineHeight: 1.5,
                    marginBottom: '16px',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                }}>
                    {event.description}
                </p>

                {/* Meta row */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '14px',
                }}>
                    <span style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '11px',
                        color: 'rgba(255,255,255,0.35)',
                    }}>
                        <Calendar size={11} />
                        {formatDate(startDate)} — {formatDate(endDate)}
                    </span>
                    {event.city && (
                        <span style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '11px',
                            color: 'rgba(255,255,255,0.35)',
                        }}>
                            <MapPin size={11} />
                            {event.city}{event.country ? `, ${event.country}` : ''}
                        </span>
                    )}
                    {!event.city && event.mode === 'online' && (
                        <span style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '11px',
                            color: 'rgba(255,255,255,0.35)',
                        }}>
                            <Globe size={11} />
                            Virtual
                        </span>
                    )}
                </div>

                {/* Tags */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                    {event.tags?.slice(0, 4).map((tag) => (
                        <span key={tag} style={{
                            fontSize: '10px',
                            padding: '3px 8px',
                            borderRadius: '20px',
                            border: '1px solid rgba(255,255,255,0.06)',
                            color: 'rgba(255,255,255,0.3)',
                        }}>
                            {tag}
                        </span>
                    ))}
                </div>

                {/* Footer */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '12px',
                    borderTop: '1px solid rgba(255,255,255,0.04)',
                }}>
                    {isFuture ? (
                        <span style={{
                            fontSize: '11px',
                            color: 'rgba(255,255,255,0.3)',
                            fontWeight: 500,
                        }}>
                            {daysLeft}d left
                        </span>
                    ) : (
                        <span style={{
                            fontSize: '11px',
                            color: 'rgba(255,255,255,0.2)',
                            fontWeight: 500,
                        }}>
                            Happening now
                        </span>
                    )}
                    <span style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        color: 'rgba(255,255,255,0.3)',
                    }}>
                        View <ExternalLink size={10} />
                    </span>
                </div>
            </div>
        </motion.a>
    )
}
