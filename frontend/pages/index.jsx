import React, { useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import Navbar from '../components/Navbar'
import SessionManager from '../components/SessionManager'
import QRCodeCard from '../components/QRCodeCard'
import MemberModal from '../components/MemberModal'
import {
  UsersIcon,
  UserCheckIcon,
  SparklesIcon,
  UserXIcon,
  ArrowRightIcon,
  ClockIcon,
  WhatsAppIcon,
  UserPlusIcon,
  CheckIcon,
  RefreshIcon
} from '../components/Icons'

export default function Home() {
  const apiUrl = process.env.API_URL || 'https://nifes-attendance.onrender.com'
  const [session, setSession] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [recentAttendees, setRecentAttendees] = useState([])
  const [loadingRecent, setLoadingRecent] = useState(false)
  const [stats, setStats] = useState({
    totalMembers: 0,
    presentToday: 0,
    firstTimers: 0,
    absent: 0
  })

  useEffect(() => {
    refreshStatsAndRecent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, apiUrl])

  function handleSessionChange(s) {
    setSession(s)
  }

  async function refreshStatsAndRecent() {
    if (!apiUrl) return
    setLoadingRecent(true)
    try {
      // Fetch all members & current attendance
      const [mRes, aRes] = await Promise.all([
        axios.get(`${apiUrl}/api/members`),
        axios.get(`${apiUrl}/api/attendance/current`)
      ])

      const allMembers = mRes.data.members || []
      const allAttendance = aRes.data || []

      const sessionId = session && (session._id || session.id)
      const sessionAttendance = sessionId
        ? allAttendance.filter((r) => r.sessionId && (r.sessionId._id || r.sessionId) === sessionId)
        : allAttendance

      const presentCount = sessionAttendance.length

      // Calculate lifetime attendance per member
      const memberLifetimeCounts = {}
      allAttendance.forEach((r) => {
        const mid = r.memberId && (r.memberId._id || r.memberId)
        if (mid) memberLifetimeCounts[mid] = (memberLifetimeCounts[mid] || 0) + 1
      })

      let firstTimersInSession = 0
      sessionAttendance.forEach((r) => {
        const mid = r.memberId && (r.memberId._id || r.memberId)
        if (mid && memberLifetimeCounts[mid] === 1) {
          firstTimersInSession++
        }
      })

      const absentCount = Math.max(0, allMembers.length - presentCount)

      setStats({
        totalMembers: allMembers.length,
        presentToday: presentCount,
        firstTimers: firstTimersInSession,
        absent: absentCount
      })

      // Take latest 5 attendees for the live stream card
      const recent = [...sessionAttendance]
        .sort((a, b) => new Date(b.timestamp || b.createdAt || 0) - new Date(a.timestamp || a.createdAt || 0))
        .slice(0, 5)
        .map((rec) => {
          const mid = rec.memberId && (rec.memberId._id || rec.memberId)
          const isFirstTime = mid && memberLifetimeCounts[mid] === 1
          return {
            ...rec,
            isFirstTime
          }
        })

      setRecentAttendees(recent)
    } catch (err) {
      console.error('Error refreshing stats on dashboard:', err)
    } finally {
      setLoadingRecent(false)
    }
  }

  function getWhatsAppUrl(phone, name) {
    if (!phone) return '#'
    let cleaned = phone.replace(/\D/g, '')
    if (cleaned.startsWith('0')) {
      cleaned = '234' + cleaned.substring(1)
    }
    const message = encodeURIComponent(
      `Peace be with you ${name}! Greetings from the NIFES fellowship family.`
    )
    return `https://wa.me/${cleaned}?text=${message}`
  }

  const attendancePercent =
    stats.totalMembers > 0
      ? Math.round((stats.presentToday / stats.totalMembers) * 100)
      : 0

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navigation */}
      <Navbar onOpenManualMark={() => setShowModal(true)} activeSession={session} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Fellowship Banner */}
        <div className="mb-8 bg-gradient-to-r from-nifes-navy via-nifes-navy-light to-nifes-navy rounded-3xl p-6 sm:p-8 text-white shadow-card relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-96 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-400/20 via-transparent to-transparent pointer-events-none"></div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20 mb-3">
                <SparklesIcon className="w-3.5 h-3.5" />
                Fellowship Administration
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Fellowship Attendance Portal
              </h1>
              <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                Project attendance QR codes on the screen, manage live service check-ins, and follow up warmly with members and first-time guests.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start md:self-auto flex-wrap">
              <Link
                href="/rollcall"
                className="nifes-btn-gold text-xs sm:text-sm py-2.5 px-4 shadow-sm"
              >
                <UsersIcon className="w-4 h-4" />
                <span>Open Full Roll Call</span>
                <ArrowRightIcon className="w-4 h-4 ml-0.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {/* Total Members */}
          <Link href="/rollcall" className="nifes-card p-5 hover:border-nifes-navy/40 transition group">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Members
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <UsersIcon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-slate-900">{stats.totalMembers}</div>
            <div className="flex items-center gap-1 text-xs text-nifes-navy font-semibold mt-1">
              <span>View Directory</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Present Today */}
          <Link href="/rollcall" className="nifes-card p-5 hover:border-emerald-500/40 transition group">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Present Today
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <UserCheckIcon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-emerald-600">{stats.presentToday}</div>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              {attendancePercent}% chapter turnout
            </p>
          </Link>

          {/* First Timers */}
          <Link href="/rollcall" className="nifes-card p-5 hover:border-amber-500/40 transition group">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                First Timers
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <SparklesIcon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-amber-600">{stats.firstTimers}</div>
            <p className="text-xs text-slate-400 mt-1 font-medium">New visitors today</p>
          </Link>

          {/* Absent */}
          <Link href="/rollcall" className="nifes-card p-5 hover:border-slate-300 transition group">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Unmarked / Absent
              </span>
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <UserXIcon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-slate-700">{stats.absent}</div>
            <p className="text-xs text-slate-400 mt-1 font-medium">Awaiting check-in</p>
          </Link>
        </div>

        {/* Main Content 2-Column Balanced Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: QR Code & Session Manager (6 cols) */}
          <div className="lg:col-span-6 space-y-8">
            <QRCodeCard session={session} fallbackApiUrl={apiUrl} />
            <SessionManager apiUrl={apiUrl} onSessionChange={handleSessionChange} />
          </div>

          {/* Right Column: Live Stream & Roll Call Gateway (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            {/* Live Attendance Feed Card */}
            <div className="nifes-card p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <h3 className="font-bold text-nifes-navy text-lg">Live Attendance Stream</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={refreshStatsAndRecent}
                    disabled={loadingRecent}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                    title="Refresh stream"
                  >
                    <RefreshIcon className={`w-4 h-4 ${loadingRecent ? 'animate-spin' : ''}`} />
                  </button>
                  <Link
                    href="/rollcall"
                    className="text-xs font-semibold text-nifes-navy hover:text-nifes-navy-light flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition"
                  >
                    <span>View All ({stats.totalMembers})</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Feed items */}
              <div className="space-y-3">
                {recentAttendees.length > 0 ? (
                  recentAttendees.map((rec, idx) => {
                    const memberName = rec.memberId?.name || 'Fellowship Member'
                    const memberPhone = rec.memberId?.phone || ''
                    const checkInTime = rec.timestamp
                      ? new Date(rec.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : 'Just now'

                    return (
                      <div
                        key={rec._id || idx}
                        className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 hover:bg-slate-100/80 border border-slate-200/70 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-nifes-navy font-bold flex items-center justify-center flex-shrink-0 text-xs shadow-xs">
                            {memberName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 text-sm truncate">
                              {memberName}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                              <span className="flex items-center gap-1">
                                <ClockIcon className="w-3 h-3" />
                                {checkInTime}
                              </span>
                              {rec.memberId?.address && (
                                <span className="truncate max-w-[120px]">• {rec.memberId.address}</span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                          {rec.isFirstTime ? (
                            <span className="nifes-badge bg-amber-100 text-amber-800 border border-amber-200 text-[10px]">
                              <SparklesIcon className="w-3 h-3 text-amber-600" />
                              First Timer
                            </span>
                          ) : (
                            <span className="nifes-badge bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px]">
                              <CheckIcon className="w-3 h-3" />
                              Present
                            </span>
                          )}

                          {memberPhone && (
                            <a
                              href={getWhatsAppUrl(memberPhone, memberName)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition"
                              title="Send WhatsApp greeting"
                            >
                              <WhatsAppIcon className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="py-10 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <UserCheckIcon className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-600">No check-ins yet for this service</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Scan the QR code or use &quot;Manual Mark&quot; to begin
                    </p>
                  </div>
                )}
              </div>

              {/* Action Bar */}
              <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                <button
                  onClick={() => setShowModal(true)}
                  className="nifes-btn-outline w-full text-xs py-2.5 justify-center"
                >
                  <UserPlusIcon className="w-3.5 h-3.5" />
                  <span>Manual Mark</span>
                </button>

                <Link
                  href="/rollcall"
                  className="nifes-btn-primary w-full text-xs py-2.5 justify-center"
                >
                  <span>Full Roll Call</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Fellowship Turnout & Analytics Shortcut Card */}
            <div className="nifes-card p-6 bg-gradient-to-br from-white to-slate-50/50">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-nifes-navy text-sm">Service Attendance Gauge</h4>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  {stats.presentToday} Present / {stats.totalMembers} Members
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200/80 mb-3">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(stats.presentToday > 0 ? 5 : 0, attendancePercent))}%` }}
                ></div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                <span>0%</span>
                <span className="font-bold text-slate-700">{attendancePercent}% Attendance Rate</span>
                <span>100%</span>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">Need comprehensive historical reports?</span>
                <Link
                  href="/data"
                  className="text-xs font-bold text-nifes-navy hover:underline flex items-center gap-1"
                >
                  <span>Open Analytics</span>
                  <ArrowRightIcon className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Manual Mark / Registration Modal */}
      <MemberModal
        open={showModal}
        onClose={() => setShowModal(false)}
        apiUrl={apiUrl}
        sessionId={session && (session._id || session.id)}
        onMarked={() => refreshStatsAndRecent()}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p className="font-semibold text-nifes-navy">Nigeria Fellowship of Evangelical Students (NIFES)</p>
        <p className="mt-1 text-slate-400 italic font-serif">
          &quot;...that they may know Christ and make Him known.&quot;
        </p>
      </footer>
    </div>
  )
}
