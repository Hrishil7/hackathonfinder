import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { latitude, longitude, city, country, mode } = body

        const userCountry = country || 'India'

        const locationContext = city && country
            ? `The user is located in ${city}, ${country} (lat: ${latitude}, lng: ${longitude}).`
            : country
                ? `The user is in ${country}.`
                : `The user is in India (default).`

        const modeFilter = mode && mode !== 'all'
            ? `Only return hackathons that are "${mode}" mode.`
            : 'Return a mix of in-person, online, and hybrid hackathons.'

        const currentDate = new Date().toISOString().split('T')[0]

        const prompt = `You are a hackathon discovery assistant. ${locationContext}

Today's date is ${currentDate}. Find and return REAL, ACTUAL hackathons that are UPCOMING or CURRENTLY HAPPENING.

CRITICAL LOCATION RULES:
- For in-person and hybrid hackathons: Return ONLY hackathons happening in ${userCountry}. Do NOT include hackathons from other countries.
- For online hackathons: Prefer ones hosted by organizations in ${userCountry}, but also include major global online hackathons.
- NEVER return hackathons whose end_date or registration_deadline is before ${currentDate}. Only return events with future dates.

${modeFilter}

IMPORTANT: Return ONLY real hackathons that actually exist and are CURRENTLY OPEN FOR REGISTRATION. Include hackathons from platforms like:
- Devpost (devpost.com)
- MLH (mlh.io)
- Devfolio (devfolio.co)
- Unstop (unstop.com)
- HackerEarth (hackerearth.com)
- ETHGlobal (ethglobal.com)
- Any other legitimate hackathon platforms

Return EXACTLY this JSON format with no additional text, no markdown formatting, just the raw JSON array:

[
  {
    "name": "Hackathon Name",
    "slug": "hackathon-name-lowercase-with-dashes",
    "description": "2-3 sentence description of the hackathon",
    "banner_image": "The ACTUAL cover/banner image URL from the hackathon's page. If you cannot find the real image, set to null.",
    "mode": "in-person" | "online" | "hybrid",
    "venue": "Venue name or null for online",
    "city": "City name or null for online",
    "state": "State or null",
    "country": "${userCountry}" for in-person events | "Country name" for online,
    "latitude": number or null,
    "longitude": number or null,
    "start_date": "YYYY-MM-DDTHH:mm:ssZ (MUST be after ${currentDate})",
    "end_date": "YYYY-MM-DDTHH:mm:ssZ (MUST be after ${currentDate})",
    "registration_deadline": "YYYY-MM-DDTHH:mm:ssZ (MUST be after ${currentDate})",
    "prize_pool": number_in_usd_or_inr,
    "currency": "${userCountry === 'India' ? 'INR' : 'USD'}",
    "team_size_min": number,
    "team_size_max": number,
    "eligibility": "Who can participate",
    "registration_url": "https://actual-registration-link.com",
    "website_url": "https://actual-website.com",
    "tags": ["AI", "Web3", "Cloud", etc],
    "source": "devpost" | "mlh" | "devfolio" | "unstop" | "other",
    "organizer": "Organizer Name",
    "required_fields": ["personal", "education", "github", "team", "resume", "linkedin"],
    "bookmark_count": estimated_number,
    "featured": true_if_major_hackathon
  }
]

CRITICAL: 
1. For banner_image: Use the ACTUAL image URL from the event page. Do NOT use Unsplash or stock photos. Set to null if unknown.
2. ALL dates (start_date, end_date, registration_deadline) MUST be in the future (after ${currentDate}).
3. In-person events MUST be in ${userCountry} ONLY.
4. Only return events that are OPEN for registration RIGHT NOW.

Return between 10-20 hackathons.
RETURN ONLY THE JSON ARRAY, NO OTHER TEXT.`

        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
        const result = await model.generateContent(prompt)
        const response = result.response
        const text = response.text()

        // Parse the JSON from the response
        let hackathons
        try {
            const jsonMatch = text.match(/\[[\s\S]*\]/)
            if (jsonMatch) {
                hackathons = JSON.parse(jsonMatch[0])
            } else {
                hackathons = JSON.parse(text)
            }
        } catch (parseError) {
            console.error('Failed to parse Gemini response:', text)
            return NextResponse.json(
                { error: 'Failed to parse hackathon data', raw: text },
                { status: 500 }
            )
        }

        const now = new Date()

        // Post-process: filter out any events that have already ended or whose registration is closed
        const validHackathons = hackathons.filter((h: Record<string, unknown>) => {
            const endDate = h.end_date ? new Date(h.end_date as string) : null
            const regDeadline = h.registration_deadline ? new Date(h.registration_deadline as string) : null
            // Keep only if end_date is in the future
            if (endDate && endDate < now) return false
            // Keep only if registration is still open
            if (regDeadline && regDeadline < now) return false
            return true
        })

        // Add IDs and timestamps
        const enrichedHackathons = validHackathons.map((h: Record<string, unknown>, i: number) => ({
            ...h,
            id: `gemini-${Date.now()}-${i}`,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        }))

        return NextResponse.json({ hackathons: enrichedHackathons })
    } catch (error) {
        console.error('Gemini API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch hackathon data' },
            { status: 500 }
        )
    }
}
