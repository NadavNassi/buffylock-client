import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function UnlockPage() {
  const [pin, setPIN] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { unlock, logout } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await unlock(pin)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unlock failed')
      setPIN('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-page flex items-center justify-center p-4">
      <div className="w-full max-w-xs">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-navy rounded-[14px] flex items-center justify-center mx-auto mb-4">
            <svg viewBox="0 0 17 17" fill="none" className="w-6 h-6">
              <path d="M8.5 2L11.2 5.2H14V9L11.2 12.5L8.5 15L5.8 12.5L3 9V5.2H5.8L8.5 2Z" stroke="#6AABF0" strokeWidth="1.3" fill="none"/>
              <circle cx="8.5" cy="8.5" r="2.2" fill="#6AABF0"/>
            </svg>
          </div>
          <h1 className="text-[20px] font-semibold text-text-primary tracking-tight">Locked</h1>
          <p className="text-text-muted text-[13px] mt-1">Enter your PIN to unlock</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-bg text-red text-[13px] rounded-lg p-3">{error}</div>
          )}

          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={e => setPIN(e.target.value)}
            className="w-full h-12 bg-bg-surface border border-border rounded-xl px-4 text-center text-[24px] font-mono tracking-[0.5em] text-text-primary outline-none focus:border-border-hover"
            autoFocus
            required
          />

          <button
            type="submit"
            disabled={loading || !pin}
            className="w-full h-9 bg-navy text-white rounded-lg text-[13px] font-medium hover:bg-navy-hover disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? 'Unlocking...' : 'Unlock'}
          </button>

          <button
            type="button"
            onClick={logout}
            className="w-full text-[12px] text-text-muted hover:text-text-secondary transition-colors cursor-pointer bg-transparent border-none"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  )
}
