import React, { useState } from 'react'
import QRCode from 'react-qr-code'
import Image from 'next/image'
import { QrCodeIcon, MaximizeIcon, CopyIcon, CheckIcon, XIcon, CalendarIcon } from './Icons'

export default function QRCodeCard({ session, fallbackApiUrl }) {
  const [copied, setCopied] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  if (!session) {
    return (
      <div className="nifes-card p-8 text-center flex flex-col items-center justify-center min-h-[360px]">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
          <QrCodeIcon className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-nifes-navy mb-2">No Active Fellowship Session</h3>
        <p className="text-sm text-slate-500 max-w-sm mb-4">
          Create or activate a fellowship service session below to generate an attendance QR code for members to scan.
        </p>
      </div>
    )
  }

  const frontendUrl = typeof window !== 'undefined' ? window.location.origin : 'http://nifesapp.vercel.app'
  const sessionId = session._id || session.id
  const attendUrl = `${frontendUrl}/attend/${sessionId}`
  const qrValue = session.qrData || attendUrl

  function handleCopy() {
    navigator.clipboard.writeText(attendUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <>
      <div className="nifes-card overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-nifes-navy to-nifes-navy-light text-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">Active Service QR</span>
            </div>
            <button
              onClick={() => setFullscreen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white px-2.5 py-1.5 rounded-lg transition"
              title="Open Projector Mode"
            >
              <MaximizeIcon className="w-3.5 h-3.5" />
              <span>Projector Mode</span>
            </button>
          </div>
          <h2 className="text-lg font-bold mt-2 text-white truncate">{session.name || 'Fellowship Meeting'}</h2>
          <div className="flex items-center gap-1.5 text-xs text-slate-300 mt-1">
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>{new Date(session.createdAt || Date.now()).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>

        {/* QR Code Container */}
        <div className="p-6 text-center bg-slate-50/50">
          <div className="inline-block p-4 bg-white rounded-2xl shadow-sm border border-slate-200">
            <QRCode value={qrValue} size={180} />
          </div>

          <p className="mt-4 text-xs font-medium text-slate-500">
            Members can scan this with any camera or QR scanner
          </p>

          {/* Action Link & Copy Button */}
          <div className="mt-4 flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 text-left">
            <input
              type="text"
              readOnly
              value={attendUrl}
              className="bg-transparent text-xs text-slate-600 flex-1 truncate px-2 outline-none font-mono select-all"
            />
            <button
              onClick={handleCopy}
              className="nifes-btn-primary text-xs py-1.5 px-3 flex-shrink-0"
            >
              {copied ? (
                <>
                  <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <CopyIcon className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen / Projector Mode Modal */}
      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-nifes-navy-dark/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-white transition-opacity duration-200">
          <button
            onClick={() => setFullscreen(false)}
            className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
            title="Exit Projector Mode"
          >
            <XIcon className="w-6 h-6" />
          </button>

          <div className="text-center max-w-xl mx-auto mb-8">
            <div className="w-20 h-20 relative mx-auto mb-4 bg-white p-2 rounded-2xl shadow-lg">
              <Image src="/nifes-logo.png" alt="NIFES Logo" fill className="object-contain" priority />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
              Fellowship Attendance Check-in
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-4 tracking-tight">
              {session.name || 'Fellowship Service'}
            </h1>
            <p className="text-slate-300 text-sm mt-2">
              Scan with your mobile phone camera to record your attendance today
            </p>
          </div>

          <div className="p-8 bg-white rounded-3xl shadow-2xl border-4 border-amber-400/30">
            <QRCode value={qrValue} size={280} />
          </div>

          <div className="mt-8 flex items-center gap-3">
            <button
              onClick={handleCopy}
              className="nifes-btn-gold text-sm px-6 py-3"
            >
              {copied ? (
                <>
                  <CheckIcon className="w-4 h-4 text-emerald-400" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <CopyIcon className="w-4 h-4" />
                  <span>Copy Attendance Link</span>
                </>
              )}
            </button>
            <button
              onClick={() => setFullscreen(false)}
              className="nifes-btn-secondary bg-white/10 text-white hover:bg-white/20 text-sm px-6 py-3"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  )
}
