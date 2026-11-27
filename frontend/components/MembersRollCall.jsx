import React, { useState, useEffect, useMemo, useRef } from 'react'
import axios from 'axios'
import {
  SearchIcon,
  DownloadIcon,
  WhatsAppIcon,
  UsersIcon,
  SparklesIcon,
  RefreshIcon,
  ChevronUpIcon,
  UserPlusIcon
} from './Icons'

const PAGE_SIZE = 15

export default function MembersRollCall({
  apiUrl,
  currentSession,
  stats,
  refreshStats,
  onOpenManualMark
}) {
  const [members, setMembers] = useState([])
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all') // 'all', 'present', 'first-timers', 'absent'
  const [loading, setLoading] = useState(false)
  const [displayLimit, setDisplayLimit] = useState(PAGE_SIZE)
  const [loadingMore, setLoadingMore] = useState(false)
  const sentinelRef = useRef(null)
  const tableTopRef = useRef(null)

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiUrl, currentSession])

  async function fetchData() {
    if (!apiUrl) return
    setLoading(true)
    try {
      const [mRes, aRes] = await Promise.all([
        axios.get(`${apiUrl}/api/members`),
        axios.get(`${apiUrl}/api/attendance/current`)
      ])

      setMembers(mRes.data.members || [])
      setAttendanceRecords(aRes.data || [])
      refreshStats && refreshStats()
    } catch (err) {
      console.error('Error fetching members roll call:', err)
    } finally {
      setLoading(false)
    }
  }

  // Build member status mapping
  const membersWithComputedStatus = useMemo(() => {
    const activeSessionId = currentSession && (currentSession._id || currentSession.id)

    // Count attendance per member across all time
    const lifetimeCounts = {}
    const sessionPresentMap = {}

    attendanceRecords.forEach((record) => {
      const mid = record.memberId && (record.memberId._id || record.memberId)
      const sid = record.sessionId && (record.sessionId._id || record.sessionId)

      if (mid) {
        lifetimeCounts[mid] = (lifetimeCounts[mid] || 0) + 1
        if (activeSessionId && sid === activeSessionId) {
          sessionPresentMap[mid] = record
        }
      }
    })

    return members.map((member) => {
      const mid = member._id
      const isPresentToday = Boolean(sessionPresentMap[mid])
      const totalAttended = lifetimeCounts[mid] || 0

      let status = 'absent'
      let statusLabel = 'Absent'

      if (isPresentToday) {
        if (totalAttended <= 1) {
          status = 'first-timer'
          statusLabel = 'First Timer'
        } else {
          status = 'present'
          statusLabel = 'Present'
        }
      } else {
        if (totalAttended === 0) {
          status = 'new'
          statusLabel = 'New'
        } else {
          status = 'absent'
          statusLabel = 'Absent'
        }
      }

      return {
        ...member,
        status,
        statusLabel,
        isPresentToday,
        totalAttended,
        checkInTime: sessionPresentMap[mid]?.timestamp || null
      }
    })
  }, [members, attendanceRecords, currentSession])

  // Filter & Search across full dataset
  const filteredMembers = useMemo(() => {
    return membersWithComputedStatus.filter((m) => {
      // Filter tab
      if (filter === 'present' && !m.isPresentToday) return false
      if (filter === 'first-timers' && m.status !== 'first-timer') return false
      if (filter === 'absent' && m.isPresentToday) return false

      // Search query
      if (search.trim()) {
        const query = search.toLowerCase()
        const matchesName = m.name && m.name.toLowerCase().includes(query)
        const matchesEmail = m.email && m.email.toLowerCase().includes(query)
        const matchesPhone = m.phone && m.phone.includes(query)
        const matchesAddress = m.address && m.address.toLowerCase().includes(query)
        return matchesName || matchesEmail || matchesPhone || matchesAddress
      }

      return true
    })
  }, [membersWithComputedStatus, filter, search])

  // Reset displayLimit on search or filter change
  useEffect(() => {
    setDisplayLimit(PAGE_SIZE)
  }, [search, filter])

  // Progressive infinite scroll loader via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0]
        if (first.isIntersecting && displayLimit < filteredMembers.length && !loadingMore) {
          setLoadingMore(true)
          setTimeout(() => {
            setDisplayLimit((prev) => Math.min(prev + PAGE_SIZE, filteredMembers.length))
            setLoadingMore(false)
          }, 300)
        }
      },
      { rootMargin: '140px' }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [displayLimit, filteredMembers.length, loadingMore])

  // Sliced data for 60fps fast rendering
  const displayedMembers = useMemo(() => {
    return filteredMembers.slice(0, displayLimit)
  }, [filteredMembers, displayLimit])

  // Export to CSV
  function exportCSV() {
    if (!filteredMembers.length) return alert('No member data to export')

    const sessionName = (currentSession && currentSession.name) || 'Attendance_Report'
    const headers = [
      'Full Name',
      'Phone Number',
      'Email',
      'Hostel / Lodge',
      'Status Today',
      'Total Lifetime Attendance',
      'Check-in Time'
    ]

    const rows = filteredMembers.map((m) => [
      `"${m.name || ''}"`,
      `"${m.phone || ''}"`,
      `"${m.email || ''}"`,
      `"${m.address || ''}"`,
      `"${m.statusLabel}"`,
      m.totalAttended,
      m.checkInTime ? `"${new Date(m.checkInTime).toLocaleTimeString()}"` : '""'
    ])

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute(
      'download',
      `NIFES_${sessionName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Format Nigerian phone for WhatsApp
  function getWhatsAppUrl(phone, name) {
    if (!phone) return '#'
    let cleaned = phone.replace(/\D/g, '')
    if (cleaned.startsWith('0')) {
      cleaned = '234' + cleaned.substring(1)
    }
    const message = encodeURIComponent(
      `Peace be with you ${name}! Greetings from the NIFES fellowship family. We are so glad to connect with you.`
    )
    return `https://wa.me/${cleaned}?text=${message}`
  }

  function scrollToTop() {
    tableTopRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const hasMore = displayLimit < filteredMembers.length

  return (
    <div className="nifes-card p-6" ref={tableTopRef}>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-nifes-navy text-lg sm:text-xl">Members Roll Call</h3>
            <span className="nifes-badge bg-slate-100 text-slate-700 font-mono">
              {filteredMembers.length} {filteredMembers.length === 1 ? 'member' : 'members'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Live attendance tracking, progressive scroll & instant follow-up
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {onOpenManualMark && (
            <button
              onClick={onOpenManualMark}
              className="nifes-btn-gold text-xs py-2 px-3 shadow-sm"
              title="Register or mark attendance"
            >
              <UserPlusIcon className="w-3.5 h-3.5" />
              <span>Mark Member</span>
            </button>
          )}

          <button
            onClick={fetchData}
            disabled={loading}
            className="nifes-btn-outline text-xs py-2 px-3"
            title="Refresh list"
          >
            <RefreshIcon className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={exportCSV}
            className="nifes-btn-primary text-xs py-2 px-3 shadow-sm"
            title="Export filtered list to CSV"
          >
            <DownloadIcon className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Tabs */}
      <div className="flex flex-col md:flex-row items-center gap-3 mb-5">
        <div className="relative w-full md:w-80 flex-shrink-0">
          <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email, hostel..."
            className="nifes-input pl-10 py-2.5 text-xs"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 w-full overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {[
            { id: 'all', label: 'All Members', count: membersWithComputedStatus.length },
            {
              id: 'present',
              label: 'Present Today',
              count: membersWithComputedStatus.filter((m) => m.isPresentToday).length
            },
            {
              id: 'first-timers',
              label: 'First Timers',
              count: membersWithComputedStatus.filter((m) => m.status === 'first-timer').length
            },
            {
              id: 'absent',
              label: 'Absent',
              count: membersWithComputedStatus.filter((m) => !m.isPresentToday).length
            }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`text-xs px-3.5 py-2 rounded-xl font-medium transition whitespace-nowrap flex items-center gap-1.5 ${
                filter === tab.id
                  ? 'bg-nifes-navy text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                  filter === tab.id
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Member List Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <th className="py-3 px-4">Member Name</th>
              <th className="py-3 px-4">Contact</th>
              <th className="py-3 px-4">Hostel / Lodge</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4 text-right">Follow-up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {displayedMembers.length > 0 ? (
              displayedMembers.map((member) => (
                <tr key={member._id} className="hover:bg-slate-50/90 transition-colors">
                  {/* Name & Avatar */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-nifes-navy/10 to-amber-500/10 text-nifes-navy font-bold flex items-center justify-center flex-shrink-0 text-xs border border-slate-200">
                        {(member.name || 'M').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 text-sm">{member.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {member.memberCode || `#${member._id.slice(-6)}`}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Contact */}
                  <td className="py-3.5 px-4 text-slate-600">
                    <div className="font-medium text-slate-800">{member.phone || '—'}</div>
                    <div className="text-[11px] text-slate-400 truncate max-w-[170px]">
                      {member.email || '—'}
                    </div>
                  </td>

                  {/* Address */}
                  <td className="py-3.5 px-4 text-slate-600 max-w-[190px] truncate">
                    {member.address || <span className="text-slate-400 italic">Not set</span>}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4 text-center">
                    {member.status === 'present' && (
                      <span className="nifes-badge bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Present
                      </span>
                    )}
                    {member.status === 'first-timer' && (
                      <span className="nifes-badge bg-amber-100 text-amber-800 border border-amber-200">
                        <SparklesIcon className="w-3 h-3 text-amber-600" />
                        First Timer
                      </span>
                    )}
                    {member.status === 'absent' && (
                      <span className="nifes-badge bg-slate-100 text-slate-600">
                        Absent
                      </span>
                    )}
                    {member.status === 'new' && (
                      <span className="nifes-badge bg-blue-50 text-blue-700">
                        New
                      </span>
                    )}
                  </td>

                  {/* Follow-up Action */}
                  <td className="py-3.5 px-4 text-right">
                    {member.phone ? (
                      <a
                        href={getWhatsAppUrl(member.phone, member.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 transition shadow-xs"
                        title="Chat on WhatsApp"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </a>
                    ) : (
                      <span className="text-slate-400 text-[11px]">—</span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-16 text-center text-slate-400">
                  <UsersIcon className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  <p className="text-sm font-semibold text-slate-600">
                    No members found matching your search
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Try adjusting your filters or clearing search criteria
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Infinite Scroll Sentinel & Status Bar */}
      <div ref={sentinelRef} className="mt-4 pt-4 border-t border-slate-100">
        {loadingMore && (
          <div className="flex items-center justify-center gap-2 py-3 text-xs text-slate-500">
            <span className="w-4 h-4 border-2 border-nifes-navy border-t-transparent rounded-full animate-spin"></span>
            <span>Loading more members...</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 px-1">
          <div>
            Showing <span className="font-semibold text-slate-800">{displayedMembers.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{filteredMembers.length}</span> members
            {hasMore ? (
              <span className="text-amber-600 ml-2 font-medium">(scroll down to load more)</span>
            ) : (
              <span className="text-emerald-600 ml-2 font-medium">✓ All loaded</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {hasMore && (
              <button
                onClick={() => setDisplayLimit(filteredMembers.length)}
                className="text-xs font-semibold text-nifes-navy hover:underline"
              >
                Load all ({filteredMembers.length})
              </button>
            )}

            {displayedMembers.length > PAGE_SIZE && (
              <button
                onClick={scrollToTop}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-nifes-navy bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition"
              >
                <ChevronUpIcon className="w-3.5 h-3.5" />
                <span>Top</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
