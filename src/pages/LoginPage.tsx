import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/vault')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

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
          <p className="text-text-muted text-[13px] mt-1">Sign in to your vault</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-bg-surface rounded-2xl border border-border p-6 space-y-4">
          {error && (
            <div className="bg-red-bg text-red text-[13px] rounded-lg p-3">{error}</div>
          )}

          <div>
            <label htmlFor="email" className="block text-[12px] font-medium text-text-secondary mb-1">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full h-9 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-[12px] font-medium text-text-secondary mb-1">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full h-9 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-9 bg-navy text-white rounded-lg text-[13px] font-medium hover:bg-navy-hover disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

          <p className="text-center text-[12px] text-text-muted">
            Have an invite? <Link to="/register" className="text-navy hover:underline">Register</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
