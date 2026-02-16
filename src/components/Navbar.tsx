'use client'

import Link from 'next/link'
import { useAuth } from './AuthProvider'
import { usePathname } from 'next/navigation'
import { Search, Bookmark, LogIn, ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Navbar() {
    const { user, signInWithGoogle, signOut, loading } = useAuth()
    const pathname = usePathname()

    const links = [
        { href: '/', label: 'Home' },
        { href: '/hackathons', label: 'Browse' },
        { href: '/bookmarks', label: 'Saved' },
    ]

    return (
        <nav className="navbar">
            <div className="navbar__inner">
                <Link href="/" className="navbar__logo">
                    hackd.
                </Link>

                <div className="navbar__links">
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`navbar__link ${pathname === link.href ? 'active' : ''}`}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                <div className="navbar__actions">
                    {!loading && (
                        <>
                            {user ? (
                                <>
                                    <Link href="/bookmarks" className="btn btn-icon btn-ghost" title="Saved">
                                        <Bookmark size={17} />
                                    </Link>
                                    <Link href="/profile">
                                        <img
                                            src={user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.email}`}
                                            alt="You"
                                            className="navbar__avatar"
                                        />
                                    </Link>
                                </>
                            ) : (
                                <button onClick={signInWithGoogle} className="btn btn-primary" style={{ fontSize: '13px', padding: '8px 18px' }}>
                                    Sign in <ArrowUpRight size={14} />
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </nav>
    )
}
