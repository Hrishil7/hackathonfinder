import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { country, category } = body

        const currentDate = new Date().toISOString().split('T')[0]

        let prompt = ''

        if (category === 'buildathons') {
            prompt = `You are a tech event discovery assistant.

Today's date is ${currentDate}. Find and return REAL, ACTUAL buildathons and participatory tech events (NOT regular hackathons) that are upcoming or currently happening. Include:
1. Buildathons (code-building competitions longer than typical hackathons)
2. Code jams and coding competitions
3. Open source contribution events (like Hacktoberfest)
4. Game jams
5. Design-a-thons
6. Startup weekends and product build events
7. Bug bounties and security challenges

Return a mix of global online events and events near ${country || 'India'}.

Return EXACTLY this JSON format with no additional text, no markdown formatting, just the raw JSON array:

[
  {
    "name": "Event Name",
    "slug": "event-name-lowercase-with-dashes",
    "description": "1-2 sentence description",
    "type": "buildathon" | "workshop" | "hackathon",
    "organizer": "Organization Name",
    "mode": "in-person" | "online" | "hybrid",
    "city": "City or null",
    "country": "Country or null",
    "start_date": "YYYY-MM-DDTHH:mm:ssZ",
    "end_date": "YYYY-MM-DDTHH:mm:ssZ",
    "registration_url": "https://actual-url.com",
    "website_url": "https://actual-url.com",
    "tags": ["Open Source", "Web Dev", etc],
    "is_free": true | false,
    "banner_image": null
  }
]

Return 10-15 events. Make sure all dates are in the future (after ${currentDate}).
RETURN ONLY THE JSON ARRAY, NO OTHER TEXT.`
        } else if (category === 'tech-events') {
            prompt = `You are a tech event discovery assistant.

Today's date is ${currentDate}. Find and return REAL, ACTUAL tech events, conferences, summits, and developer events happening in or relevant to ${country || 'India'}. Include events by major tech companies and communities:
1. Google events (Google I/O, DevFest, Cloud Next, Google for Startups)
2. Microsoft events (Build, Ignite, .NET Conf)
3. Apple events (WWDC)
4. AWS events (re:Invent, Summits)
5. Meta events (Connect)
6. Community events (PyCon, JSConf, RustConf, ReactConf)
7. Local tech meetups and developer conferences in ${country || 'India'}
8. Startup and VC demo days

Focus on events in or streaming to ${country || 'India'}.

Return EXACTLY this JSON format with no additional text, no markdown formatting, just the raw JSON array:

[
  {
    "name": "Event Name",
    "slug": "event-name-lowercase-with-dashes",
    "description": "1-2 sentence description",
    "type": "conference" | "summit" | "meetup" | "devfest" | "workshop",
    "organizer": "Organization Name",
    "mode": "in-person" | "online" | "hybrid",
    "city": "City or null",
    "country": "Country or null",
    "start_date": "YYYY-MM-DDTHH:mm:ssZ",
    "end_date": "YYYY-MM-DDTHH:mm:ssZ",
    "registration_url": "https://actual-url.com",
    "website_url": "https://actual-url.com",
    "tags": ["Google", "Cloud", "AI", etc],
    "is_free": true | false,
    "banner_image": null
  }
]

Return 10-15 events. Make sure all dates are in the future (after ${currentDate}).
RETURN ONLY THE JSON ARRAY, NO OTHER TEXT.`
        } else {
            return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
        const result = await model.generateContent(prompt)
        const response = result.response
        const text = response.text()

        let events
        try {
            const jsonMatch = text.match(/\[[\s\S]*\]/)
            if (jsonMatch) {
                events = JSON.parse(jsonMatch[0])
            } else {
                events = JSON.parse(text)
            }
        } catch {
            console.error('Failed to parse Gemini response:', text)
            return NextResponse.json(
                { error: 'Failed to parse event data' },
                { status: 500 }
            )
        }

        const enrichedEvents = events.map((e: Record<string, unknown>, i: number) => ({
            ...e,
            id: `event-${Date.now()}-${i}`,
        }))

        return NextResponse.json({ events: enrichedEvents })
    } catch (error) {
        console.error('Events API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch events' },
            { status: 500 }
        )
    }
}
