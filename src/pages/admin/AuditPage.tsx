import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { admin as adminApi, type AuditEntry } from '../../api/client'

export default function AuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    adminApi.getAuditLog(page)
      .then(res => { setEntries(res.entries); setTotal(res.total) })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [page])

  const totalPages = Math.ceil(total / 50)

  const formatAction = (action: string) => {
    const labels: Record<string, string> = {
      'user.status': 'Changed user status',
      'user.reset': 'Reset user credentials',
      'user.delete': 'Deleted user',
      'user.role': 'Changed user role',
      'invite.create': 'Created invite',
      'invite.delete': 'Deleted invite',
    }
    return labels[action] || action
  }

  return (
    <div className="min-h-screen bg-bg-page">
      <header className="bg-bg-surface border-b border-border">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center gap-4">
          <Link to="/admin" className="text-navy hover:underline text-[13px]">&larr; Admin</Link>
          <h1 className="text-[15px] font-semibold text-text-primary">Audit Log</h1>
          <span className="text-[11px] text-text-muted">{total} entries</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 py-6">
        {error && <div className="bg-red-bg text-red text-[13px] rounded-lg p-3 mb-4">{error}</div>}

        {loading ? (
          <p className="text-center text-text-muted py-12">Loading...</p>
        ) : entries.length === 0 ? (
          <p className="text-center text-text-muted py-12">No audit entries yet</p>
        ) : (
          <>
            <div className="space-y-2">
              {entries.map(entry => (
                <div key={entry.id} className="bg-bg-surface border border-border rounded-lg p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[13px] text-text-primary">{formatAction(entry.action)}</p>
                      <p className="text-[11px] text-text-muted mt-0.5">
                        by <span className="font-medium">{entry.admin_name}</span>
                        {entry.target_name && <> on <span className="font-medium">{entry.target_name}</span></>}
                      </p>
                      {entry.details && (
                        <p className="text-[11px] text-text-muted mt-1 font-mono">{JSON.stringify(entry.details)}</p>
                      )}
                    </div>
                    <span className="text-[11px] text-text-muted shrink-0 ml-2">
                      {new Date(entry.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-6">
                <button onClick={() => setPage(p => p - 1)} disabled={page <= 1} className="text-[13px] text-navy hover:underline disabled:text-text-muted disabled:no-underline cursor-pointer bg-transparent border-none">Previous</button>
                <span className="text-[13px] text-text-muted">Page {page} of {totalPages}</span>
                <button onClick={() => setPage(p => p + 1)} disabled={page >= totalPages} className="text-[13px] text-navy hover:underline disabled:text-text-muted disabled:no-underline cursor-pointer bg-transparent border-none">Next</button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
