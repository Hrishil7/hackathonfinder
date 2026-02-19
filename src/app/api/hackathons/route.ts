import { NextRequest, NextResponse } from 'next/server'
import { scrapeAllHackathons } from '@/lib/scrapers'
import { normalizeCountry } from '@/lib/utils'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { country, mode } = body

        const { hackathons, sources } = await scrapeAllHackathons()

        // Filter by mode if specified
        let filtered = hackathons
        if (mode && mode !== 'all') {
            filtered = filtered.filter(h => h.mode === mode)
        }

        // Filter in-person/hybrid events by country if specified
        if (country) {
            filtered = filtered.filter(h => {
                if (h.mode === 'online') return true // Online events are always visible
                // In-person/hybrid: match country
                return normalizeCountry(h.country) === normalizeCountry(country)
            })
        }

        // Filter out past events
        const now = new Date()
        filtered = filtered.filter(h => {
            const endDate = h.end_date ? new Date(h.end_date) : null
            if (endDate && endDate < now) return false
            return true
        })

        return NextResponse.json({
            hackathons: filtered,
            meta: {
                total: filtered.length,
                sources,
            },
        })
    } catch (error) {
        console.error('Scrape API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch hackathon data', hackathons: [] },
            { status: 500 }
        )
    }
}
