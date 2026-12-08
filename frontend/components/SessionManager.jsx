import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { CalendarIcon, ClockIcon, SparklesIcon, RefreshIcon, XIcon, CheckIcon } from './Icons'

const PRESET_PROGRAMMES = [
  'Sunday Worship Service',
  'Tuesday Bible Study',
  'Thursday Prayer Meeting',
  'Executives & Workers Meeting',
  'Special Fellowship Conference',
  'Freshers Welcome & Orientation'
]

export default function SessionManager({ apiUrl, onSessionChange }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [sessionName, setSessionName] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (!apiUrl) return
    fetchActive()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiUrl])

  async function fetchActive() {
    setRefreshing(true)
    try {
      const res = await axios.get(`${apiUrl}/api/sessions/active`)
      if (res.data) {
        const s = res.data.session || res.data
        setSession(s)
        onSessionChange && onSessionChange(s)
      }
    } catch (err) {
      console.error('Error fetching active session:', err)
    } finally {
      setRefreshing(false)
    }
  }

  async function createSession(e) {
    e?.preventDefault()
    if (!apiUrl || !sessionName.trim()) return
    setLoading(true)
    try {
      const name = sessionName.trim()
      const res = await axios.post(`${apiUrl}/api/sessions`, { name, sessionName: name })
      const s = res.data.session || res.data
      setSession(s)
      onSessionChange && onSessionChange(s)
      setShowModal(false)
      setSessionName('')
    } catch (err) {
      console.error(err)
      const msg = err?.response?.data?.error || err.message || 'Failed to create session'
      alert(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="nifes-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-nifes-navy text-base">Fellowship Session</h3>
          <p className="text-xs text-slate-500">Manage active service and attendance window</p>
        </div>
        <button
          onClick={fetchActive}
          disabled={refreshing}
          className="p-2 text-slate-400 hover:text-nifes-navy rounded-lg hover:bg-slate-100 transition"
          title="Refresh Active Session"
        >
          <RefreshIcon className={`w-4 h-4 ${refreshing ? 'animate-spin text-nifes-navy' : ''}`} />
        </button>
      </div>

      {session && session.name ? (
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="nifes-badge bg-emerald-100 text-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Live Session
            </span>
          </div>
          <h4 className="font-bold text-slate-900 text-base">{session.name}</h4>
          <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
            <div className="flex items-center gap-1">
              <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
              <span>{new Date(session.createdAt || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-1">
              <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
              <span>{new Date(session.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-5 text-center">
          <p className="text-sm font-medium text-slate-600">No session currently active</p>
          <p className="text-xs text-slate-400 mt-1">Start a new service session to begin taking roll call</p>
        </div>
      )}

      <div className="mt-4">
        <button
          onClick={() => setShowModal(true)}
          className="nifes-btn-primary w-full text-sm"
        >
          <SparklesIcon className="w-4 h-4 text-amber-400" />
          <span>Start New Service Session</span>
        </button>
      </div>

      {/* Create Session Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl border border-slate-200 transform transition-all">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-nifes-navy">Create Service Session</h3>
                <p className="text-xs text-slate-500">Choose a preset or enter a custom service title</p>
              </div>
              <button
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                onClick={() => setShowModal(false)}
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={createSession}>
              {/* Presets */}
              <div className="mb-4">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Quick Presets
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_PROGRAMMES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSessionName(preset)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition ${
                        sessionName === preset
                          ? 'bg-nifes-navy text-white border-nifes-navy font-semibold shadow-sm'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Input */}
              <div className="mb-6">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Service / Meeting Title
                </label>
                <input
                  type="text"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                  placeholder="e.g. Sunday Worship & Communion Service"
                  className="nifes-input"
                  required
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="nifes-btn-secondary text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !sessionName.trim()}
                  className="nifes-btn-primary text-sm px-5"
                >
                  {loading ? 'Starting...' : 'Activate Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
