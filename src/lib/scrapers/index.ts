import { Hackathon } from '@/lib/types'
import { scrapeDevpost } from './devpost'
import { scrapeMLH } from './mlh'
import { scrapeDevfolio } from './devfolio'
import { scrapeUnstop } from './unstop'

export interface ScrapeResult {
    hackathons: Hackathon[]
    sources: { name: string; count: number; error?: string }[]
}

export async function scrapeAllHackathons(): Promise<ScrapeResult> {
    const sources: ScrapeResult['sources'] = []

    const results = await Promise.allSettled([
        scrapeDevpost(3),
        scrapeMLH(),
        scrapeDevfolio(),
        scrapeUnstop(3),
    ])

    const sourceNames = ['devpost', 'mlh', 'devfolio', 'unstop']
    const allHackathons: Hackathon[] = []

    results.forEach((result, i) => {
        if (result.status === 'fulfilled') {
            allHackathons.push(...result.value)
            sources.push({ name: sourceNames[i], count: result.value.length })
        } else {
            console.error(`[${sourceNames[i]}] Failed:`, result.reason)
            sources.push({ name: sourceNames[i], count: 0, error: String(result.reason) })
        }
    })

    // Deduplicate by slug — keep the first occurrence (priority: devpost > mlh > devfolio)
    const slugSet = new Set<string>()
    const unique = allHackathons.filter(h => {
        // Normalize slug for dedup
        const key = h.slug.toLowerCase()
        if (slugSet.has(key)) return false
        slugSet.add(key)
        return true
    })

    // Sort by start date (soonest first)
    unique.sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime())

    console.log(`[Scrapers] Total: ${unique.length} hackathons from ${sources.filter(s => s.count > 0).length} sources`)

    return { hackathons: unique, sources }
}
