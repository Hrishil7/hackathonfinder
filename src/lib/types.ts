export interface Hackathon {
    id: string
    name: string
    slug: string
    description: string
    banner_image: string
    mode: 'in-person' | 'online' | 'hybrid'
    venue: string | null
    city: string | null
    state: string | null
    country: string | null
    latitude: number | null
    longitude: number | null
    start_date: string
    end_date: string
    registration_deadline: string
    prize_pool: number | null
    currency: string
    team_size_min: number
    team_size_max: number
    eligibility: string | null
    registration_url: string
    website_url: string | null
    tags: string[]
    source: string
    organizer: string
    required_fields: string[]
    created_at: string
    updated_at: string
    bookmark_count: number
    featured: boolean
}

export interface UserProfile {
    id: string
    google_id: string
    email: string
    avatar_url: string | null
    full_name: string
    phone: string | null
    dob: string | null
    gender: string | null
    city: string | null
    country: string | null
    college: string | null
    degree: string | null
    branch: string | null
    year_of_study: number | null
    graduation_year: number | null
    student_id: string | null
    college_email: string | null
    github: string | null
    linkedin: string | null
    portfolio: string | null
    resume_url: string | null
    skills: string[]
    past_experience: string | null
    created_at: string
    updated_at: string
}

export interface Team {
    id: string
    name: string
    leader_id: string
    created_at: string
}

export interface TeamMember {
    id: string
    team_id: string
    user_id: string | null
    email: string
    name: string
    status: 'pending' | 'accepted' | 'declined'
}

export interface Enrollment {
    id: string
    user_id: string
    hackathon_id: string
    team_id: string | null
    status: 'enrolled' | 'withdrawn'
    submitted_at: string
}

export interface Bookmark {
    id: string
    user_id: string
    hackathon_id: string
    created_at: string
}

export interface TechEvent {
    id: string
    name: string
    slug: string
    description: string
    type: 'buildathon' | 'conference' | 'meetup' | 'summit' | 'workshop' | 'devfest' | 'hackathon'
    organizer: string
    mode: 'in-person' | 'online' | 'hybrid'
    city: string | null
    country: string | null
    start_date: string
    end_date: string
    registration_url: string | null
    website_url: string | null
    tags: string[]
    is_free: boolean
    banner_image: string | null
}
