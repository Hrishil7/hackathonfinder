import * as cheerio from 'cheerio'
import { Hackathon } from '@/lib/types'

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
}

function parseDevfolioDate(dateStr: string): string {
    // Formats: "28/02/26" → "2026-02-28"
    const match = dateStr.match(/(\d{2})\/(\d{2})\/(\d{2,4})/)
    if (match) {
        const [, day, month, year] = match
        const fullYear = year.length === 2 ? 2000 + parseInt(year) : parseInt(year)
        return new Date(fullYear, parseInt(month) - 1, parseInt(day)).toISOString()
    }
    return new Date().toISOString()
}

export async function scrapeDevfolio(): Promise<Hackathon[]> {
    const hackathons: Hackathon[] = []

    try {
        // Devfolio is a client-rendered SPA, so we scrape the open hackathons page
        // which has some server-rendered content with links to hackathon subdomains
        const urls = [
            'https://devfolio.co/hackathons/open',
            'https://devfolio.co/hackathons/upcoming',
        ]

        for (const pageUrl of urls) {
            try {
                const res = await fetch(pageUrl, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                        'Accept': 'text/html,application/xhtml+xml',
                    },
                    signal: AbortSignal.timeout(10000),
                })

                if (!res.ok) continue

                const html = await res.text()
                const $ = cheerio.load(html)

                // Look for __NEXT_DATA__ or similar JSON props embedded in the page
                // Devfolio uses Next.js — data may be in a script tag
                const nextDataScript = $('script#__NEXT_DATA__').html()
                if (nextDataScript) {
                    try {
                        const nextData = JSON.parse(nextDataScript)
                        const pageProps = nextData?.props?.pageProps
                        const hackathonList = pageProps?.hackathons
                            || pageProps?.results
                            || pageProps?.data
                            || []

                        if (Array.isArray(hackathonList)) {
                            for (const h of hackathonList) {
                                const name = h.name || h.title || ''
                                if (!name) continue

                                const slug = h.slug || slugify(name)
                                const href = h.devfolio_url || h.url || `https://${slug}.devfolio.co`

                                hackathons.push({
                                    id: `devfolio-${slug}`,
                                    name,
                                    slug: slugify(name),
                                    description: h.description || h.tagline || `Hackathon on Devfolio`,
                                    banner_image: h.cover_image || h.logo || '',
                                    mode: h.is_online ? 'online' : 'in-person',
                                    venue: h.venue || null,
                                    city: h.city || null,
                                    state: h.state || null,
                                    country: h.country || 'India',
                                    latitude: null,
                                    longitude: null,
                                    start_date: h.starts_at || h.start_date || new Date().toISOString(),
                                    end_date: h.ends_at || h.end_date || new Date().toISOString(),
                                    registration_deadline: h.reg_deadline || h.starts_at || new Date().toISOString(),
                                    prize_pool: h.prize_amount || null,
                                    currency: 'INR',
                                    team_size_min: h.team_min || 1,
                                    team_size_max: h.team_max || 5,
                                    eligibility: h.eligibility || 'Open to all',
                                    registration_url: href,
                                    website_url: href,
                                    tags: h.themes || h.tags || ['Devfolio'],
                                    source: 'devfolio',
                                    organizer: h.organizer_name || 'Devfolio',
                                    required_fields: ['personal'],
                                    created_at: new Date().toISOString(),
                                    updated_at: new Date().toISOString(),
                                    bookmark_count: h.participants_count || 0,
                                    featured: false,
                                })
                            }
                        }
                    } catch {
                        // JSON parse failed, continue to HTML fallback
                    }
                }

                // Fallback: extract subdomain links from HTML
                const processedSlugs = new Set(hackathons.map(h => h.id))

                $('a[href]').each((_, el) => {
                    const href = $(el).attr('href')
                    if (!href) return

                    const subdomainMatch = href.match(/https?:\/\/([a-z0-9-]+)\.devfolio\.co\/?$/)
                    if (!subdomainMatch) return

                    const devfolioSlug = subdomainMatch[1]
                    if (processedSlugs.has(`devfolio-${devfolioSlug}`)) return
                    processedSlugs.add(`devfolio-${devfolioSlug}`)

                    // Try to get text context from the link or its parent
                    const linkText = $(el).text().trim()
                    const name = linkText.length > 2 && linkText.length < 100
                        ? linkText.split('\n')[0].trim()
                        : devfolioSlug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

                    // Try to find date nearby
                    const parentText = $(el).parent().text()
                    const dateMatch = parentText.match(/(\d{2}\/\d{2}\/\d{2,4})/)
                    const startDate = dateMatch ? parseDevfolioDate(dateMatch[1]) : new Date().toISOString()
                    const startD = new Date(startDate)
                    const endDate = new Date(startD.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString()

                    const isOnline = parentText.toLowerCase().includes('online')
                    const mode: Hackathon['mode'] = isOnline ? 'online' : 'in-person'

                    const tags: string[] = ['Devfolio']
                    if (parentText.includes('AI/ML')) tags.push('AI/ML')
                    if (parentText.includes('Blockchain')) tags.push('Blockchain')

                    hackathons.push({
                        id: `devfolio-${devfolioSlug}`,
                        name,
                        slug: slugify(name),
                        description: `Hackathon on Devfolio.`,
                        banner_image: '',
                        mode,
                        venue: null,
                        city: null,
                        state: null,
                        country: 'India',
                        latitude: null,
                        longitude: null,
                        start_date: startDate,
                        end_date: endDate,
                        registration_deadline: startDate,
                        prize_pool: null,
                        currency: 'INR',
                        team_size_min: 1,
                        team_size_max: 5,
                        eligibility: 'Open to all',
                        registration_url: href,
                        website_url: href,
                        tags,
                        source: 'devfolio',
                        organizer: 'Devfolio',
                        required_fields: ['personal'],
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString(),
                        bookmark_count: 0,
                        featured: false,
                    })
                })
            } catch (err) {
                console.error(`[Devfolio] Page ${pageUrl} failed:`, err)
            }
        }

        // Deduplicate by id
        const seen = new Set<string>()
        const unique = hackathons.filter(h => {
            if (seen.has(h.id)) return false
            seen.add(h.id)
            return true
        })

        // Filter future only
        const now = new Date()
        const future = unique.filter(h => new Date(h.end_date) > now)

        console.log(`[Devfolio] Scraped ${future.length} hackathons`)
        return future
    } catch (err) {
        console.error('[Devfolio] Scrape failed:', err)
        return []
    }
}
