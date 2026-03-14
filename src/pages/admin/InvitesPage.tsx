import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { admin as adminApi, type InviteListItem } from '../../api/client'

export default function InvitesPage() {
  const [invites, setInvites] = useState<InviteListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newInviteURL, setNewInviteURL] = useState<string | null>(null)
  const [expiryHours, setExpiryHours] = useState<string>('')

  useEffect(() => {
    adminApi.listInvites()
      .then(res => setInvites(res.invites))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const handleCreate = async () => {
    try {
      const hours = expiryHours ? parseInt(expiryHours) : undefined
      const res = await adminApi.createInvite(hours)
      setNewInviteURL(res.invite_url)
      setExpiryHours('')
      const listRes = await adminApi.listInvites()
      setInvites(listRes.invites)
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed') }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this invite?')) return
    try {
      await adminApi.deleteInvite(id)
      setInvites(prev => prev.filter(i => i.id !== id))
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed') }
  }

  const getStatus = (invite: InviteListItem) => {
    if (invite.used_at) return { label: 'Used', cls: 'bg-bg-muted text-text-muted' }
    if (invite.expires_at && new Date(invite.expires_at) < new Date()) return { label: 'Expired', cls: 'bg-red-bg text-red' }
    return { label: 'Active', cls: 'bg-[#E1F5EE] text-[#0F6E56]' }
  }

  return (
    <div className="min-h-screen bg-bg-page">
      <header className="bg-bg-surface border-b border-border">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center gap-4">
          <Link to="/admin" className="text-navy hover:underline text-[13px]">&larr; Admin</Link>
          <h1 className="text-[15px] font-semibold text-text-primary">Invites</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 py-6">
        {error && <div className="bg-red-bg text-red text-[13px] rounded-lg p-3 mb-4">{error}</div>}

        <div className="bg-bg-surface border border-border rounded-xl p-4 mb-6">
          <h2 className="text-[14px] font-semibold text-text-primary mb-3">Create Invite</h2>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="block text-[11px] text-text-muted mb-1">Expires in (hours, optional)</label>
              <input
                type="number"
                value={expiryHours}
                onChange={e => setExpiryHours(e.target.value)}
                placeholder="No expiry"
                min="1"
                className="w-full h-8 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
              />
            </div>
            <button onClick={handleCreate} className="h-8 bg-navy text-white text-[12px] font-medium px-4 rounded-lg hover:bg-navy-hover transition-colors cursor-pointer">
              Create
            </button>
          </div>

          {newInviteURL && (
            <div className="mt-3 bg-[#E1F5EE] border border-[#B8E0D0] rounded-lg p-3">
              <p className="text-[11px] text-[#0F6E56] mb-1">Invite link created:</p>
              <div className="flex items-center gap-2">
                <code className="text-[12px] font-mono text-[#0F6E56] break-all flex-1">{newInviteURL}</code>
                <button onClick={() => navigator.clipboard.writeText(newInviteURL)} className="text-[11px] text-[#0F6E56] hover:underline shrink-0 cursor-pointer bg-transparent border-none">Copy</button>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <p className="text-center text-text-muted py-12">Loading...</p>
        ) : invites.length === 0 ? (
          <p className="text-center text-text-muted py-12">No invites yet</p>
        ) : (
          <div className="space-y-3">
            {invites.map(inv => {
              const status = getStatus(inv)
              return (
                <div key={inv.id} className="bg-bg-surface border border-border rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${status.cls}`}>{status.label}</span>
                        <span className="text-[11px] text-text-muted">by {inv.created_by_name}</span>
                      </div>
                      <code className="text-[11px] font-mono text-text-muted break-all">{inv.code.slice(0, 16)}...</code>
                      {inv.used_by_name && <p className="text-[11px] text-text-muted mt-1">Used by {inv.used_by_name}</p>}
                      {inv.expires_at && <p className="text-[11px] text-text-muted mt-1">Expires: {new Date(inv.expires_at).toLocaleString()}</p>}
                    </div>
                    {!inv.used_at && (
                      <button onClick={() => handleDelete(inv.id)} className="text-[11px] text-red hover:underline shrink-0 cursor-pointer bg-transparent border-none">Delete</button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
