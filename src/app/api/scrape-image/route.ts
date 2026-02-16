import { NextRequest, NextResponse } from 'next/server'

// In-memory cache to avoid re-scraping the same URL
const imageCache = new Map<string, string | null>()

export async function POST(request: NextRequest) {
    try {
        const { url } = await request.json()

        if (!url) {
            return NextResponse.json({ error: 'URL is required' }, { status: 400 })
        }

        // Check cache first
        if (imageCache.has(url)) {
            return NextResponse.json({ image: imageCache.get(url) })
        }

        // Fetch the page HTML
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 8000) // 8s timeout

        let html: string
        try {
            const res = await fetch(url, {
                signal: controller.signal,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                },
            })
            clearTimeout(timeout)

            if (!res.ok) {
                imageCache.set(url, null)
                return NextResponse.json({ image: null })
            }

            html = await res.text()
        } catch {
            clearTimeout(timeout)
            imageCache.set(url, null)
            return NextResponse.json({ image: null })
        }

        // Extract image URL from meta tags (in priority order)
        let imageUrl: string | null = null

        // 1. og:image (most reliable)
        const ogMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i)
            || html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i)
        if (ogMatch) imageUrl = ogMatch[1]

        // 2. twitter:image
        if (!imageUrl) {
            const twitterMatch = html.match(/<meta[^>]*name=["']twitter:image["'][^>]*content=["']([^"']+)["']/i)
                || html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']twitter:image["']/i)
            if (twitterMatch) imageUrl = twitterMatch[1]
        }

        // 3. meta image
        if (!imageUrl) {
            const metaMatch = html.match(/<meta[^>]*name=["']image["'][^>]*content=["']([^"']+)["']/i)
                || html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']image["']/i)
            if (metaMatch) imageUrl = metaMatch[1]
        }

        // 4. First large image in page (look for common banner patterns)
        if (!imageUrl) {
            const imgMatches = html.match(/<img[^>]*src=["']([^"']+)["'][^>]*/gi)
            if (imgMatches) {
                for (const img of imgMatches.slice(0, 10)) {
                    const srcMatch = img.match(/src=["']([^"']+)["']/)
                    if (srcMatch) {
                        const src = srcMatch[1]
                        // Skip tiny icons, tracking pixels, logos
                        if (src.includes('logo') || src.includes('icon') || src.includes('favicon')
                            || src.includes('1x1') || src.includes('pixel')
                            || src.endsWith('.svg') || src.endsWith('.ico')) continue
                        // Look for banner/cover/hero patterns
                        if (src.includes('banner') || src.includes('cover') || src.includes('hero')
                            || src.includes('header') || src.includes('event')
                            || /\.(jpg|jpeg|png|webp)/i.test(src)) {
                            imageUrl = src
                            break
                        }
                    }
                }
            }
        }

        // Make relative URLs absolute
        if (imageUrl && !imageUrl.startsWith('http')) {
            try {
                const base = new URL(url)
                imageUrl = new URL(imageUrl, base.origin).toString()
            } catch {
                imageUrl = null
            }
        }

        // Validate: make sure the image URL is reachable (quick HEAD check)
        if (imageUrl) {
            try {
                const check = await fetch(imageUrl, { method: 'HEAD', signal: AbortSignal.timeout(3000) })
                const contentType = check.headers.get('content-type') || ''
                if (!check.ok || !contentType.includes('image')) {
                    imageUrl = null
                }
            } catch {
                // If HEAD fails, still try to use it — browser might load it fine
            }
        }

        imageCache.set(url, imageUrl)
        return NextResponse.json({ image: imageUrl })
    } catch {
        return NextResponse.json({ image: null })
    }
}
