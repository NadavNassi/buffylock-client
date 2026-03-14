import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { code } = useParams<{ code: string }>()
  const [form, setForm] = useState({
    invite_code: code || '',
    email: '',
    password: '',
    name: '',
    pin: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/', { state: { registered: true } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }))

  return (
    <div className="min-h-screen bg-bg-page flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-navy rounded-[14px] flex items-center justify-center mx-auto mb-4">
            <svg viewBox="0 0 17 17" fill="none" className="w-6 h-6">
              <path d="M8.5 2L11.2 5.2H14V9L11.2 12.5L8.5 15L5.8 12.5L3 9V5.2H5.8L8.5 2Z" stroke="#6AABF0" strokeWidth="1.3" fill="none"/>
              <circle cx="8.5" cy="8.5" r="2.2" fill="#6AABF0"/>
            </svg>
          </div>
          <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">BuffyLock</h1>
          <p className="text-text-muted text-[13px] mt-1">Create your account</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-bg-surface rounded-2xl border border-border p-6 space-y-4">
          {error && (
            <div className="bg-red-bg text-red text-[13px] rounded-lg p-3">{error}</div>
          )}

          {!code && (
            <div>
              <label htmlFor="invite" className="block text-[12px] font-medium text-text-secondary mb-1">Invite Code</label>
              <input
                id="invite"
                value={form.invite_code}
                onChange={update('invite_code')}
                className="w-full h-9 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
                required
              />
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-[12px] font-medium text-text-secondary mb-1">Name</label>
            <input
              id="name"
              value={form.name}
              onChange={update('name')}
              className="w-full h-9 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-[12px] font-medium text-text-secondary mb-1">Email</label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={update('email')}
              className="w-full h-9 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-[12px] font-medium text-text-secondary mb-1">Password</label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={update('password')}
              className="w-full h-9 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
              required
              minLength={8}
            />
          </div>

          <div>
            <label htmlFor="pin" className="block text-[12px] font-medium text-text-secondary mb-1">App Lock PIN</label>
            <input
              id="pin"
              type="password"
              inputMode="numeric"
              value={form.pin}
              onChange={update('pin')}
              placeholder="Optional — set later in settings"
              className="w-full h-9 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-9 bg-navy text-white rounded-lg text-[13px] font-medium hover:bg-navy-hover disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>

          <p className="text-center text-[12px] text-text-muted">
            Already have an account? <Link to="/" className="text-navy hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
