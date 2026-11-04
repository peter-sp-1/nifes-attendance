import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { SparklesIcon } from './Icons'

export default function Navbar({ onOpenManualMark, activeSession }) {
  const router = useRouter()

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Title */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="w-12 h-12 relative flex-shrink-0 bg-white p-1 rounded-xl border border-slate-100 shadow-sm group-hover:scale-105 transition-transform">
              <Image src="/nifes-logo.png" alt="NIFES Logo" fill className="object-contain" priority />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl text-nifes-navy tracking-tight">NIFES</span>
                <span className="hidden sm:inline-block text-xs font-semibold uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                  Attendance
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Nigeria Fellowship of Evangelical Students
              </p>
            </div>
          </Link>

          {/* Navigation Links & Action */}
          <div className="flex items-center gap-3 sm:gap-4">
            <nav className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/"
                className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                  router.pathname === '/'
                    ? 'bg-nifes-navy text-white shadow-sm'
                    : 'text-slate-600 hover:text-nifes-navy hover:bg-slate-100'
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/rollcall"
                className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                  router.pathname === '/rollcall' || router.pathname === '/members'
                    ? 'bg-nifes-navy text-white shadow-sm'
                    : 'text-slate-600 hover:text-nifes-navy hover:bg-slate-100'
                }`}
              >
                Roll Call
              </Link>
              <Link
                href="/data"
                className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                  router.pathname === '/data'
                    ? 'bg-nifes-navy text-white shadow-sm'
                    : 'text-slate-600 hover:text-nifes-navy hover:bg-slate-100'
                }`}
              >
                Analytics
              </Link>
            </nav>

            {onOpenManualMark && (
              <button
                onClick={onOpenManualMark}
                className="nifes-btn-gold text-xs sm:text-sm py-2 px-3 sm:px-4 shadow-sm"
              >
                <SparklesIcon className="w-4 h-4" />
                <span className="hidden xs:inline">Manual Mark</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
