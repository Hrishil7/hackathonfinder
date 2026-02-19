import * as cheerio from 'cheerio'
import { Hackathon } from '@/lib/types'

interface MLHEvent {
    id: string
    slug: string
    name: string
    status: string
    starts_at: string
    ends_at: string
    date_range: string
    url: string
    location: string
    format_type: string // "digital" | "in_person" | "hybrid"
    background_url: string | null
    logo_url: string | null
    website_url: string
    region: string | null
    venue_address: string | null
    custom_fields: Record<string, unknown>
}

interface MLHPageData {
    component: string
    props: {
        upcoming_events: MLHEvent[]
        past_events: MLHEvent[]
        series_name: string
    }
}

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
}

function parseLocation(loc: string): { city: string | null; state: string | null; country: string | null } {
    if (!loc || loc.toLowerCase().includes('everywhere') || loc.toLowerCase().includes('worldwide')) {
        return { city: null, state: null, country: null }
    }
    const parts = loc.split(',').map(s => s.trim())
    if (parts.length >= 2) {
        return { city: parts[0], state: parts[1], country: parts.length > 2 ? parts[2] : null }
    }
    return { city: parts[0], state: null, country: null }
}

function mapMode(formatType: string): Hackathon['mode'] {
    switch (formatType) {
        case 'digital': return 'online'
        case 'in_person': return 'in-person'
        case 'hybrid': return 'hybrid'
        default: return 'in-person'
    }
}

function mapEvent(event: MLHEvent): Hackathon {
    const { city, state, country } = parseLocation(event.location)
    const mode = mapMode(event.format_type)
    const websiteUrl = event.website_url?.startsWith('http')
        ? event.website_url
        : `https://mlh.io${event.url}`

    return {
        id: `mlh-${event.id}`,
        name: event.name,
        slug: slugify(event.name),
        description: `MLH ${event.date_range} event${city ? ` in ${city}` : ''}. ${event.format_type === 'digital' ? 'Online' : 'In-person'} hackathon.`,
        banner_image: event.background_url || event.logo_url || '',
        mode,
        venue: event.venue_address || null,
        city,
        state,
        country,
        latitude: null,
        longitude: null,
        start_date: event.starts_at,
        end_date: event.ends_at,
        registration_deadline: event.starts_at,
        prize_pool: null,
        currency: 'USD',
        team_size_min: 1,
        team_size_max: 4,
        eligibility: 'College students',
        registration_url: websiteUrl,
        website_url: websiteUrl,
        tags: ['MLH', 'Collegiate'],
        source: 'mlh',
        organizer: 'Major League Hacking',
        required_fields: ['personal', 'education'],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        bookmark_count: 0,
        featured: false,
    }
}

export async function scrapeMLH(): Promise<Hackathon[]> {
    try {
        const url = 'https://mlh.io/seasons/2026/events'
        const res = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
            },
            signal: AbortSignal.timeout(10000),
        })

        if (!res.ok) {
            console.error(`[MLH] HTTP ${res.status}`)
            return []
        }

        const html = await res.text()
        if (!html || html.length < 100) {
            console.error('[MLH] Empty response')
            return []
        }

        // MLH uses Inertia.js — event data is embedded as JSON in data-page attribute
        const $ = cheerio.load(html)
        const dataPage = $('#app').attr('data-page')
        if (!dataPage) {
            console.error('[MLH] No data-page attribute found')
            return []
        }

        const pageData: MLHPageData = JSON.parse(dataPage)
        const upcomingEvents = pageData.props?.upcoming_events || []

        if (upcomingEvents.length === 0) {
            console.error('[MLH] No upcoming events in data')
            return []
        }

        // Filter to only future events
        const now = new Date()
        const hackathons = upcomingEvents
            .filter(event => new Date(event.ends_at) > now)
            .map(mapEvent)

        console.log(`[MLH] Scraped ${hackathons.length} hackathons`)
        return hackathons
    } catch (err) {
        console.error('[MLH] Scrape failed:', err)
        return []
    }
}
