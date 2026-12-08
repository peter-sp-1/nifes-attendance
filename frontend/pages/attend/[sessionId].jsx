import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import Image from 'next/image'
import {
  UserCheckIcon,
  UserPlusIcon,
  SearchIcon,
  CheckIcon,
  CalendarIcon,
  SparklesIcon,
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  ArrowLeftIcon,
  WhatsAppIcon
} from '../../components/Icons'

export default function AttendPage() {
  const router = useRouter()
  const { sessionId } = router.query

  const apiUrl = process.env.API_URL || 'https://nifes-attendance.onrender.com'

  const [session, setSession] = useState(null)
  const [mode, setMode] = useState('existing') // 'existing' | 'new'

  // Existing member search
  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [filteredMembers, setFilteredMembers] = useState([])
  const [selectedMember, setSelectedMember] = useState(null)

  // New member form
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')

  // State
  const [loading, setLoading] = useState(false)
  const [successData, setSuccessData] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (sessionId) {
      axios
        .get(`${apiUrl}/api/sessions/${sessionId}`)
        .then((res) => setSession(res.data))
        .catch((err) => console.error('Error fetching session:', err))
    }
  }, [sessionId, apiUrl])

  useEffect(() => {
    if (mode === 'existing') {
      axios
        .get(`${apiUrl}/api/members`)
        .then((res) => setMembers(res.data.members || []))
        .catch((err) => console.error('Error fetching members:', err))
    }
  }, [mode, apiUrl])

  useEffect(() => {
    if (search.trim()) {
      const q = search.toLowerCase()
      const matches = members.filter(
        (m) =>
          (m.name && m.name.toLowerCase().includes(q)) ||
          (m.phone && m.phone.includes(q)) ||
          (m.email && m.email.toLowerCase().includes(q))
      )
      setFilteredMembers(matches.slice(0, 6))
    } else {
      setFilteredMembers([])
    }
  }, [search, members])

  async function handleMarkExisting(member) {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await axios.post(`${apiUrl}/api/scan`, {
        name: member.name,
        phone: member.phone,
        email: member.email,
        address: member.address,
        sessionId
      })

      setSuccessData({
        name: member.name,
        message: res.data.message || 'Attendance recorded successfully!',
        isNew: false
      })
    } catch (err) {
      const msg = err?.response?.data?.error || err.message || 'Failed to mark attendance'
      setErrorMsg(msg)
    } finally {
      setLoading(false)
    }
  }

  async function handleRegisterNew(e) {
    e.preventDefault()
    if (!name.trim() || !phone.trim()) {
      setErrorMsg('Full name and phone number are required.')
      return
    }

    setLoading(true)
    setErrorMsg('')

    try {
      const res = await axios.post(`${apiUrl}/api/scan`, {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        sessionId
      })

      setSuccessData({
        name: name.trim(),
        message: res.data.message || 'Welcome to NIFES! Registered and marked present.',
        isNew: true
      })
    } catch (err) {
      const msg = err?.response?.data?.error || err.message || 'Registration failed'
      setErrorMsg(msg)
    } finally {
      setLoading(false)
    }
  }

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center text-slate-500 text-sm">Loading attendance portal...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50 flex flex-col justify-between py-6 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto my-auto">
        {/* Fellowship Header Card */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 relative mx-auto mb-3 bg-white p-2 rounded-2xl shadow-card border border-slate-200">
            <Image src="/nifes-logo.png" alt="NIFES Logo" fill className="object-contain" priority />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-3 py-1 rounded-full border border-amber-200">
            NIFES Fellowship Check-in
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-nifes-navy mt-3 tracking-tight">
            {session?.name || 'Fellowship Meeting'}
          </h1>
          <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>
              {session?.createdAt
                ? new Date(session.createdAt).toLocaleDateString('en-GB', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })
                : 'Welcome to Fellowship'}
            </span>
          </p>
        </div>

        {/* Success Card Overlay */}
        {successData ? (
          <div className="nifes-card p-8 text-center border-2 border-emerald-500/20 shadow-xl">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-sm">
              <CheckIcon className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-black text-nifes-navy">
              {successData.isNew ? 'Welcome to NIFES!' : 'Checked In!'}
            </h2>
            <p className="text-sm font-semibold text-emerald-700 mt-1">
              {successData.name}
            </p>
            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              {successData.message}
            </p>

            <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
              <p className="text-xs text-slate-500 italic font-serif">
                &quot;The Lord bless you and keep you; the Lord make His face shine upon you.&quot;
              </p>

              <button
                onClick={() => {
                  setSuccessData(null)
                  setSelectedMember(null)
                  setSearch('')
                  setName('')
                  setPhone('')
                  setEmail('')
                  setAddress('')
                }}
                className="nifes-btn-primary w-full text-xs py-2.5"
              >
                Done / Check-in Another
              </button>
            </div>
          </div>
        ) : (
          /* Check-in Form Card */
          <div className="nifes-card shadow-xl overflow-hidden border border-slate-200">
            {/* Mode Toggle */}
            <div className="flex border-b border-slate-200 bg-slate-50 p-1.5">
              <button
                type="button"
                onClick={() => { setMode('existing'); setErrorMsg(''); setSelectedMember(null) }}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
                  mode === 'existing'
                    ? 'bg-white text-nifes-navy shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <UserCheckIcon className="w-4 h-4 text-emerald-600" />
                <span>Returning Member</span>
              </button>
              <button
                type="button"
                onClick={() => { setMode('new'); setErrorMsg(''); setSelectedMember(null) }}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
                  mode === 'new'
                    ? 'bg-white text-nifes-navy shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <SparklesIcon className="w-4 h-4 text-amber-500" />
                <span>First Timer / New</span>
              </button>
            </div>

            <div className="p-6">
              {/* Error Banner */}
              {errorMsg && (
                <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
                  {errorMsg}
                </div>
              )}

              {/* Returning Member Mode */}
              {mode === 'existing' && (
                <div className="space-y-4">
                  <div className="relative">
                    <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Type your name, phone, or email..."
                      className="nifes-input pl-10"
                      autoFocus
                    />
                  </div>

                  {/* Matching Member Pills */}
                  {filteredMembers.length > 0 && (
                    <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-56 overflow-y-auto bg-white shadow-sm">
                      {filteredMembers.map((m) => (
                        <div
                          key={m._id}
                          onClick={() => setSelectedMember(m)}
                          className={`p-3 cursor-pointer text-xs flex items-center justify-between hover:bg-slate-50 transition ${
                            selectedMember?._id === m._id ? 'bg-amber-50/80 border-l-4 border-amber-500' : ''
                          }`}
                        >
                          <div>
                            <div className="font-semibold text-slate-900">{m.name}</div>
                            <div className="text-slate-500">{m.phone}</div>
                          </div>
                          <span className="text-[11px] font-bold text-nifes-navy bg-nifes-navy/10 px-2 py-0.5 rounded-md">
                            Tap to Select
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Selected Member Box */}
                  {selectedMember && (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-left">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Confirm Your Details</div>
                      <div className="font-bold text-nifes-navy text-base mt-0.5">{selectedMember.name}</div>
                      <div className="text-xs text-slate-600 mt-1">{selectedMember.phone}</div>

                      <button
                        onClick={() => handleMarkExisting(selectedMember)}
                        disabled={loading}
                        className="nifes-btn-primary w-full mt-4 text-xs py-3"
                      >
                        <UserCheckIcon className="w-4 h-4" />
                        <span>{loading ? 'Recording Attendance...' : 'Yes, That’s Me — Mark Present'}</span>
                      </button>
                    </div>
                  )}

                  {!selectedMember && search && filteredMembers.length === 0 && (
                    <div className="text-center py-6 text-slate-400 text-xs">
                      <p>No matching record found.</p>
                      <button
                        onClick={() => { setMode('new'); setName(search) }}
                        className="text-amber-600 font-bold underline mt-2 inline-block"
                      >
                        Click here to register as a new member
                      </button>
                    </div>
                  )}

                  {!search && !selectedMember && (
                    <p className="text-center text-xs text-slate-400 py-4">
                      Start typing your name or phone number to find your profile.
                    </p>
                  )}
                </div>
              )}

              {/* First Timer / New Member Mode */}
              {mode === 'new' && (
                <form onSubmit={handleRegisterNew} className="space-y-3.5 text-left">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Bro Samuel Adeyemi"
                      className="nifes-input"
                      required
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                      Phone Number (WhatsApp) *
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
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="samuel@gmail.com"
                      className="nifes-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                      Hostel / Campus Lodge
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. Block D, Room 12, Main Campus"
                      className="nifes-input"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="nifes-btn-gold w-full text-xs py-3 mt-4"
                  >
                    <SparklesIcon className="w-4 h-4" />
                    <span>{loading ? 'Submitting...' : 'Register & Check In'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="text-center text-[11px] text-slate-400 mt-6">
        Nigeria Fellowship of Evangelical Students &bull; NIFES Attendance System
      </footer>
    </div>
  )
}
