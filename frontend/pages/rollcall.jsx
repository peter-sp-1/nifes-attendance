import React, { useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import Navbar from '../components/Navbar'
import MembersRollCall from '../components/MembersRollCall'
import MemberModal from '../components/MemberModal'
import {
  UsersIcon,
  UserCheckIcon,
  SparklesIcon,
  UserXIcon,
  ArrowLeftIcon,
  CalendarIcon
} from '../components/Icons'

export default function RollCallPage() {
  const apiUrl = process.env.API_URL || 'https://nifes-attendance.onrender.com'
  const [session, setSession] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [stats, setStats] = useState({
    totalMembers: 0,
    presentToday: 0,
    firstTimers: 0,
    absent: 0
  })

  useEffect(() => {
    fetchActiveSession()
    refreshStats()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiUrl])

  async function fetchActiveSession() {
    try {
      const res = await axios.get(`${apiUrl}/api/sessions/active`)
      if (res.data && (res.data._id || res.data.id)) {
        setSession(res.data)
      }
    } catch (err) {
      console.error('Error fetching active session:', err)
    }
  }

  async function refreshStats() {
    if (!apiUrl) return
    try {
      const [mRes, aRes] = await Promise.all([
        axios.get(`${apiUrl}/api/members`),
        axios.get(`${apiUrl}/api/attendance/current`)
      ])

      const allMembers = mRes.data.members || []
      const allAttendance = aRes.data || []

      const sessionId = session && (session._id || session.id)
      const sessionAttendance = sessionId
        ? allAttendance.filter(
            (r) => r.sessionId && (r.sessionId._id || r.sessionId) === sessionId
          )
        : []

      const presentCount = sessionAttendance.length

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
    } catch (err) {
      console.error('Error refreshing stats on roll call page:', err)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <Navbar onOpenManualMark={() => setShowModal(true)} activeSession={session} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb & Session Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-nifes-navy bg-white hover:bg-slate-100 px-3 py-2 rounded-xl border border-slate-200 transition shadow-xs"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>
            <h1 className="text-xl sm:text-2xl font-black text-nifes-navy tracking-tight">
              Fellowship Roll Call & Directory
            </h1>
          </div>

          {session ? (
            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-semibold self-start sm:self-auto shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Active Service: {session.name}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 bg-slate-100 text-slate-600 px-3 py-1.5 rounded-xl text-xs font-medium self-start sm:self-auto">
              <span>No service active currently</span>
            </div>
          )}
        </div>

        {/* Quick KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="nifes-card p-4 flex items-center gap-3 hover:border-nifes-navy/30 transition">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0">
              <UsersIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900 leading-none">{stats.totalMembers}</div>
              <div className="text-[11px] text-slate-400 font-medium mt-1">Total Members</div>
            </div>
          </div>

          <div className="nifes-card p-4 flex items-center gap-3 hover:border-emerald-500/30 transition">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <UserCheckIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-black text-emerald-600 leading-none">{stats.presentToday}</div>
              <div className="text-[11px] text-slate-400 font-medium mt-1">Present Today</div>
            </div>
          </div>

          <div className="nifes-card p-4 flex items-center gap-3 hover:border-amber-500/30 transition">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0">
              <SparklesIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-black text-amber-600 leading-none">{stats.firstTimers}</div>
              <div className="text-[11px] text-slate-400 font-medium mt-1">First Timers</div>
            </div>
          </div>

          <div className="nifes-card p-4 flex items-center gap-3 hover:border-slate-300 transition">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0">
              <UserXIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-700 leading-none">{stats.absent}</div>
              <div className="text-[11px] text-slate-400 font-medium mt-1">Absent / Unmarked</div>
            </div>
          </div>
        </div>

        {/* Full-Width Progressive Roll Call Component */}
        <MembersRollCall
          apiUrl={apiUrl}
          currentSession={session}
          stats={stats}
          refreshStats={refreshStats}
          onOpenManualMark={() => setShowModal(true)}
        />
      </main>

      {/* Manual Mark / Registration Modal */}
      <MemberModal
        open={showModal}
        onClose={() => setShowModal(false)}
        apiUrl={apiUrl}
        sessionId={session && (session._id || session.id)}
        onMarked={() => refreshStats()}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p className="font-semibold text-nifes-navy">
          Nigeria Fellowship of Evangelical Students (NIFES)
        </p>
        <p className="mt-1 text-slate-400 italic font-serif">
          &quot;...that they may know Christ and make Him known.&quot;
        </p>
      </footer>
    </div>
  )
}
