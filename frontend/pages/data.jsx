import React, { useEffect, useState } from 'react'
import axios from 'axios'
import CountUp from 'react-countup'
import Link from 'next/link'
import Navbar from '../components/Navbar'
import {
  UsersIcon,
  UserCheckIcon,
  CalendarIcon,
  SparklesIcon,
  DownloadIcon,
  ArrowLeftIcon,
  RefreshIcon
} from '../components/Icons'

export default function DataPage() {
  const apiUrl = process.env.API_URL || 'https://nifes-attendance.onrender.com'
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({
    totalMembers: 0,
    totalAttendance: 0,
    totalSessions: 0,
    averageAttendance: 0,
    firstTimersEver: 0,
    recentSessions: []
  })

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function fetchData() {
    setLoading(true)
    try {
      const [membersRes, attendanceRes, sessionsRes] = await Promise.all([
        axios.get(`${apiUrl}/api/members`),
        axios.get(`${apiUrl}/api/attendance/current`),
        axios.get(`${apiUrl}/api/sessions`)
      ])

      const members = membersRes.data.members || []
      const attendance = attendanceRes.data || []
      const sessions = sessionsRes.data || []

      const totalMembers = members.length
      const totalAttendance = attendance.length
      const totalSessions = sessions.length
      const averageAttendance = totalSessions > 0 ? Math.round(totalAttendance / totalSessions) : 0

      // First timers ever: members with attendance count == 1
      const attendanceCounts = {}
      attendance.forEach((record) => {
        const mid = record.memberId?._id || record.memberId
        if (mid) attendanceCounts[mid] = (attendanceCounts[mid] || 0) + 1
      })
      const firstTimersEver = Object.values(attendanceCounts).filter((count) => count === 1).length

      // Recent sessions: last 6 sessions with attendance count
      const recentSessions = sessions
        .slice(-6)
        .reverse()
        .map((session) => {
          const sessionAttendance = attendance.filter(
            (r) => (r.sessionId?._id || r.sessionId) === session._id
          )
          return {
            ...session,
            attendanceCount: sessionAttendance.length
          }
        })

      setStats({
        totalMembers,
        totalAttendance,
        totalSessions,
        averageAttendance,
        firstTimersEver,
        recentSessions
      })
    } catch (err) {
      console.error('Error fetching analytics data:', err)
    } finally {
      setLoading(false)
    }
  }

  function exportMasterReport() {
    if (!stats.recentSessions.length) return alert('No session data available')

    const headers = ['Session Name', 'Created Date', 'Attendees Count']
    const rows = stats.recentSessions.map((s) => [
      `"${s.name || ''}"`,
      `"${new Date(s.createdAt || Date.now()).toLocaleDateString()}"`,
      s.attendanceCount
    ])

    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `NIFES_Master_Analytics_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link
                href="/"
                className="text-xs font-semibold text-slate-500 hover:text-nifes-navy flex items-center gap-1 transition"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span>Back to Dashboard</span>
              </Link>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-nifes-navy tracking-tight">
              Fellowship Analytics & Data
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Cumulative attendance trends, session turnout, and membership growth metrics
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              disabled={loading}
              className="nifes-btn-outline text-xs py-2 px-3"
            >
              <RefreshIcon className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={exportMasterReport}
              className="nifes-btn-primary text-xs py-2 px-3"
            >
              <DownloadIcon className="w-3.5 h-3.5" />
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* 4 Primary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <div className="nifes-card p-6 text-center hover:border-nifes-navy/30">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto mb-3">
              <UsersIcon className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Members</span>
            <div className="text-3xl sm:text-4xl font-black text-nifes-navy mt-1">
              <CountUp end={stats.totalMembers} duration={1.5} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Registered in database</p>
          </div>

          <div className="nifes-card p-6 text-center hover:border-emerald-500/30">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <UserCheckIcon className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Attendances</span>
            <div className="text-3xl sm:text-4xl font-black text-emerald-600 mt-1">
              <CountUp end={stats.totalAttendance} duration={1.5} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Lifetime check-in events</p>
          </div>

          <div className="nifes-card p-6 text-center hover:border-purple-500/30">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto mb-3">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Sessions</span>
            <div className="text-3xl sm:text-4xl font-black text-purple-600 mt-1">
              <CountUp end={stats.totalSessions} duration={1.5} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Services held</p>
          </div>

          <div className="nifes-card p-6 text-center hover:border-amber-500/30">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-3">
              <SparklesIcon className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Avg. Turnout</span>
            <div className="text-3xl sm:text-4xl font-black text-amber-600 mt-1">
              <CountUp end={stats.averageAttendance} duration={1.5} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Attendees per service</p>
          </div>
        </div>

        {/* 2-Column Analytics Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Recent Sessions List (7 cols) */}
          <div className="lg:col-span-7 nifes-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-nifes-navy text-base">Recent Service Turnouts</h3>
                <p className="text-xs text-slate-500">Attendance comparison across recent meetings</p>
              </div>
              <span className="nifes-badge bg-slate-100 text-slate-700">Last {stats.recentSessions.length} Services</span>
            </div>

            <div className="space-y-3">
              {stats.recentSessions.length > 0 ? (
                stats.recentSessions.map((s) => {
                  const maxAttendance = Math.max(...stats.recentSessions.map((x) => x.attendanceCount), 1)
                  const percentage = Math.round((s.attendanceCount / maxAttendance) * 100)

                  return (
                    <div
                      key={s._id}
                      className="p-4 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 transition"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-slate-800 text-sm">{s.name}</span>
                        <div className="flex items-center gap-1.5 font-black text-sm text-nifes-navy">
                          <span>{s.attendanceCount}</span>
                          <span className="text-xs font-normal text-slate-500">present</span>
                        </div>
                      </div>

                      {/* Visual turnout bar */}
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-nifes-navy to-amber-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>

                      <div className="text-[11px] text-slate-400 mt-1.5">
                        {new Date(s.createdAt || Date.now()).toLocaleDateString('en-GB', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs">
                  No session history recorded yet.
                </div>
              )}
            </div>
          </div>

          {/* Fellowship Health & Retention (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="nifes-card p-6">
              <h3 className="font-bold text-nifes-navy text-base mb-1">Growth & Retention</h3>
              <p className="text-xs text-slate-500 mb-5">Membership engagement metrics</p>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-xs font-semibold text-slate-500">First-Time Visitors Recorded</span>
                  <div className="text-2xl font-black text-amber-600 mt-1">
                    {stats.firstTimersEver}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Members whose record count is 1</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-xs font-semibold text-slate-500">Returning Member Rate</span>
                  <div className="text-2xl font-black text-emerald-600 mt-1">
                    {stats.totalMembers > 0
                      ? `${Math.round(((stats.totalMembers - stats.firstTimersEver) / stats.totalMembers) * 100)}%`
                      : '0%'}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Regular attendees with multiple check-ins</p>
                </div>
              </div>
            </div>

            <div className="nifes-card p-6 bg-gradient-to-br from-nifes-navy to-nifes-navy-light text-white">
              <h4 className="font-bold text-base mb-2">Need to export custom reports?</h4>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                You can export filtered attendance sheets per service from the main roll call table with one click.
              </p>
              <Link
                href="/"
                className="nifes-btn-gold text-xs py-2 px-4 inline-flex"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p className="font-semibold text-nifes-navy">Nigeria Fellowship of Evangelical Students (NIFES)</p>
        <p className="mt-1 text-slate-400 italic font-serif">&quot;...that they may know Christ and make Him known.&quot;</p>
      </footer>
    </div>
  )
}
