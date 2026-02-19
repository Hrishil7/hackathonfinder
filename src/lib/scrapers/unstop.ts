import { Hackathon } from '@/lib/types'

interface UnstopBanner {
    image_url?: string
    filename?: string
    path?: string
}

interface UnstopPrize {
    cash: number | null
    currencyCode: string
    rank: string
}

interface UnstopRegnRequirements {
    start_regn_dt: string | null
    end_regn_dt: string | null
    min_team_size: number | null
    max_team_size: number | null
}

interface UnstopOrganisation {
    name?: string
}

interface UnstopLocation {
    city?: string
    state?: string
    country?: string
}

interface UnstopAddress {
    city?: string
    state?: string
    country?: { name?: string }
}

interface UnstopItem {
    id: number
    title: string
    public_url: string
    seo_url: string | null
    region: string // "offline" | "online"
    start_date: string | null
    end_date: string | null
    registerCount: number
    viewsCount: number
    details: string | null
    banner_mobile: UnstopBanner | null
    logoUrl2: string | null
    thumb: string | null
    organisation: UnstopOrganisation | null
    locations: UnstopLocation[]
    address_with_country_logo: UnstopAddress | null
    prizes: UnstopPrize[]
    tags: { name?: string }[] | string[]
    regnRequirements: UnstopRegnRequirements | null
}

interface UnstopResponse {
    data: {
        data: UnstopItem[]
        total: number
        current_page: number
        last_page: number
    }
}

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
}

function getBannerUrl(item: UnstopItem): string {
    // Prefer proper uploaded banners (higher quality) over lambda-generated ones
    if (item.banner_mobile?.image_url) {
        const url = item.banner_mobile.image_url
        // Lambda-generated PDFs tend to be low quality; prefer logo in that case
        if (url.includes('lambda-pdfs') && item.logoUrl2) {
            return item.logoUrl2
        }
        return url
    }
    if (item.banner_mobile?.path) {
        const path = item.banner_mobile.path
        if (path.includes('lambda-pdfs') && item.logoUrl2) {
            return item.logoUrl2
        }
        return `https://d8it4huxumps7.cloudfront.net/${path}`
    }
    if (item.logoUrl2) return item.logoUrl2
    return ''
}

function getTotalPrize(prizes: UnstopPrize[]): { amount: number | null; currency: string } {
    if (!prizes || prizes.length === 0) return { amount: null, currency: 'INR' }
    let total = 0
    let currency = 'INR'
    for (const p of prizes) {
        if (p.cash) total += p.cash
        if (p.currencyCode) currency = p.currencyCode
    }
    return { amount: total > 0 ? total : null, currency }
}

function stripHtml(html: string | null): string {
    if (!html) return ''
    return html
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 200)
}

function mapItem(item: UnstopItem): Hackathon {
    const banner = getBannerUrl(item)
    const { amount, currency } = getTotalPrize(item.prizes)
    const mode: Hackathon['mode'] = item.region === 'online' ? 'online' : 'in-person'

    // Extract location from address_with_country_logo (structured) or locations array
    const addr = item.address_with_country_logo
    const loc = item.locations?.[0]
    const city = addr?.city || loc?.city || null
    const state = addr?.state || loc?.state || null
    const country = addr?.country?.name || loc?.country || 'India'

    const regn = item.regnRequirements
    const regDeadline = regn?.end_regn_dt || item.start_date || new Date().toISOString()

    const cleanDesc = stripHtml(item.details)
    const orgName = item.organisation?.name || 'Unstop'

    const registrationUrl = item.seo_url || `https://unstop.com/${item.public_url}`

    const tags: string[] = []
    if (item.tags) {
        for (const t of item.tags) {
            if (typeof t === 'string') tags.push(t)
            else if (t && t.name) tags.push(t.name)
        }
    }
    if (tags.length === 0) tags.push('Hackathon')

    return {
        id: `unstop-${item.id}`,
        name: item.title,
        slug: slugify(item.title),
        description: cleanDesc || `Hackathon by ${orgName}. ${item.registerCount} registrations.`,
        banner_image: banner,
        mode,
        venue: orgName,
        city,
        state,
        country,
        latitude: null,
        longitude: null,
        start_date: item.start_date || new Date().toISOString(),
        end_date: item.end_date || new Date().toISOString(),
        registration_deadline: regDeadline,
        prize_pool: amount,
        currency,
        team_size_min: regn?.min_team_size || 1,
        team_size_max: regn?.max_team_size || 5,
        eligibility: 'Open to all',
        registration_url: registrationUrl,
        website_url: registrationUrl,
        tags,
        source: 'unstop',
        organizer: orgName,
        required_fields: ['personal', 'education'],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        bookmark_count: item.registerCount || 0,
        featured: item.viewsCount > 10000,
    }
}

export async function scrapeUnstop(maxPages = 3): Promise<Hackathon[]> {
    const allHackathons: Hackathon[] = []

    for (let page = 1; page <= maxPages; page++) {
        try {
            const url = `https://unstop.com/api/public/opportunity/search-new?opportunity=hackathons&per_page=15&oppstatus=open&page=${page}`
            const res = await fetch(url, {
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
                },
                signal: AbortSignal.timeout(10000),
            })

            if (!res.ok) break

            const data: UnstopResponse = await res.json()
            const items = data?.data?.data
            if (!items || items.length === 0) break

            allHackathons.push(...items.map(mapItem))

            // Stop if we've fetched all pages
            if (page >= data.data.last_page) break
        } catch (err) {
            console.error(`[Unstop] Page ${page} failed:`, err)
            break
        }
    }

    // Filter to future events
    const now = new Date()
    const future = allHackathons.filter(h => new Date(h.end_date) > now)

    console.log(`[Unstop] Scraped ${future.length} hackathons`)
    return future
}
