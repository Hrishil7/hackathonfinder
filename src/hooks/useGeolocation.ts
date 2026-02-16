'use client'

import { useState, useEffect, useCallback } from 'react'
import { normalizeCountry } from '@/lib/utils'

interface GeoLocation {
    latitude: number
    longitude: number
    city: string | null
    state: string | null
    country: string | null
    loading: boolean
    error: string | null
}

export function useGeolocation() {
    const [location, setLocation] = useState<GeoLocation>({
        latitude: 0,
        longitude: 0,
        city: null,
        state: null,
        country: null,
        loading: true,
        error: null,
    })

    const requestLocation = useCallback(() => {
        setLocation(prev => ({ ...prev, loading: true, error: null }))

        // 1. Try IP-based location first (faster, fallback)
        // Use multiple services for reliability
        const tryIpLocation = async () => {
            // Try ip-api.com first (45 req/min, no key needed, HTTP only but fine for dev)
            try {
                const res = await fetch('http://ip-api.com/json/?fields=city,regionName,country')
                if (res.ok) {
                    const data = await res.json()
                    if (data.country) {
                        return { city: data.city, state: data.regionName, country: data.country }
                    }
                }
            } catch { /* try next */ }

            // Fallback: ipapi.co
            try {
                const res = await fetch('https://ipapi.co/json/')
                if (res.ok) {
                    const data = await res.json()
                    if (data.country_name) {
                        return { city: data.city, state: data.region, country: data.country_name }
                    }
                }
            } catch { /* try next */ }

            // Final fallback: default to India
            return { city: null, state: null, country: 'India' }
        }

        tryIpLocation().then(ipData => {
            setLocation(prev => {
                // If we already have precision (city from GPS), don't overwrite
                if (prev.latitude !== 0 && prev.longitude !== 0) return prev

                return {
                    ...prev,
                    city: ipData.city || prev.city,
                    state: ipData.state || prev.state,
                    country: normalizeCountry(ipData.country) || prev.country,
                    loading: false
                }
            })
        })

        // 2. Try GPS
        if (!navigator.geolocation) {
            setLocation(prev => ({ ...prev, loading: false, error: 'Geolocation not supported' }))
            return
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords

                // Reverse geocode to get precise city/state/country
                try {
                    const res = await fetch(
                        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
                    )
                    const data = await res.json()

                    let city: string | null = null
                    let state: string | null = null
                    let country: string | null = null

                    if (data.results?.length > 0) {
                        for (const component of data.results[0].address_components) {
                            if (component.types.includes('locality')) {
                                city = component.long_name
                            }
                            if (component.types.includes('administrative_area_level_1')) {
                                state = component.long_name
                            }
                            if (component.types.includes('country')) {
                                country = component.long_name
                            }
                        }
                    }

                    setLocation({ latitude, longitude, city, state, country: normalizeCountry(country), loading: false, error: null })
                } catch {
                    // Even if geocoding fails, we still have coordinates
                    setLocation(prev => ({ ...prev, latitude, longitude, loading: false, error: null }))
                }
            },
            (err) => {
                // If GPS fails, we rely on the IP data we hopefully already fetched.
                // We only set error if we ALSO failed IP (which is implicit if city/country are still null)
                setLocation(prev => ({
                    ...prev,
                    loading: false,
                    error: prev.country ? null : (err.code === 1 ? 'Location permission denied' : 'Could not get location'),
                }))
            },
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
        )
    }, [])

    useEffect(() => {
        requestLocation()
    }, [requestLocation])

    return { ...location, requestLocation }
}
