'use client'

import { useState, useEffect, useCallback } from 'react'

export interface UserProfile {
    fullName: string
    email: string
    phone: string
    dob: string
    gender: string
    city: string
    country: string
    college: string
    degree: string
    branch: string
    yearOfStudy: string
    graduationYear: string
    studentId: string
    collegeEmail: string
    github: string
    linkedin: string
    portfolio: string
    resumeUrl: string
    skills: string[]
    pastExperience: string
}

export interface TeamData {
    name: string
    members: string[]
}

export interface Enrollment {
    hackathonId: string
    hackathonName: string
    hackathonSlug: string
    enrolledAt: string
    status: 'enrolled' | 'withdrawn'
    teamName?: string
}

const DEFAULT_PROFILE: UserProfile = {
    fullName: '',
    email: '',
    phone: '',
    dob: '',
    gender: '',
    city: '',
    country: 'India',
    college: '',
    degree: '',
    branch: '',
    yearOfStudy: '',
    graduationYear: '',
    studentId: '',
    collegeEmail: '',
    github: '',
    linkedin: '',
    portfolio: '',
    resumeUrl: '',
    skills: [],
    pastExperience: '',
}

const PROFILE_KEY = 'hackdiscover_profile'
const TEAMS_KEY = 'hackdiscover_teams'
const ENROLLMENTS_KEY = 'hackdiscover_enrollments'
const BOOKMARKS_KEY = 'hackdiscover_bookmarks'

export function useProfileStore(userId?: string) {
    const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE)
    const [teams, setTeams] = useState<TeamData[]>([])
    const [enrollments, setEnrollments] = useState<Enrollment[]>([])
    const [bookmarks, setBookmarks] = useState<string[]>([])
    const [loaded, setLoaded] = useState(false)

    const userKey = userId || 'anon'

    // Load from localStorage
    useEffect(() => {
        try {
            const savedProfile = localStorage.getItem(`${PROFILE_KEY}_${userKey}`)
            if (savedProfile) setProfile(JSON.parse(savedProfile))

            const savedTeams = localStorage.getItem(`${TEAMS_KEY}_${userKey}`)
            if (savedTeams) setTeams(JSON.parse(savedTeams))

            const savedEnrollments = localStorage.getItem(`${ENROLLMENTS_KEY}_${userKey}`)
            if (savedEnrollments) setEnrollments(JSON.parse(savedEnrollments))

            const savedBookmarks = localStorage.getItem(`${BOOKMARKS_KEY}_${userKey}`)
            if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks))
        } catch (e) {
            console.error('Failed to load profile data:', e)
        }
        setLoaded(true)
    }, [userKey])

    // Save profile
    const saveProfile = useCallback((updated: UserProfile) => {
        setProfile(updated)
        localStorage.setItem(`${PROFILE_KEY}_${userKey}`, JSON.stringify(updated))
    }, [userKey])

    // Update a single field
    const updateField = useCallback((field: keyof UserProfile, value: string | string[]) => {
        setProfile(prev => {
            const updated = { ...prev, [field]: value }
            localStorage.setItem(`${PROFILE_KEY}_${userKey}`, JSON.stringify(updated))
            return updated
        })
    }, [userKey])

    // Save teams
    const saveTeams = useCallback((updated: TeamData[]) => {
        setTeams(updated)
        localStorage.setItem(`${TEAMS_KEY}_${userKey}`, JSON.stringify(updated))
    }, [userKey])

    // Enrollments
    const enroll = useCallback((hackathonId: string, hackathonName: string, hackathonSlug: string, teamName?: string) => {
        setEnrollments(prev => {
            if (prev.some(e => e.hackathonId === hackathonId && e.status === 'enrolled')) return prev
            const updated = [...prev, {
                hackathonId,
                hackathonName,
                hackathonSlug,
                enrolledAt: new Date().toISOString(),
                status: 'enrolled' as const,
                teamName,
            }]
            localStorage.setItem(`${ENROLLMENTS_KEY}_${userKey}`, JSON.stringify(updated))
            return updated
        })
    }, [userKey])

    const isEnrolled = useCallback((hackathonId: string) => {
        return enrollments.some(e => e.hackathonId === hackathonId && e.status === 'enrolled')
    }, [enrollments])

    const withdrawEnrollment = useCallback((hackathonId: string) => {
        setEnrollments(prev => {
            const updated = prev.map(e =>
                e.hackathonId === hackathonId ? { ...e, status: 'withdrawn' as const } : e
            )
            localStorage.setItem(`${ENROLLMENTS_KEY}_${userKey}`, JSON.stringify(updated))
            return updated
        })
    }, [userKey])

    // Bookmarks
    const toggleBookmark = useCallback((hackathonId: string) => {
        setBookmarks(prev => {
            const updated = prev.includes(hackathonId)
                ? prev.filter(id => id !== hackathonId)
                : [...prev, hackathonId]
            localStorage.setItem(`${BOOKMARKS_KEY}_${userKey}`, JSON.stringify(updated))
            return updated
        })
    }, [userKey])

    const isBookmarked = useCallback((hackathonId: string) => {
        return bookmarks.includes(hackathonId)
    }, [bookmarks])

    // Profile completeness mapping for required fields
    const getFieldStatus = useCallback((field: string): 'filled' | 'missing' => {
        switch (field) {
            case 'personal':
                return profile.fullName && profile.phone && profile.city ? 'filled' : 'missing'
            case 'education':
                return profile.college && profile.degree ? 'filled' : 'missing'
            case 'github':
                return profile.github ? 'filled' : 'missing'
            case 'linkedin':
                return profile.linkedin ? 'filled' : 'missing'
            case 'resume':
                return profile.resumeUrl ? 'filled' : 'missing'
            case 'team':
                return teams.length > 0 ? 'filled' : 'missing'
            case 'portfolio':
                return profile.portfolio ? 'filled' : 'missing'
            case 'skills':
                return profile.skills.length > 0 ? 'filled' : 'missing'
            default:
                return 'missing'
        }
    }, [profile, teams])

    const profileCompleteness = useCallback(() => {
        const fields = [
            profile.fullName, profile.phone, profile.city, profile.country,
            profile.college, profile.degree, profile.github
        ]
        const filled = fields.filter(f => f && f.trim()).length
        return Math.round((filled / fields.length) * 100)
    }, [profile])

    return {
        profile,
        teams,
        enrollments,
        bookmarks,
        loaded,
        saveProfile,
        updateField,
        saveTeams,
        enroll,
        isEnrolled,
        withdrawEnrollment,
        toggleBookmark,
        isBookmarked,
        getFieldStatus,
        profileCompleteness,
    }
}
