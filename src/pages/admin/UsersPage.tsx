import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { admin as adminApi, type AdminUser } from '../../api/client'

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tempPassword, setTempPassword] = useState<string | null>(null)

  useEffect(() => {
    adminApi.listUsers()
      .then(res => setUsers(res.users))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const handleToggleStatus = async (user: AdminUser) => {
    const newStatus = user.status === 'active' ? 'disabled' : 'active'
    if (!confirm(`${newStatus === 'disabled' ? 'Disable' : 'Enable'} ${user.name}?`)) return
    try {
      await adminApi.updateUserStatus(user.id, newStatus)
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: newStatus } : u))
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed') }
  }

  const handleReset = async (user: AdminUser) => {
    if (!confirm(`Reset credentials for ${user.name}?`)) return
    try {
      const res = await adminApi.resetUser(user.id)
      setTempPassword(res.temp_password)
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed') }
  }

  const handleToggleRole = async (user: AdminUser) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin'
    if (!confirm(`Change ${user.name}'s role to ${newRole}?`)) return
    try {
      await adminApi.updateUserRole(user.id, newRole)
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: newRole } : u))
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed') }
  }

  const handleDelete = async (user: AdminUser) => {
    if (!confirm(`Delete ${user.name}? This cannot be undone.`)) return
    try {
      await adminApi.deleteUser(user.id)
      setUsers(prev => prev.filter(u => u.id !== user.id))
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed') }
  }

  const btnClass = "text-[11px] px-3 py-1 rounded-md border transition-colors cursor-pointer"

  return (
    <div className="min-h-screen bg-bg-page">
      <header className="bg-bg-surface border-b border-border">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center gap-4">
          <Link to="/admin" className="text-navy hover:underline text-[13px]">&larr; Admin</Link>
          <h1 className="text-[15px] font-semibold text-text-primary">Users</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 py-6">
        {error && <div className="bg-red-bg text-red text-[13px] rounded-lg p-3 mb-4">{error}</div>}

        {tempPassword && (
          <div className="bg-[#FAF0D7] border border-[#E4D5A8] text-[#7A5C10] text-[13px] rounded-xl p-4 mb-4">
            <p className="font-medium mb-1">Temporary password:</p>
            <code className="bg-[#F5E8C4] px-2 py-1 rounded font-mono text-[14px]">{tempPassword}</code>
            <p className="mt-2 text-[11px]">Share this with the user. They should change it after logging in.</p>
            <button onClick={() => setTempPassword(null)} className="mt-2 text-[11px] font-medium hover:underline cursor-pointer bg-transparent border-none text-[#7A5C10]">Dismiss</button>
          </div>
        )}

        {loading ? (
          <p className="text-center text-text-muted py-12">Loading...</p>
        ) : (
          <div className="space-y-3">
            {users.map(u => (
              <div key={u.id} className="bg-bg-surface border border-border rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-[13px] font-semibold text-text-primary">{u.name}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                        u.role === 'admin' ? 'bg-[#F0F0FF] text-[#534AB7]' : 'bg-bg-muted text-text-muted'
                      }`}>{u.role}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                        u.status === 'active' ? 'bg-[#E1F5EE] text-[#0F6E56]' : 'bg-red-bg text-red'
                      }`}>{u.status}</span>
                    </div>
                    <p className="text-[12px] text-text-muted mt-0.5">{u.email}</p>
                    <p className="text-[11px] text-text-muted mt-1">{u.account_count} TOTP accounts</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-3 flex-wrap">
                  <button onClick={() => handleToggleStatus(u)} className={`${btnClass} ${u.status === 'active' ? 'border-red/20 text-red hover:bg-red-bg' : 'border-[#0F6E56]/20 text-[#0F6E56] hover:bg-[#E1F5EE]'}`}>
                    {u.status === 'active' ? 'Disable' : 'Enable'}
                  </button>
                  <button onClick={() => handleReset(u)} className={`${btnClass} border-[#BA7517]/20 text-[#BA7517] hover:bg-[#FAF0D7]`}>Reset</button>
                  <button onClick={() => handleToggleRole(u)} className={`${btnClass} border-[#534AB7]/20 text-[#534AB7] hover:bg-[#F0F0FF]`}>{u.role === 'admin' ? 'Demote' : 'Promote'}</button>
                  <button onClick={() => handleDelete(u)} className={`${btnClass} border-red/20 text-red hover:bg-red-bg`}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
