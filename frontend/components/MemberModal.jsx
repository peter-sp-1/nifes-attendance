import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { XIcon, SearchIcon, UserCheckIcon, UserPlusIcon, SparklesIcon, CheckIcon } from './Icons'

export default function MemberModal({ open, onClose, apiUrl, sessionId, onMarked }) {
  const [activeTab, setActiveTab] = useState('existing') // 'existing' or 'new'
  const [search, setSearch] = useState('')
  const [members, setMembers] = useState([])
  const [filtered, setFiltered] = useState([])
  const [selectedMember, setSelectedMember] = useState(null)

  // New Member form state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')

  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState(null) // { type: 'success' | 'error', message }

  useEffect(() => {
    if (open) {
      fetchMembers()
      setFeedback(null)
      setSelectedMember(null)
      setName('')
      setEmail('')
      setPhone('')
      setAddress('')
      setSearch('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (search.trim()) {
      const q = search.toLowerCase()
      setFiltered(
        members.filter(
          (m) =>
            (m.name && m.name.toLowerCase().includes(q)) ||
            (m.phone && m.phone.includes(q)) ||
            (m.email && m.email.toLowerCase().includes(q))
        ).slice(0, 8)
      )
    } else {
      setFiltered([])
    }
  }, [search, members])

  async function fetchMembers() {
    if (!apiUrl) return
    try {
      const res = await axios.get(`${apiUrl}/api/members`)
      setMembers(res.data.members || [])
    } catch (err) {
      console.error('Error fetching members:', err)
    }
  }

  async function handleMarkExisting(member) {
    if (!sessionId) {
      setFeedback({ type: 'error', message: 'No active session. Please create or start a session first.' })
      return
    }

    setLoading(true)
    setFeedback(null)

    try {
      const res = await axios.post(`${apiUrl}/api/scan`, {
        name: member.name,
        phone: member.phone,
        email: member.email,
        address: member.address,
        sessionId
      })

      setFeedback({ type: 'success', message: res.data.message || 'Attendance recorded successfully!' })
      onMarked && onMarked()
      setTimeout(() => {
        onClose()
      }, 1200)
    } catch (err) {
      const msg = err?.response?.data?.error || err.message || 'Failed to mark attendance'
      setFeedback({ type: 'error', message: msg })
    } finally {
      setLoading(false)
    }
  }

  async function handleRegisterNew(e) {
    e.preventDefault()
    if (!sessionId) {
      setFeedback({ type: 'error', message: 'No active session. Please create or start a session first.' })
      return
    }
    if (!phone.trim()) {
      setFeedback({ type: 'error', message: 'Phone number is required.' })
      return
    }

    setLoading(true)
    setFeedback(null)

    try {
      const res = await axios.post(`${apiUrl}/api/scan`, {
        name: name.trim() || 'New Member',
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        sessionId
      })

      setFeedback({ type: 'success', message: res.data.message || 'Member registered & marked present!' })
      onMarked && onMarked()
      setTimeout(() => {
        onClose()
      }, 1200)
    } catch (err) {
      const msg = err?.response?.data?.error || err.message || 'Registration failed'
      setFeedback({ type: 'error', message: msg })
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="modal-backdrop">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
        {/* Header */}
        <div className="bg-gradient-to-r from-nifes-navy to-nifes-navy-light text-white p-5 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg">Mark Fellowship Attendance</h3>
            <p className="text-xs text-slate-300">Quickly record check-in for this service</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-50 p-1.5">
          <button
            type="button"
            onClick={() => { setActiveTab('existing'); setFeedback(null) }}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'existing'
                ? 'bg-white text-nifes-navy shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheckIcon className="w-4 h-4 text-emerald-600" />
            <span>Mark Existing Member</span>
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('new'); setFeedback(null) }}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'new'
                ? 'bg-white text-nifes-navy shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlusIcon className="w-4 h-4 text-amber-600" />
            <span>Register New Member</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* Feedback banner */}
          {feedback && (
            <div className={`mb-4 p-3 rounded-xl text-xs flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}>
              {feedback.type === 'success' ? (
                <CheckIcon className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <XIcon className="w-4 h-4 text-rose-600 flex-shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {activeTab === 'existing' && (
            <div className="space-y-4">
              <div className="relative">
                <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, phone or email..."
                  className="nifes-input pl-10"
                  autoFocus
                />
              </div>

              {/* Suggestions */}
              {filtered.length > 0 && (
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-52 overflow-y-auto bg-white shadow-sm">
                  {filtered.map((m) => (
                    <div
                      key={m._id}
                      onClick={() => setSelectedMember(m)}
                      className={`p-3 cursor-pointer text-xs flex items-center justify-between hover:bg-slate-50 transition ${
                        selectedMember?._id === m._id ? 'bg-amber-50/80 border-l-4 border-amber-500' : ''
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-slate-900">{m.name}</div>
                        <div className="text-slate-500">{m.phone || m.email || 'No contact'}</div>
                      </div>
                      <span className="text-[11px] font-medium text-nifes-navy bg-nifes-navy/10 px-2 py-0.5 rounded-md">
                        Select
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Selected member confirmation box */}
              {selectedMember && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Selected Member</span>
                  <div className="font-bold text-nifes-navy text-sm mt-0.5">{selectedMember.name}</div>
                  <div className="text-xs text-slate-600 mt-1">{selectedMember.phone} • {selectedMember.email || 'No email'}</div>
                  {selectedMember.address && (
                    <div className="text-xs text-slate-500 mt-0.5">Lodge: {selectedMember.address}</div>
                  )}

                  <button
                    onClick={() => handleMarkExisting(selectedMember)}
                    disabled={loading}
                    className="nifes-btn-primary w-full mt-3 text-xs"
                  >
                    {loading ? 'Recording...' : 'Confirm & Mark Present'}
                  </button>
                </div>
              )}

              {!selectedMember && search && filtered.length === 0 && (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No member found. Switch to &quot;Register New Member&quot; to add them.
                </div>
              )}
            </div>
          )}

          {activeTab === 'new' && (
            <form onSubmit={handleRegisterNew} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sister Grace Adeleke"
                  className="nifes-input"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08012345678"
                    className="nifes-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="grace@example.com"
                    className="nifes-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Hostel / Campus Lodge Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Block C, Dan Fodio Hall"
                  className="nifes-input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="nifes-btn-gold w-full text-xs py-3 mt-4"
              >
                <SparklesIcon className="w-4 h-4" />
                <span>{loading ? 'Registering...' : 'Register & Mark Present'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
