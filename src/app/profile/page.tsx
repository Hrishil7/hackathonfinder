'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
    User, GraduationCap, Link2, Users, Save, Plus, Trash2,
    Github, Linkedin, Globe, FileText, Code2, CheckCircle2, Calendar,
    ExternalLink, Clock, ArrowUpRight, RefreshCw
} from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import { useProfileStore } from '@/hooks/useProfileStore'
import OnboardingWizard from '@/components/OnboardingWizard'

type TabId = 'personal' | 'education' | 'links' | 'teams' | 'enrollments'

export default function ProfilePage() {
    const { user, signInWithGoogle } = useAuth()
    const store = useProfileStore(user?.id)
    const [activeTab, setActiveTab] = useState<TabId>('personal')
    const [saved, setSaved] = useState(false)
    const [skillInput, setSkillInput] = useState('')
    const [newTeamName, setNewTeamName] = useState('')
    const [newMemberEmail, setNewMemberEmail] = useState('')
    const [editTeamIndex, setEditTeamIndex] = useState<number | null>(null)
    const [showOnboarding, setShowOnboarding] = useState(false)

    const isNewUser = store.loaded && !store.profile.fullName && !store.profile.college
    const shouldShowOnboarding = showOnboarding || (isNewUser && !!user)

    if (!user) {
        return (
            <div className="container" style={{ paddingTop: 'var(--space-3xl)' }}>
                <div className="empty-state">
                    <p className="empty-state__title">Sign in to continue</p>
                    <p style={{ color: 'var(--text-tertiary)', marginBottom: 'var(--space-lg)', maxWidth: '360px', margin: '0 auto var(--space-lg)', fontSize: 'var(--font-size-sm)' }}>
                        Create your profile once, then enroll in any hackathon with one click.
                    </p>
                    <button onClick={signInWithGoogle} className="btn btn-primary">
                        Sign in
                    </button>
                </div>
            </div>
        )
    }

    if (shouldShowOnboarding) {
        return (
            <OnboardingWizard
                profile={store.profile}
                onUpdateField={store.updateField}
                onComplete={() => setShowOnboarding(false)}
                userEmail={user.email || undefined}
                userName={user.user_metadata?.full_name || undefined}
                avatarUrl={user.user_metadata?.avatar_url || undefined}
            />
        )
    }

    const { profile } = store

    const handleChange = (field: string, value: string) => {
        store.updateField(field as keyof typeof profile, value)
        setSaved(false)
    }

    const addSkill = () => {
        if (skillInput.trim() && !profile.skills.includes(skillInput.trim())) {
            store.updateField('skills', [...profile.skills, skillInput.trim()])
            setSkillInput('')
        }
    }

    const removeSkill = (skill: string) => {
        store.updateField('skills', profile.skills.filter(s => s !== skill))
    }

    const addTeam = () => {
        if (newTeamName.trim()) {
            store.saveTeams([...store.teams, { name: newTeamName.trim(), members: [] }])
            setNewTeamName('')
        }
    }

    const addMemberToTeam = (teamIndex: number) => {
        if (newMemberEmail.trim()) {
            const updated = [...store.teams]
            updated[teamIndex].members.push(newMemberEmail.trim())
            store.saveTeams(updated)
            setNewMemberEmail('')
        }
    }

    const removeTeam = (index: number) => {
        store.saveTeams(store.teams.filter((_, i) => i !== index))
    }

    const handleSave = () => {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
    }

    const tabs = [
        { id: 'personal' as TabId, label: 'Personal', icon: <User size={14} /> },
        { id: 'education' as TabId, label: 'Education', icon: <GraduationCap size={14} /> },
        { id: 'links' as TabId, label: 'Links', icon: <Link2 size={14} /> },
        { id: 'teams' as TabId, label: 'Teams', icon: <Users size={14} /> },
        { id: 'enrollments' as TabId, label: 'Enrolled', icon: <Calendar size={14} /> },
    ]

    const activeEnrollments = store.enrollments.filter(e => e.status === 'enrolled')

    const labelStyle: React.CSSProperties = {
        display: 'block', fontSize: '11px', fontWeight: 500,
        color: 'rgba(255,255,255,0.35)', marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '0.1em',
    }

    const inputStyle: React.CSSProperties = {
        width: '100%', padding: '10px 14px', background: 'transparent',
        border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px',
        color: '#fff', fontSize: '13px', outline: 'none',
    }

    return (
        <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-3xl)', maxWidth: '720px' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: 'var(--space-xl)' }}>
                    <img
                        src={user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.email}`}
                        alt="Profile"
                        style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)' }}
                    />
                    <div style={{ flex: 1 }}>
                        <h1 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.04em' }}>
                            {profile.fullName || user.user_metadata?.full_name || 'Profile'}
                        </h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>{user.email}</span>
                            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>·</span>
                            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>{store.profileCompleteness()}%</span>
                            <div style={{ width: '40px', height: '2px', background: 'rgba(255,255,255,0.06)', borderRadius: '1px', overflow: 'hidden' }}>
                                <div style={{ width: `${store.profileCompleteness()}%`, height: '100%', background: '#fff', borderRadius: '1px', transition: 'width 0.5s ease' }} />
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowOnboarding(true)}
                        style={{
                            padding: '6px 14px', borderRadius: '6px',
                            background: 'transparent', border: '1px solid rgba(255,255,255,0.08)',
                            color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: 500,
                            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px',
                        }}
                    >
                        <RefreshCw size={11} /> Setup
                    </button>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '2px', marginBottom: 'var(--space-lg)', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0', overflowX: 'auto' }}>
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: '10px 14px', fontSize: '12px', fontWeight: 500,
                                background: 'transparent', border: 'none', cursor: 'pointer',
                                color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,0.25)',
                                borderBottom: activeTab === tab.id ? '2px solid #fff' : '2px solid transparent',
                                display: 'flex', alignItems: 'center', gap: '6px',
                                whiteSpace: 'nowrap',
                                transition: 'all 0.2s ease',
                            }}
                        >
                            {tab.icon} {tab.label}
                            {tab.id === 'enrollments' && activeEnrollments.length > 0 && (
                                <span style={{
                                    fontSize: '10px', fontWeight: 600,
                                    width: '16px', height: '16px', borderRadius: '50%',
                                    background: 'rgba(255,255,255,0.1)', color: '#fff',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>{activeEnrollments.length}</span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div style={{ padding: '20px', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px' }}>

                    {/* PERSONAL */}
                    {activeTab === 'personal' && (
                        <>
                            <h2 style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Personal</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                <div>
                                    <label style={labelStyle}>Full Name *</label>
                                    <input style={inputStyle} value={profile.fullName} onChange={e => handleChange('fullName', e.target.value)} placeholder="Your name" />
                                </div>
                                <div>
                                    <label style={labelStyle}>Phone *</label>
                                    <input style={inputStyle} value={profile.phone} onChange={e => handleChange('phone', e.target.value)} placeholder="+91..." />
                                </div>
                                <div>
                                    <label style={labelStyle}>Email</label>
                                    <input style={{ ...inputStyle, opacity: 0.4 }} value={user.email || ''} disabled />
                                </div>
                                <div>
                                    <label style={labelStyle}>Date of Birth</label>
                                    <input type="date" style={inputStyle} value={profile.dob} onChange={e => handleChange('dob', e.target.value)} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Gender</label>
                                    <select style={{ ...inputStyle, appearance: 'auto' as React.CSSProperties['appearance'] }} value={profile.gender} onChange={e => handleChange('gender', e.target.value)}>
                                        <option value="">Select</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="non-binary">Non-binary</option>
                                        <option value="prefer-not">Prefer not to say</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={labelStyle}>Country *</label>
                                    <input style={inputStyle} value={profile.country} onChange={e => handleChange('country', e.target.value)} placeholder="India" />
                                </div>
                            </div>
                            <div style={{ marginTop: '14px' }}>
                                <label style={labelStyle}>City *</label>
                                <input style={inputStyle} value={profile.city} onChange={e => handleChange('city', e.target.value)} placeholder="Mumbai" />
                            </div>
                        </>
                    )}

                    {/* EDUCATION */}
                    {activeTab === 'education' && (
                        <>
                            <h2 style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Education</h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                <div>
                                    <label style={labelStyle}>College *</label>
                                    <input style={inputStyle} value={profile.college} onChange={e => handleChange('college', e.target.value)} placeholder="Search college..." />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                    <div>
                                        <label style={labelStyle}>Degree *</label>
                                        <input style={inputStyle} value={profile.degree} onChange={e => handleChange('degree', e.target.value)} placeholder="B.Tech, BCA..." />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Branch</label>
                                        <input style={inputStyle} value={profile.branch} onChange={e => handleChange('branch', e.target.value)} placeholder="Computer Science" />
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                    <div>
                                        <label style={labelStyle}>Year of Study</label>
                                        <select style={{ ...inputStyle, appearance: 'auto' as React.CSSProperties['appearance'] }} value={profile.yearOfStudy} onChange={e => handleChange('yearOfStudy', e.target.value)}>
                                            <option value="">Select</option>
                                            <option value="1">1st Year</option>
                                            <option value="2">2nd Year</option>
                                            <option value="3">3rd Year</option>
                                            <option value="4">4th Year</option>
                                            <option value="5">5th Year</option>
                                            <option value="graduated">Graduated</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Graduation Year</label>
                                        <input style={inputStyle} value={profile.graduationYear} onChange={e => handleChange('graduationYear', e.target.value)} placeholder="2027" />
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                    <div>
                                        <label style={labelStyle}>Student ID</label>
                                        <input style={inputStyle} value={profile.studentId} onChange={e => handleChange('studentId', e.target.value)} placeholder="21BCS1234" />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>College Email</label>
                                        <input style={inputStyle} value={profile.collegeEmail} onChange={e => handleChange('collegeEmail', e.target.value)} placeholder="name@college.ac.in" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* LINKS */}
                    {activeTab === 'links' && (
                        <>
                            <h2 style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Links & Skills</h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                <div>
                                    <label style={labelStyle}>GitHub *</label>
                                    <input style={inputStyle} value={profile.github} onChange={e => handleChange('github', e.target.value)} placeholder="github.com/username" />
                                </div>
                                <div>
                                    <label style={labelStyle}>LinkedIn</label>
                                    <input style={inputStyle} value={profile.linkedin} onChange={e => handleChange('linkedin', e.target.value)} placeholder="linkedin.com/in/username" />
                                </div>
                                <div>
                                    <label style={labelStyle}>Portfolio</label>
                                    <input style={inputStyle} value={profile.portfolio} onChange={e => handleChange('portfolio', e.target.value)} placeholder="yoursite.com" />
                                </div>
                                <div>
                                    <label style={labelStyle}>Resume URL</label>
                                    <input style={inputStyle} value={profile.resumeUrl} onChange={e => handleChange('resumeUrl', e.target.value)} placeholder="drive.google.com/..." />
                                </div>
                                <div>
                                    <label style={labelStyle}>Skills</label>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <input
                                            style={{ ...inputStyle, flex: 1 }}
                                            value={skillInput}
                                            onChange={e => setSkillInput(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && addSkill()}
                                            placeholder="React, Python..."
                                        />
                                        <button onClick={addSkill} style={{
                                            padding: '0 14px', borderRadius: '8px',
                                            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)',
                                            color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: 500,
                                            cursor: 'pointer',
                                        }}>Add</button>
                                    </div>
                                    {profile.skills.length > 0 && (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
                                            {profile.skills.map(skill => (
                                                <button key={skill} onClick={() => removeSkill(skill)} style={{
                                                    padding: '3px 10px', borderRadius: '14px', fontSize: '11px',
                                                    border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)',
                                                    color: 'rgba(255,255,255,0.5)', cursor: 'pointer',
                                                    display: 'flex', alignItems: 'center', gap: '4px',
                                                }}>
                                                    {skill} ×
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label style={labelStyle}>Past Experience</label>
                                    <textarea
                                        style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }}
                                        value={profile.pastExperience}
                                        onChange={e => handleChange('pastExperience', e.target.value)}
                                        placeholder="Hackathon experience..."
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    {/* TEAMS */}
                    {activeTab === 'teams' && (
                        <>
                            <h2 style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Teams</h2>

                            {store.teams.map((team, ti) => (
                                <div key={ti} style={{
                                    padding: '14px', border: '1px solid rgba(255,255,255,0.06)',
                                    borderRadius: '10px', marginBottom: '10px',
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                        <h3 style={{ fontWeight: 600, fontSize: '14px' }}>{team.name}</h3>
                                        <button onClick={() => removeTeam(ti)} style={{
                                            background: 'none', border: 'none', color: 'rgba(255,255,255,0.2)',
                                            cursor: 'pointer', padding: '4px',
                                        }}>
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
                                        <span style={{
                                            padding: '2px 8px', borderRadius: '10px', fontSize: '10px',
                                            border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)',
                                        }}>You</span>
                                        {team.members.map((m, mi) => (
                                            <span key={mi} style={{
                                                padding: '2px 8px', borderRadius: '10px', fontSize: '10px',
                                                border: '1px solid rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.35)',
                                            }}>{m}</span>
                                        ))}
                                    </div>
                                    {editTeamIndex === ti ? (
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <input
                                                style={{ ...inputStyle, flex: 1, fontSize: '12px' }}
                                                placeholder="member@email.com"
                                                value={newMemberEmail}
                                                onChange={e => setNewMemberEmail(e.target.value)}
                                                onKeyDown={e => { if (e.key === 'Enter') { addMemberToTeam(ti); setEditTeamIndex(null) } }}
                                            />
                                            <button onClick={() => { addMemberToTeam(ti); setEditTeamIndex(null) }} style={{
                                                padding: '0 12px', borderRadius: '6px',
                                                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)',
                                                color: 'rgba(255,255,255,0.5)', fontSize: '11px', cursor: 'pointer',
                                            }}>Add</button>
                                        </div>
                                    ) : (
                                        <button onClick={() => setEditTeamIndex(ti)} style={{
                                            background: 'none', border: 'none', color: 'rgba(255,255,255,0.25)',
                                            cursor: 'pointer', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px',
                                        }}>
                                            <Plus size={12} /> Add member
                                        </button>
                                    )}
                                </div>
                            ))}

                            <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                                <input
                                    style={{ ...inputStyle, flex: 1 }}
                                    placeholder="Team name..."
                                    value={newTeamName}
                                    onChange={e => setNewTeamName(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && addTeam()}
                                />
                                <button onClick={addTeam} style={{
                                    padding: '0 16px', borderRadius: '8px',
                                    background: '#fff', border: 'none', color: '#000',
                                    fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                                }}>
                                    <Plus size={14} /> Create
                                </button>
                            </div>

                            {store.teams.length === 0 && (
                                <div className="empty-state" style={{ padding: 'var(--space-xl) 0' }}>
                                    <p className="empty-state__title" style={{ fontSize: '14px' }}>No teams yet</p>
                                    <p style={{ color: 'var(--text-tertiary)', fontSize: '12px' }}>Create a team to enroll together</p>
                                </div>
                            )}
                        </>
                    )}

                    {/* ENROLLMENTS */}
                    {activeTab === 'enrollments' && (
                        <>
                            <h2 style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Enrollments</h2>

                            {activeEnrollments.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {activeEnrollments.map(enrollment => (
                                        <div key={enrollment.hackathonId} style={{
                                            padding: '14px', border: '1px solid rgba(255,255,255,0.06)',
                                            borderRadius: '10px', display: 'flex', justifyContent: 'space-between',
                                            alignItems: 'center',
                                        }}>
                                            <div>
                                                <h3 style={{ fontWeight: 600, fontSize: '14px', marginBottom: '3px' }}>{enrollment.hackathonName}</h3>
                                                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
                                                    {new Date(enrollment.enrolledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                    {enrollment.teamName && ` · ${enrollment.teamName}`}
                                                </span>
                                            </div>
                                            <Link href={`/hackathons/${enrollment.hackathonSlug}`} style={{
                                                color: 'rgba(255,255,255,0.3)', padding: '6px',
                                            }}>
                                                <ArrowUpRight size={14} />
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state" style={{ padding: 'var(--space-xl) 0' }}>
                                    <p className="empty-state__title" style={{ fontSize: '14px' }}>No enrollments</p>
                                    <p style={{ color: 'var(--text-tertiary)', fontSize: '12px', marginBottom: 'var(--space-md)' }}>
                                        Browse events and enroll with one click
                                    </p>
                                    <Link href="/hackathons" className="btn btn-primary" style={{ fontSize: '12px' }}>
                                        Browse <ArrowUpRight size={12} />
                                    </Link>
                                </div>
                            )}
                        </>
                    )}

                    {/* Save footer */}
                    {(activeTab === 'personal' || activeTab === 'education' || activeTab === 'links') && (
                        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>Auto-saves on change</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {saved && (
                                    <motion.span
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '4px' }}
                                    >
                                        <CheckCircle2 size={12} /> Saved
                                    </motion.span>
                                )}
                                <button onClick={handleSave} style={{
                                    padding: '8px 16px', borderRadius: '8px',
                                    background: '#fff', border: 'none', color: '#000',
                                    fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                }}>
                                    <Save size={12} /> Save
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    )
}
