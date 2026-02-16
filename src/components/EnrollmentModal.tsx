'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Zap, CheckCircle2, AlertCircle, X, ChevronRight,
    User, GraduationCap, Github, Linkedin, FileText, Users, Globe, Code2
} from 'lucide-react'
import { UserProfile, TeamData } from '@/hooks/useProfileStore'

interface EnrollmentModalProps {
    hackathonName: string
    hackathonId: string
    requiredFields: string[]
    profile: UserProfile
    teams: TeamData[]
    getFieldStatus: (field: string) => 'filled' | 'missing'
    onUpdateField: (field: keyof UserProfile, value: string | string[]) => void
    onEnroll: () => void
    onClose: () => void
}

const FIELD_CONFIG: Record<string, { label: string; icon: React.ReactNode; category: string; fields: { key: keyof UserProfile; label: string; placeholder: string; type?: string }[] }> = {
    personal: {
        label: 'Personal Information',
        icon: <User size={16} />,
        category: 'Basic Details',
        fields: [
            { key: 'fullName', label: 'Full Name', placeholder: 'John Doe' },
            { key: 'phone', label: 'Phone', placeholder: '+91 9XXXXXXXXX' },
            { key: 'city', label: 'City', placeholder: 'Mumbai' },
            { key: 'country', label: 'Country', placeholder: 'India' },
        ],
    },
    education: {
        label: 'Education Details',
        icon: <GraduationCap size={16} />,
        category: 'Education',
        fields: [
            { key: 'college', label: 'College', placeholder: 'IIT Bombay' },
            { key: 'degree', label: 'Degree', placeholder: 'B.Tech' },
            { key: 'branch', label: 'Branch', placeholder: 'Computer Science' },
            { key: 'yearOfStudy', label: 'Year', placeholder: '3rd Year' },
        ],
    },
    github: {
        label: 'GitHub Profile',
        icon: <Github size={16} />,
        category: 'Links',
        fields: [
            { key: 'github', label: 'GitHub URL', placeholder: 'https://github.com/username' },
        ],
    },
    linkedin: {
        label: 'LinkedIn Profile',
        icon: <Linkedin size={16} />,
        category: 'Links',
        fields: [
            { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/username' },
        ],
    },
    portfolio: {
        label: 'Portfolio Website',
        icon: <Globe size={16} />,
        category: 'Links',
        fields: [
            { key: 'portfolio', label: 'Portfolio URL', placeholder: 'https://yoursite.com' },
        ],
    },
    resume: {
        label: 'Resume / CV',
        icon: <FileText size={16} />,
        category: 'Documents',
        fields: [
            { key: 'resumeUrl', label: 'Resume URL (Google Drive / Dropbox link)', placeholder: 'https://drive.google.com/file/...' },
        ],
    },
    skills: {
        label: 'Skills',
        icon: <Code2 size={16} />,
        category: 'Skills',
        fields: [],
    },
    team: {
        label: 'Team Details',
        icon: <Users size={16} />,
        category: 'Team',
        fields: [],
    },
}

export default function EnrollmentModal({
    hackathonName,
    hackathonId,
    requiredFields,
    profile,
    teams,
    getFieldStatus,
    onUpdateField,
    onEnroll,
    onClose,
}: EnrollmentModalProps) {
    const [step, setStep] = useState<'checklist' | 'fill-missing' | 'confirm'>('checklist')
    const [expandedField, setExpandedField] = useState<string | null>(null)
    const [skillInput, setSkillInput] = useState('')

    const filledCount = requiredFields.filter(f => getFieldStatus(f) === 'filled').length
    const missingFields = requiredFields.filter(f => getFieldStatus(f) === 'missing')
    const allFilled = missingFields.length === 0

    const handleProceed = () => {
        if (allFilled) {
            setStep('confirm')
        } else {
            setStep('fill-missing')
            setExpandedField(missingFields[0])
        }
    }

    const handleAddSkill = () => {
        if (skillInput.trim() && !profile.skills.includes(skillInput.trim())) {
            onUpdateField('skills', [...profile.skills, skillInput.trim()])
            setSkillInput('')
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <motion.div
                className="modal"
                onClick={e => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                style={{ maxWidth: '560px', maxHeight: '85vh', overflow: 'auto' }}
            >
                {/* Header */}
                <div className="modal__header">
                    <h2 className="modal__title">
                        {step === 'checklist' && '⚡ Quick Enroll'}
                        {step === 'fill-missing' && '📝 Complete Missing Info'}
                        {step === 'confirm' && '✅ Confirm Enrollment'}
                    </h2>
                    <button className="btn btn-ghost" onClick={onClose}><X size={18} /></button>
                </div>

                <div className="modal__body">
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
                        Enrolling in <strong>{hackathonName}</strong>
                    </p>

                    {/* STEP 1: CHECKLIST */}
                    {step === 'checklist' && (
                        <>
                            {/* Progress bar */}
                            <div style={{ marginBottom: 'var(--space-lg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xs)' }}>
                                    <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                        Profile readiness
                                    </span>
                                    <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: allFilled ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                                        {filledCount}/{requiredFields.length} ready
                                    </span>
                                </div>
                                <div style={{
                                    height: '6px', borderRadius: 'var(--radius-full)',
                                    background: 'var(--bg-glass)', overflow: 'hidden',
                                }}>
                                    <motion.div
                                        style={{
                                            height: '100%', borderRadius: 'var(--radius-full)',
                                            background: allFilled ? 'var(--accent-green)' : 'var(--gradient-primary)',
                                        }}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(filledCount / requiredFields.length) * 100}%` }}
                                        transition={{ duration: 0.5, delay: 0.2 }}
                                    />
                                </div>
                            </div>

                            {/* Field checklist */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                                {requiredFields.map(field => {
                                    const config = FIELD_CONFIG[field]
                                    const status = getFieldStatus(field)
                                    return (
                                        <div
                                            key={field}
                                            style={{
                                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                padding: 'var(--space-sm) var(--space-md)',
                                                borderRadius: 'var(--radius-md)',
                                                background: status === 'filled' ? 'rgba(16, 185, 129, 0.06)' : 'rgba(245, 158, 11, 0.06)',
                                                border: `1px solid ${status === 'filled' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)'}`,
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                                {status === 'filled'
                                                    ? <CheckCircle2 size={16} color="var(--accent-green)" />
                                                    : <AlertCircle size={16} color="var(--accent-orange)" />
                                                }
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--font-size-sm)' }}>
                                                    {config?.icon} {config?.label || field}
                                                </span>
                                            </div>
                                            <span className={`badge ${status === 'filled' ? 'badge-green' : 'badge-orange'}`} style={{ fontSize: '10px' }}>
                                                {status === 'filled' ? 'Auto-filled' : 'Missing'}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>

                            {allFilled ? (
                                <div style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
                                    <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--accent-green)', fontWeight: 600 }}>
                                        ✓ All required fields are ready from your profile!
                                    </p>
                                </div>
                            ) : (
                                <div style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.15)' }}>
                                    <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--accent-orange)' }}>
                                        ⚠ {missingFields.length} field{missingFields.length > 1 ? 's' : ''} missing — fill them now to continue
                                    </p>
                                </div>
                            )}
                        </>
                    )}

                    {/* STEP 2: FILL MISSING FIELDS INLINE */}
                    {step === 'fill-missing' && (
                        <>
                            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-tertiary)', marginBottom: 'var(--space-lg)' }}>
                                Fill the fields below to complete your enrollment. This data will be saved to your profile for future use.
                            </p>

                            {missingFields.map(field => {
                                const config = FIELD_CONFIG[field]
                                if (!config) return null
                                const isExpanded = expandedField === field
                                const nowFilled = getFieldStatus(field) === 'filled'

                                return (
                                    <div
                                        key={field}
                                        style={{
                                            marginBottom: 'var(--space-sm)',
                                            borderRadius: 'var(--radius-md)',
                                            border: `1px solid ${nowFilled ? 'rgba(16, 185, 129, 0.2)' : 'var(--border-medium)'}`,
                                            overflow: 'hidden',
                                            transition: 'all 0.2s ease',
                                        }}
                                    >
                                        <button
                                            onClick={() => setExpandedField(isExpanded ? null : field)}
                                            style={{
                                                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                padding: 'var(--space-md)', background: 'var(--bg-glass)',
                                                border: 'none', cursor: 'pointer', color: 'var(--text-primary)',
                                            }}
                                        >
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>
                                                {nowFilled ? <CheckCircle2 size={16} color="var(--accent-green)" /> : config.icon}
                                                {config.label}
                                            </span>
                                            <ChevronRight
                                                size={16}
                                                style={{
                                                    transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                                                    transition: 'transform 0.2s',
                                                    color: 'var(--text-tertiary)',
                                                }}
                                            />
                                        </button>

                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                    style={{ overflow: 'hidden' }}
                                                >
                                                    <div style={{ padding: 'var(--space-md)' }}>
                                                        {/* Regular text fields */}
                                                        {config.fields.map(f => (
                                                            <div key={f.key} className="form-group" style={{ marginBottom: 'var(--space-sm)' }}>
                                                                <label className="form-label" style={{ fontSize: 'var(--font-size-xs)' }}>{f.label}</label>
                                                                <input
                                                                    className="input"
                                                                    type={f.type || 'text'}
                                                                    placeholder={f.placeholder}
                                                                    value={profile[f.key] as string || ''}
                                                                    onChange={e => onUpdateField(f.key, e.target.value)}
                                                                />
                                                            </div>
                                                        ))}

                                                        {/* Skills special handling */}
                                                        {field === 'skills' && (
                                                            <div>
                                                                <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                                                                    <input
                                                                        className="input"
                                                                        placeholder="e.g. React, Python, AI..."
                                                                        value={skillInput}
                                                                        onChange={e => setSkillInput(e.target.value)}
                                                                        onKeyDown={e => e.key === 'Enter' && handleAddSkill()}
                                                                    />
                                                                    <button className="btn btn-secondary" onClick={handleAddSkill}>Add</button>
                                                                </div>
                                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-xs)' }}>
                                                                    {profile.skills.map(skill => (
                                                                        <span
                                                                            key={skill}
                                                                            className="badge badge-purple"
                                                                            style={{ cursor: 'pointer' }}
                                                                            onClick={() => onUpdateField('skills', profile.skills.filter(s => s !== skill))}
                                                                        >
                                                                            {skill} ✕
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Team special handling */}
                                                        {field === 'team' && (
                                                            <div style={{ padding: 'var(--space-sm)', borderRadius: 'var(--radius-md)', background: 'rgba(124, 58, 237, 0.05)', border: '1px solid rgba(124, 58, 237, 0.1)' }}>
                                                                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                                                    {teams.length > 0
                                                                        ? `You have ${teams.length} team(s). Select one during registration or create a new one in your profile.`
                                                                        : 'Go to your Profile → Teams tab to create a team first, or you can register solo.'}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )
                            })}

                            {/* Re-check if all missing fields are now filled */}
                            {missingFields.every(f => getFieldStatus(f) === 'filled') && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.15)' }}
                                >
                                    <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--accent-green)', fontWeight: 600 }}>
                                        ✓ All fields completed! You can now enroll.
                                    </p>
                                </motion.div>
                            )}
                        </>
                    )}

                    {/* STEP 3: CONFIRMATION */}
                    {step === 'confirm' && (
                        <>
                            <div style={{
                                padding: 'var(--space-xl)', borderRadius: 'var(--radius-lg)',
                                background: 'rgba(124, 58, 237, 0.05)', border: '1px solid rgba(124, 58, 237, 0.1)',
                                textAlign: 'center',
                            }}>
                                <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>🎉</div>
                                <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-sm)' }}>Ready to enroll!</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                    All your information will be submitted. You can track your enrollment from your profile.
                                </p>
                            </div>

                            <div style={{ marginTop: 'var(--space-lg)' }}>
                                <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginBottom: 'var(--space-sm)', color: 'var(--text-secondary)' }}>
                                    Submitting:
                                </h4>
                                {requiredFields.map(field => {
                                    const config = FIELD_CONFIG[field]
                                    return (
                                        <div key={field} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', padding: '6px 0' }}>
                                            <CheckCircle2 size={14} color="var(--accent-green)" />
                                            <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>{config?.label || field}</span>
                                        </div>
                                    )
                                })}
                            </div>

                            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginTop: 'var(--space-lg)' }}>
                                By enrolling, you agree to the hackathon&apos;s terms and code of conduct.
                            </p>
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="modal__footer">
                    {step === 'checklist' && (
                        <>
                            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleProceed}>
                                {allFilled ? (
                                    <><Zap size={16} /> Confirm Enrollment</>
                                ) : (
                                    <>Fill Missing Info <ChevronRight size={16} /></>
                                )}
                            </button>
                        </>
                    )}

                    {step === 'fill-missing' && (
                        <>
                            <button className="btn btn-secondary" onClick={() => setStep('checklist')}>Back</button>
                            <button
                                className="btn btn-primary"
                                onClick={() => setStep('confirm')}
                                disabled={!missingFields.every(f => getFieldStatus(f) === 'filled')}
                            >
                                <Zap size={16} /> Continue to Enroll
                            </button>
                        </>
                    )}

                    {step === 'confirm' && (
                        <>
                            <button className="btn btn-secondary" onClick={() => setStep('checklist')}>Back</button>
                            <button className="btn btn-primary" onClick={onEnroll}>
                                <Zap size={16} /> Confirm Enrollment
                            </button>
                        </>
                    )}
                </div>
            </motion.div>
        </div>
    )
}
