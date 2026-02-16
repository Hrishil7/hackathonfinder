export function cn(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ')
}

export function normalizeCountry(country: string | null): string | null {
    if (!country) return null
    const lower = country.toLowerCase().trim()

    if (lower === 'usa' || lower === 'united states' || lower === 'us' || lower === 'united states of america') {
        return 'United States'
    }

    if (lower === 'uk' || lower === 'united kingdom' || lower === 'great britain') {
        return 'United Kingdom'
    }

    if (lower === 'uae' || lower === 'united arab emirates') {
        return 'United Arab Emirates'
    }

    // Capitalize first letter of each word for consistency
    return lower.replace(/\b\w/g, l => l.toUpperCase())
}
