'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ArrowLeft, Check, Search, X } from 'lucide-react'
import { UserProfile } from '@/hooks/useProfileStore'
import { searchColleges, searchDegrees, SKILLS, CollegeOption, DegreeOption } from '@/lib/profile-data'

interface OnboardingWizardProps {
    profile: UserProfile
    onUpdateField: (field: keyof UserProfile, value: string | string[]) => void
    onComplete: () => void
    userEmail?: string
    userName?: string
    avatarUrl?: string
}

const STEPS = [
    { id: 'welcome', title: 'Welcome', num: '01' },
    { id: 'about', title: 'About', num: '02' },
    { id: 'education', title: 'Education', num: '03' },
    { id: 'skills', title: 'Skills', num: '04' },
    { id: 'links', title: 'Links', num: '05' },
    { id: 'done', title: 'Done', num: '06' },
]

const SKILL_CATEGORIES = ['All', 'Frontend', 'Backend', 'AI/ML', 'DevOps', 'Data', 'Mobile', 'Design', 'Blockchain', 'Other']

export default function OnboardingWizard({ profile, onUpdateField, onComplete, userEmail, userName, avatarUrl }: OnboardingWizardProps) {
    const [step, setStep] = useState(0)
    const [collegeQuery, setCollegeQuery] = useState(profile.college || '')
    const [collegeSuggestions, setCollegeSuggestions] = useState<CollegeOption[]>([])
    const [degreeQuery, setDegreeQuery] = useState(profile.degree || '')
    const [degreeSuggestions, setDegreeSuggestions] = useState<DegreeOption[]>([])
    const [skillSearch, setSkillSearch] = useState('')
    const [skillCategory, setSkillCategory] = useState('All')

    useEffect(() => {
        if (userName && !profile.fullName) onUpdateField('fullName', userName)
        if (userEmail && !profile.email) onUpdateField('email', userEmail)
    }, [])

    const canProceed = useCallback(() => {
        switch (step) {
            case 0: return true
            case 1: return !!profile.fullName
            case 2: return !!profile.college
            case 3: return true
            case 4: return true
            default: return true
        }
    }, [step, profile])

    const next = () => { if (canProceed() && step < STEPS.length - 1) setStep(s => s + 1) }
    const prev = () => { if (step > 0) setStep(s => s - 1) }
    const progress = Math.round((step / (STEPS.length - 1)) * 100)

    const handleCollegeSearch = (q: string) => {
        setCollegeQuery(q)
        setCollegeSuggestions(searchColleges(q))
    }

    const selectCollege = (c: CollegeOption) => {
        const val = `${c.name} — ${c.campus}`
        setCollegeQuery(val)
        onUpdateField('college', val)
        setCollegeSuggestions([])
    }

    const handleDegreeSearch = (q: string) => {
        setDegreeQuery(q)
        setDegreeSuggestions(searchDegrees(q))
    }

    const selectDegree = (d: DegreeOption) => {
        const val = `${d.degree} in ${d.specialization}`
        setDegreeQuery(val)
        onUpdateField('degree', val)
        onUpdateField('branch', d.specialization)
        setDegreeSuggestions([])
    }

    const toggleSkill = (skill: string) => {
        const current = profile.skills || []
        if (current.includes(skill)) {
            onUpdateField('skills', current.filter(s => s !== skill))
        } else {
            onUpdateField('skills', [...current, skill])
        }
    }

    const filteredSkills = SKILLS.filter(s => {
        if (skillCategory !== 'All' && s.category !== skillCategory) return false
        if (skillSearch && !s.name.toLowerCase().includes(skillSearch.toLowerCase())) return false
        return true
    })

    const slideVariants = {
        enter: { opacity: 0, x: 60 },
        center: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -60 },
    }

    const inputStyle: React.CSSProperties = {
        width: '100%', padding: '12px 16px', background: 'transparent',
        border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
        color: '#fff', fontSize: '14px', outline: 'none',
        transition: 'border-color 0.2s ease',
    }

    const labelStyle: React.CSSProperties = {
        display: 'block', fontSize: '11px', fontWeight: 500,
        color: 'rgba(255,255,255,0.35)', marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '0.1em',
    }

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 500,
            background: '#000', display: 'flex', flexDirection: 'column',
        }}>
            {/* Top bar */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)',
            }}>
                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Step {step + 1} of {STEPS.length}
                </span>

                {/* Progress */}
                <div style={{ flex: 1, margin: '0 24px', height: '2px', background: 'rgba(255,255,255,0.06)', borderRadius: '1px' }}>
                    <motion.div
                        style={{ height: '100%', background: '#fff', borderRadius: '1px' }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                    />
                </div>

                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>
                    {progress}%
                </span>
            </div>

            {/* Step indicators */}
            <div style={{
                display: 'flex', justifyContent: 'center', gap: '32px',
                padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.04)',
            }}>
                {STEPS.map((s, i) => (
                    <div key={s.id} style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                        opacity: i <= step ? 1 : 0.2,
                        transition: 'opacity 0.3s ease',
                    }}>
                        <div style={{
                            width: '28px', height: '28px', borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '10px', fontWeight: 600,
                            background: i < step ? '#fff' : i === step ? 'transparent' : 'transparent',
                            color: i < step ? '#000' : '#fff',
                            border: i === step ? '1.5px solid rgba(255,255,255,0.4)' : i < step ? 'none' : '1px solid rgba(255,255,255,0.1)',
                            transition: 'all 0.3s ease',
                        }}>
                            {i < step ? <Check size={12} /> : s.num}
                        </div>
                        <span style={{
                            fontSize: '10px', color: i === step ? '#fff' : 'rgba(255,255,255,0.3)',
                            fontWeight: i === step ? 600 : 400,
                            letterSpacing: '0.02em',
                        }}>
                            {s.title}
                        </span>
                    </div>
                ))}
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                        style={{ width: '100%', maxWidth: '480px', padding: '0 24px' }}
                    >
                        {/* Step 0: Welcome */}
                        {step === 0 && (
                            <div style={{ textAlign: 'center' }}>
                                {avatarUrl && (
                                    <motion.img
                                        src={avatarUrl}
                                        alt=""
                                        style={{
                                            width: '64px', height: '64px', borderRadius: '50%',
                                            border: '2px solid rgba(255,255,255,0.1)', marginBottom: '24px',
                                        }}
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                    />
                                )}
                                <motion.h1
                                    style={{ fontSize: '34px', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '12px' }}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                >
                                    {userName ? `Hey, ${userName.split(' ')[0]}` : 'Welcome'}
                                </motion.h1>
                                <motion.p
                                    style={{ color: 'rgba(255,255,255,0.4)', fontSize: '15px', lineHeight: 1.7, maxWidth: '360px', margin: '0 auto' }}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.3 }}
                                >
                                    Set up your profile in under 2 minutes.<br />
                                    Enroll in any hackathon with one click after this.
                                </motion.p>
                            </div>
                        )}

                        {/* Step 1: About */}
                        {step === 1 && (
                            <div>
                                <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '8px' }}>
                                    About you
                                </h2>
                                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', marginBottom: '28px' }}>
                                    Basic details
                                </p>

                                <div style={{
                                    display: 'flex', flexDirection: 'column', gap: '16px',
                                    padding: '20px', border: '1px solid rgba(255,255,255,0.06)',
                                    borderRadius: '14px',
                                }}>
                                    <div>
                                        <label style={labelStyle}>Full Name *</label>
                                        <input style={inputStyle} value={profile.fullName} onChange={e => onUpdateField('fullName', e.target.value)} placeholder="Your name" />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div>
                                            <label style={labelStyle}>Phone</label>
                                            <input style={inputStyle} value={profile.phone} onChange={e => onUpdateField('phone', e.target.value)} placeholder="+91..." />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>Date of Birth</label>
                                            <input type="date" style={inputStyle} value={profile.dob} onChange={e => onUpdateField('dob', e.target.value)} />
                                        </div>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div>
                                            <label style={labelStyle}>Country</label>
                                            <input style={inputStyle} value={profile.country} onChange={e => onUpdateField('country', e.target.value)} placeholder="India" />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>City</label>
                                            <input style={inputStyle} value={profile.city} onChange={e => onUpdateField('city', e.target.value)} placeholder="Mumbai" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Education */}
                        {step === 2 && (
                            <div>
                                <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '8px' }}>
                                    Education
                                </h2>
                                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', marginBottom: '28px' }}>
                                    Start typing to search
                                </p>

                                <div style={{
                                    display: 'flex', flexDirection: 'column', gap: '16px',
                                    padding: '20px', border: '1px solid rgba(255,255,255,0.06)',
                                    borderRadius: '14px',
                                }}>
                                    {/* College */}
                                    <div style={{ position: 'relative' }}>
                                        <label style={labelStyle}>College / University *</label>
                                        <input
                                            style={inputStyle}
                                            value={collegeQuery}
                                            onChange={e => handleCollegeSearch(e.target.value)}
                                            placeholder="Search colleges..."
                                        />
                                        {collegeSuggestions.length > 0 && (
                                            <div style={{
                                                position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10,
                                                background: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '10px', marginTop: '4px', overflow: 'hidden',
                                                maxHeight: '200px', overflowY: 'auto',
                                            }}>
                                                {collegeSuggestions.map((c, i) => (
                                                    <button
                                                        key={i}
                                                        onClick={() => selectCollege(c)}
                                                        style={{
                                                            width: '100%', padding: '10px 14px', textAlign: 'left',
                                                            background: 'transparent', border: 'none', color: '#fff',
                                                            cursor: 'pointer', fontSize: '13px',
                                                            borderBottom: i < collegeSuggestions.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                                                        }}
                                                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                                                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                                                    >
                                                        <span style={{ fontWeight: 500 }}>{c.name}</span>
                                                        <span style={{ color: 'rgba(255,255,255,0.3)', marginLeft: '6px' }}>— {c.campus}</span>
                                                        <span style={{
                                                            float: 'right', fontSize: '10px',
                                                            color: 'rgba(255,255,255,0.25)',
                                                            border: '1px solid rgba(255,255,255,0.08)',
                                                            padding: '1px 6px', borderRadius: '4px',
                                                        }}>{c.type}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Degree */}
                                    <div style={{ position: 'relative' }}>
                                        <label style={labelStyle}>Degree & Specialization</label>
                                        <input
                                            style={inputStyle}
                                            value={degreeQuery}
                                            onChange={e => handleDegreeSearch(e.target.value)}
                                            placeholder="Search... e.g. B.Tech CS, BBA Finance"
                                        />
                                        {degreeSuggestions.length > 0 && (
                                            <div style={{
                                                position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10,
                                                background: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '10px', marginTop: '4px', overflow: 'hidden',
                                                maxHeight: '200px', overflowY: 'auto',
                                            }}>
                                                {degreeSuggestions.map((d, i) => (
                                                    <button
                                                        key={i}
                                                        onClick={() => selectDegree(d)}
                                                        style={{
                                                            width: '100%', padding: '10px 14px', textAlign: 'left',
                                                            background: 'transparent', border: 'none', color: '#fff',
                                                            cursor: 'pointer', fontSize: '13px',
                                                            borderBottom: i < degreeSuggestions.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                                                        }}
                                                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                                                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                                                    >
                                                        <span style={{ fontWeight: 500 }}>{d.degree}</span>
                                                        <span style={{ color: 'rgba(255,255,255,0.3)', marginLeft: '4px' }}>in {d.specialization}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div>
                                            <label style={labelStyle}>Year of Study</label>
                                            <select
                                                style={{ ...inputStyle, appearance: 'auto' as React.CSSProperties['appearance'] }}
                                                value={profile.yearOfStudy}
                                                onChange={e => onUpdateField('yearOfStudy', e.target.value)}
                                            >
                                                <option value="">Select</option>
                                                {['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', 'Graduate'].map(y => (
                                                    <option key={y} value={y}>{y}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label style={labelStyle}>Graduation Year</label>
                                            <input style={inputStyle} type="number" value={profile.graduationYear} onChange={e => onUpdateField('graduationYear', e.target.value)} placeholder="2027" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Skills */}
                        {step === 3 && (
                            <div style={{ maxWidth: '520px' }}>
                                <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '8px' }}>
                                    Skills
                                </h2>
                                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', marginBottom: '20px' }}>
                                    Select your tech stack
                                </p>

                                {/* Selected */}
                                {profile.skills?.length > 0 && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                                        {profile.skills.map(s => (
                                            <button
                                                key={s}
                                                onClick={() => toggleSkill(s)}
                                                style={{
                                                    padding: '4px 10px', borderRadius: '20px',
                                                    fontSize: '12px', fontWeight: 500,
                                                    background: '#fff', color: '#000', border: 'none',
                                                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px',
                                                }}
                                            >
                                                {s} <X size={10} />
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Search + Categories */}
                                <div style={{ position: 'relative', marginBottom: '12px' }}>
                                    <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.2)' }} />
                                    <input
                                        style={{ ...inputStyle, paddingLeft: '34px', fontSize: '13px' }}
                                        value={skillSearch}
                                        onChange={e => setSkillSearch(e.target.value)}
                                        placeholder="Search skills..."
                                    />
                                </div>

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
                                    {SKILL_CATEGORIES.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setSkillCategory(cat)}
                                            style={{
                                                padding: '3px 10px', borderRadius: '20px',
                                                fontSize: '11px', fontWeight: 500, cursor: 'pointer',
                                                background: skillCategory === cat ? '#fff' : 'transparent',
                                                color: skillCategory === cat ? '#000' : 'rgba(255,255,255,0.3)',
                                                border: skillCategory === cat ? 'none' : '1px solid rgba(255,255,255,0.08)',
                                                transition: 'all 0.2s ease',
                                            }}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>

                                {/* Skills grid */}
                                <div style={{
                                    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px',
                                    maxHeight: '240px', overflowY: 'auto',
                                    padding: '14px', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px',
                                }}>
                                    {filteredSkills.slice(0, 30).map(skill => {
                                        const selected = profile.skills?.includes(skill.name)
                                        return (
                                            <button
                                                key={skill.name}
                                                onClick={() => toggleSkill(skill.name)}
                                                style={{
                                                    padding: '8px 6px', borderRadius: '8px',
                                                    fontSize: '11px', fontWeight: 500, cursor: 'pointer',
                                                    background: selected ? 'rgba(255,255,255,0.1)' : 'transparent',
                                                    color: selected ? '#fff' : 'rgba(255,255,255,0.35)',
                                                    border: selected ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(255,255,255,0.04)',
                                                    transition: 'all 0.15s ease',
                                                    textAlign: 'center',
                                                    lineHeight: 1.2,
                                                }}
                                            >
                                                <span style={{ display: 'block', fontSize: '14px', marginBottom: '2px' }}>{skill.icon}</span>
                                                {skill.name}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Step 4: Links */}
                        {step === 4 && (
                            <div>
                                <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '8px' }}>
                                    Links
                                </h2>
                                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', marginBottom: '28px' }}>
                                    Optional — add your online presence
                                </p>

                                <div style={{
                                    display: 'flex', flexDirection: 'column', gap: '16px',
                                    padding: '20px', border: '1px solid rgba(255,255,255,0.06)',
                                    borderRadius: '14px',
                                }}>
                                    <div>
                                        <label style={labelStyle}>GitHub</label>
                                        <input style={inputStyle} value={profile.github} onChange={e => onUpdateField('github', e.target.value)} placeholder="github.com/username" />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>LinkedIn</label>
                                        <input style={inputStyle} value={profile.linkedin} onChange={e => onUpdateField('linkedin', e.target.value)} placeholder="linkedin.com/in/username" />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Portfolio</label>
                                        <input style={inputStyle} value={profile.portfolio} onChange={e => onUpdateField('portfolio', e.target.value)} placeholder="yoursite.com" />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Resume URL</label>
                                        <input style={inputStyle} value={profile.resumeUrl} onChange={e => onUpdateField('resumeUrl', e.target.value)} placeholder="drive.google.com/..." />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 5: Done */}
                        {step === 5 && (
                            <div style={{ textAlign: 'center' }}>
                                <motion.div
                                    style={{
                                        width: '56px', height: '56px', borderRadius: '50%',
                                        background: '#fff', display: 'flex', alignItems: 'center',
                                        justifyContent: 'center', margin: '0 auto 24px',
                                    }}
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                                >
                                    <Check size={24} color="#000" />
                                </motion.div>

                                <motion.h2
                                    style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '8px' }}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                >
                                    You&apos;re all set
                                </motion.h2>

                                <motion.p
                                    style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginBottom: '32px' }}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.4 }}
                                >
                                    Your profile is ready. Start browsing hackathons.
                                </motion.p>

                                {/* Summary */}
                                <motion.div
                                    style={{
                                        padding: '20px', border: '1px solid rgba(255,255,255,0.06)',
                                        borderRadius: '14px', textAlign: 'left', maxWidth: '360px', margin: '0 auto',
                                    }}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                >
                                    {profile.fullName && (
                                        <div style={{ marginBottom: '10px' }}>
                                            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Name</span>
                                            <p style={{ fontSize: '14px', fontWeight: 600 }}>{profile.fullName}</p>
                                        </div>
                                    )}
                                    {profile.college && (
                                        <div style={{ marginBottom: '10px' }}>
                                            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>College</span>
                                            <p style={{ fontSize: '14px', fontWeight: 500 }}>{profile.college}</p>
                                        </div>
                                    )}
                                    {profile.degree && (
                                        <div style={{ marginBottom: '10px' }}>
                                            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Degree</span>
                                            <p style={{ fontSize: '14px', fontWeight: 500 }}>{profile.degree}</p>
                                        </div>
                                    )}
                                    {profile.skills?.length > 0 && (
                                        <div>
                                            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Skills</span>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                                                {profile.skills.slice(0, 5).map(s => (
                                                    <span key={s} style={{
                                                        padding: '2px 8px', borderRadius: '12px', fontSize: '11px',
                                                        border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)',
                                                    }}>{s}</span>
                                                ))}
                                                {profile.skills.length > 5 && (
                                                    <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)' }}>+{profile.skills.length - 5}</span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Bottom bar */}
            <div style={{
                display: 'flex', justifyContent: step === 0 ? 'flex-end' : 'space-between',
                alignItems: 'center', padding: '16px 24px',
                borderTop: '1px solid rgba(255,255,255,0.06)',
            }}>
                {step > 0 && step < 5 && (
                    <button
                        onClick={prev}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '10px 18px', borderRadius: '8px',
                            background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
                            color: 'rgba(255,255,255,0.5)', fontSize: '13px', fontWeight: 500,
                            cursor: 'pointer', transition: 'all 0.2s ease',
                        }}
                    >
                        <ArrowLeft size={14} /> Back
                    </button>
                )}

                {step < 5 ? (
                    <button
                        onClick={next}
                        disabled={!canProceed()}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '10px 22px', borderRadius: '8px',
                            background: canProceed() ? '#fff' : 'rgba(255,255,255,0.05)',
                            color: canProceed() ? '#000' : 'rgba(255,255,255,0.2)',
                            fontSize: '13px', fontWeight: 600,
                            cursor: canProceed() ? 'pointer' : 'not-allowed',
                            border: 'none',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        {step === 0 ? "Let's go" : 'Continue'} <ArrowRight size={14} />
                    </button>
                ) : (
                    <button
                        onClick={onComplete}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '10px 22px', borderRadius: '8px',
                            background: '#fff', color: '#000',
                            fontSize: '13px', fontWeight: 600,
                            cursor: 'pointer', border: 'none',
                            transition: 'all 0.2s ease',
                            marginLeft: 'auto',
                        }}
                    >
                        Go to profile <ArrowRight size={14} />
                    </button>
                )}
            </div>
        </div>
    )
}
