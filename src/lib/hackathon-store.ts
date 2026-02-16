'use client'

import { Hackathon } from '@/lib/types'
import { sampleHackathons } from '@/lib/seed-data'

const STORAGE_KEY = 'hackd_hackathons'

const seedHackathons: Hackathon[] = sampleHackathons.map((h, i) => ({
    ...h,
    id: `seed-${i}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
}))

/**
 * Save hackathons from the API to localStorage so the detail page can find them.
 */
export function saveHackathons(hackathons: Hackathon[]) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(hackathons))
    } catch {
        // localStorage full or unavailable — silently ignore
    }
}

/**
 * Get all available hackathons: API-fetched (from localStorage) merged with seed data.
 */
export function getAllHackathons(): Hackathon[] {
    let stored: Hackathon[] = []
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) stored = JSON.parse(raw)
    } catch {
        // ignore
    }
    // Merge: API hackathons first, then seed hackathons (deduplicate by slug)
    const slugSet = new Set(stored.map(h => h.slug))
    const merged = [...stored, ...seedHackathons.filter(h => !slugSet.has(h.slug))]
    return merged
}

/**
 * Find a single hackathon by slug.
 */
export function findHackathonBySlug(slug: string): Hackathon | undefined {
    return getAllHackathons().find(h => h.slug === slug)
}
