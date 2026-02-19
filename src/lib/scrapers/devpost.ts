import { Hackathon } from '@/lib/types'

interface DevpostHackathon {
    id: number
    title: string
    displayed_location: { icon: string; location: string }
    open_state: string
    thumbnail_url: string | null
    url: string
    time_left_to_submission: string
    submission_period_dates: string
    themes: { id: number; name: string }[]
    prize_amount: string | null
    registrations_count: number
    featured: boolean
    organization_name: string
    invite_only: boolean
}

interface DevpostResponse {
    hackathons: DevpostHackathon[]
    meta: { total_count: number; per_page: number }
}

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
}

function parsePrizeAmount(prizeHtml: string | null): { amount: number | null; currency: string } {
    if (!prizeHtml) return { amount: null, currency: 'USD' }
    // Format: "$<span data-currency-value>40,000</span>" or "€..." or "₹..."
    const match = prizeHtml.match(/([₹$€£]).*?>([\d,]+)</)
    if (!match) return { amount: null, currency: 'USD' }

    const symbol = match[1]
    const amount = parseInt(match[2].replace(/,/g, ''), 10)
    const currencyMap: Record<string, string> = { '$': 'USD', '€': 'EUR', '£': 'GBP', '₹': 'INR' }
    return { amount: isNaN(amount) ? null : amount, currency: currencyMap[symbol] || 'USD' }
}

function parseDateRange(dateStr: string): { start: string; end: string } {
    // Formats: "Feb 02 - Mar 16, 2026" or "Feb 03 - 20, 2026" or "Dec 05, 2025 - Feb 28, 2026"
    const now = new Date()
    const currentYear = now.getFullYear()

    try {
        // Case: "Dec 05, 2025 - Feb 28, 2026"
        const fullMatch = dateStr.match(/(\w+ \d+,?\s*\d{4})\s*-\s*(\w+ \d+,?\s*\d{4})/)
        if (fullMatch) {
            return {
                start: new Date(fullMatch[1]).toISOString(),
                end: new Date(fullMatch[2]).toISOString(),
            }
        }

        // Case: "Feb 02 - Mar 16, 2026"
        const crossMonthMatch = dateStr.match(/(\w+) (\d+)\s*-\s*(\w+) (\d+),?\s*(\d{4})/)
        if (crossMonthMatch) {
            const [, m1, d1, m2, d2, year] = crossMonthMatch
            return {
                start: new Date(`${m1} ${d1}, ${year}`).toISOString(),
                end: new Date(`${m2} ${d2}, ${year}`).toISOString(),
            }
        }

        // Case: "Feb 03 - 20, 2026"
        const sameMonthMatch = dateStr.match(/(\w+) (\d+)\s*-\s*(\d+),?\s*(\d{4})/)
        if (sameMonthMatch) {
            const [, month, d1, d2, year] = sameMonthMatch
            return {
                start: new Date(`${month} ${d1}, ${year}`).toISOString(),
                end: new Date(`${month} ${d2}, ${year}`).toISOString(),
            }
        }
    } catch {
        // Fall through
    }

    // Fallback
    return {
        start: new Date(currentYear, now.getMonth(), now.getDate()).toISOString(),
        end: new Date(currentYear, now.getMonth() + 1, now.getDate()).toISOString(),
    }
}

function parseLocation(loc: string): { mode: Hackathon['mode']; city: string | null; country: string | null } {
    if (loc === 'Online' || loc.toLowerCase().includes('online only')) {
        return { mode: 'online', city: null, country: null }
    }

    // "San Jose Convention Center + Online" → hybrid
    if (loc.toLowerCase().includes('+ online') || loc.toLowerCase().includes('online')) {
        const cleaned = loc.replace(/\+?\s*online/i, '').trim().replace(/,\s*$/, '')
        const parts = cleaned.split(',').map(s => s.trim())
        return {
            mode: 'hybrid',
            city: parts[0] || null,
            country: parts[parts.length - 1] || null,
        }
    }

    const parts = loc.split(',').map(s => s.trim())
    return {
        mode: 'in-person',
        city: parts[0] || null,
        country: parts[parts.length - 1] || null,
    }
}

function mapToHackathon(dp: DevpostHackathon): Hackathon {
    const { amount, currency } = parsePrizeAmount(dp.prize_amount)
    const { start, end } = parseDateRange(dp.submission_period_dates)
    const { mode, city, country } = parseLocation(dp.displayed_location.location)
    const thumbnailUrl = dp.thumbnail_url
        ? (dp.thumbnail_url.startsWith('//') ? `https:${dp.thumbnail_url}` : dp.thumbnail_url)
        : null

    return {
        id: `devpost-${dp.id}`,
        name: dp.title,
        slug: slugify(dp.title),
        description: `${dp.title} hosted by ${dp.organization_name}. ${dp.registrations_count.toLocaleString()} registrations. ${dp.time_left_to_submission}.`,
        banner_image: thumbnailUrl || '',
        mode,
        venue: null,
        city,
        state: null,
        country,
        latitude: null,
        longitude: null,
        start_date: start,
        end_date: end,
        registration_deadline: end, // Devpost submission deadline = end date
        prize_pool: amount,
        currency,
        team_size_min: 1,
        team_size_max: 5,
        eligibility: dp.invite_only ? 'Invite only' : 'Open to all',
        registration_url: dp.url,
        website_url: dp.url,
        tags: dp.themes.map(t => t.name),
        source: 'devpost',
        organizer: dp.organization_name,
        required_fields: ['personal'],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        bookmark_count: dp.registrations_count,
        featured: dp.featured,
    }
}

export async function scrapeDevpost(maxPages = 3): Promise<Hackathon[]> {
    const allHackathons: Hackathon[] = []

    for (let page = 1; page <= maxPages; page++) {
        try {
            const url = `https://devpost.com/api/hackathons?status[]=upcoming&status[]=open&page=${page}`
            const res = await fetch(url, {
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
                },
                signal: AbortSignal.timeout(10000),
            })

            if (!res.ok) break

            const data: DevpostResponse = await res.json()
            if (!data.hackathons || data.hackathons.length === 0) break

            allHackathons.push(...data.hackathons.map(mapToHackathon))

            // Stop if we've fetched all
            if (allHackathons.length >= data.meta.total_count) break
        } catch (err) {
            console.error(`Devpost page ${page} failed:`, err)
            break
        }
    }

    console.log(`[Devpost] Scraped ${allHackathons.length} hackathons`)
    return allHackathons
}
