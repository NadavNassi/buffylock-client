import { useState } from 'react'
import { Link } from 'react-router-dom'
import { user as userApi } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function SettingsPage() {
  const { user } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [currentPIN, setCurrentPIN] = useState('')
  const [newPIN, setNewPIN] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const showFeedback = (msg: string, isError = false) => {
    if (isError) { setError(msg); setMessage('') }
    else { setMessage(msg); setError('') }
    setTimeout(() => { setMessage(''); setError('') }, 3000)
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const data: Record<string, string> = {}
      if (name !== user?.name) data.name = name
      if (newPassword) {
        data.current_password = currentPassword
        data.new_password = newPassword
      }
      if (Object.keys(data).length === 0) return
      await userApi.updateProfile(data)
      setCurrentPassword('')
      setNewPassword('')
      showFeedback('Profile updated')
    } catch (err) {
      showFeedback(err instanceof Error ? err.message : 'Update failed', true)
    }
  }

  const handleUpdatePIN = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await userApi.updatePIN({ current_pin: currentPIN || undefined, new_pin: newPIN })
      setCurrentPIN('')
      setNewPIN('')
      showFeedback('PIN updated')
    } catch (err) {
      showFeedback(err instanceof Error ? err.message : 'PIN update failed', true)
    }
  }

  const inputClass = "w-full h-9 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
  const labelClass = "block text-[12px] font-medium text-text-secondary mb-1"

  return (
    <div className="min-h-screen bg-bg-page">
      <header className="bg-bg-surface border-b border-border">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center gap-4">
          <Link to="/vault" className="text-navy hover:underline text-[13px]">&larr; Back</Link>
          <h1 className="text-[15px] font-semibold text-text-primary">Settings</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 py-6 space-y-6">
        {message && <div className="bg-[#E8F5E9] text-[#2E7D32] text-[13px] rounded-lg p-3">{message}</div>}
        {error && <div className="bg-red-bg text-red text-[13px] rounded-lg p-3">{error}</div>}

        <form onSubmit={handleUpdateProfile} className="bg-bg-surface rounded-2xl border border-border p-6 space-y-4">
          <h2 className="text-[14px] font-semibold text-text-primary">Profile</h2>

          <div>
            <label className={labelClass}>Name</label>
            <input value={name} onChange={e => setName(e.target.value)} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Email</label>
            <input value={user?.email || ''} disabled className={`${inputClass} !bg-bg-page !text-text-muted`} />
          </div>

          <hr className="border-border" />
          <h3 className="text-[13px] font-medium text-text-secondary">Change password</h3>

          <div>
            <label className={labelClass}>Current password</label>
            <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>New password</label>
            <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={8} className={inputClass} />
          </div>

          <button type="submit" className="h-9 bg-navy text-white text-[13px] font-medium px-4 rounded-lg hover:bg-navy-hover transition-colors cursor-pointer">
            Save changes
          </button>
        </form>

        <form onSubmit={handleUpdatePIN} className="bg-bg-surface rounded-2xl border border-border p-6 space-y-4">
          <h2 className="text-[14px] font-semibold text-text-primary">App Lock PIN</h2>

          <div>
            <label className={labelClass}>Current PIN</label>
            <input type="password" inputMode="numeric" value={currentPIN} onChange={e => setCurrentPIN(e.target.value)} placeholder="Leave empty if no PIN set" className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>New PIN</label>
            <input type="password" inputMode="numeric" value={newPIN} onChange={e => setNewPIN(e.target.value)} className={inputClass} required />
          </div>

          <button type="submit" className="h-9 bg-navy text-white text-[13px] font-medium px-4 rounded-lg hover:bg-navy-hover transition-colors cursor-pointer">
            Update PIN
          </button>
        </form>
      </main>
    </div>
  )
}
