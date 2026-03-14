import { useState, useEffect, useCallback, useMemo } from 'react'
import { totp as totpApi, type TOTPAccount } from '../api/client'
import { Sidebar } from '../components/Sidebar'
import { TOTPCard } from '../components/TOTPCard'
import { QRScanner } from '../components/QRScanner'
import { parseOTPAuthURI } from '../lib/totp'

export default function VaultPage() {
  const [accounts, setAccounts] = useState<TOTPAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showScanner, setShowScanner] = useState(false)
  const [showManual, setShowManual] = useState(false)
  const [activeGroup, setActiveGroup] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const fetchAccounts = useCallback(async () => {
    try {
      const res = await totpApi.list()
      setAccounts(res.accounts)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load accounts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAccounts() }, [fetchAccounts])

  const handleQRScan = async (data: string) => {
    setShowScanner(false)
    const parsed = parseOTPAuthURI(data)
    if (!parsed) {
      setError('Invalid QR code — not a TOTP URI')
      return
    }
    try {
      await totpApi.create(parsed)
      fetchAccounts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add account')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this account? This cannot be undone.')) return
    try {
      await totpApi.delete(id)
      setAccounts(prev => prev.filter(a => a.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete')
    }
  }

  // Filter accounts
  const filtered = useMemo(() => {
    let list = accounts
    if (activeGroup) {
      list = list.filter(a => (a.group_name || 'Ungrouped') === activeGroup)
    }
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(a =>
        a.issuer.toLowerCase().includes(q) ||
        a.account_name.toLowerCase().includes(q)
      )
    }
    return list
  }, [accounts, activeGroup, search])

  // Group filtered accounts
  const grouped = useMemo(() => {
    const map: Record<string, TOTPAccount[]> = {}
    filtered.forEach(a => {
      const g = a.group_name || 'Ungrouped'
      ;(map[g] = map[g] || []).push(a)
    })
    return map
  }, [filtered])

  const groups = [...new Set(accounts.map(a => a.group_name || 'Ungrouped'))]

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar accounts={accounts} activeGroup={activeGroup} onGroupChange={setActiveGroup} />

      <main className="flex-1 flex flex-col overflow-hidden bg-bg-surface">
        {/* Toolbar */}
        <div className="flex items-center gap-2.5 px-5 py-[13px] border-b border-border bg-bg-surface flex-wrap md:flex-nowrap">
          <span className="text-[15px] font-medium text-text-primary mr-1 max-md:text-[17px] max-md:font-semibold">Vault</span>

          <div className="flex-1 relative order-2 md:order-none">
            <svg viewBox="0 0 16 16" fill="none" className="absolute left-[9px] top-1/2 -translate-y-1/2 w-[13px] h-[13px] text-text-muted pointer-events-none">
              <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="10.5" y1="10.5" x2="14" y2="14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            <input
              type="search"
              placeholder="Search accounts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full h-8 bg-bg-muted border border-border rounded-lg pl-[30px] pr-2.5 text-[13px] font-[DM_Sans] text-text-primary outline-none transition-[border-color] focus:border-border-hover placeholder:text-text-muted"
            />
          </div>

          {/* Filter pills — mobile only */}
          <div className="flex gap-1.5 order-3 w-full md:hidden overflow-x-auto pb-0.5">
            <button
              onClick={() => setActiveGroup(null)}
              className={`px-[11px] py-[3px] rounded-full text-[12px] font-medium border whitespace-nowrap transition-all cursor-pointer ${
                activeGroup === null
                  ? 'bg-navy text-white border-navy'
                  : 'border-border text-text-secondary hover:border-border-hover hover:text-text-primary'
              }`}
            >
              All
            </button>
            {groups.map(g => (
              <button
                key={g}
                onClick={() => setActiveGroup(g)}
                className={`px-[11px] py-[3px] rounded-full text-[12px] font-medium border whitespace-nowrap transition-all cursor-pointer ${
                  activeGroup === g
                    ? 'bg-navy text-white border-navy'
                    : 'border-border text-text-secondary hover:border-border-hover hover:text-text-primary'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {/* Desktop filter pills */}
          <div className="hidden md:flex gap-1.5">
            <button
              onClick={() => setActiveGroup(null)}
              className={`px-[11px] py-[3px] rounded-full text-[12px] font-medium border whitespace-nowrap transition-all cursor-pointer ${
                activeGroup === null
                  ? 'bg-navy text-white border-navy'
                  : 'border-border text-text-secondary hover:border-border-hover hover:text-text-primary'
              }`}
            >
              All
            </button>
            {groups.map(g => (
              <button
                key={g}
                onClick={() => setActiveGroup(g)}
                className={`px-[11px] py-[3px] rounded-full text-[12px] font-medium border whitespace-nowrap transition-all cursor-pointer ${
                  activeGroup === g
                    ? 'bg-navy text-white border-navy'
                    : 'border-border text-text-secondary hover:border-border-hover hover:text-text-primary'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowManual(true)}
            className="hidden md:flex items-center gap-1.5 px-3.5 h-8 bg-navy border-none rounded-lg text-[12px] font-medium text-white cursor-pointer whitespace-nowrap transition-colors hover:bg-navy-hover"
          >
            <svg viewBox="0 0 13 13" fill="none" className="w-[13px] h-[13px]">
              <line x1="6.5" y1="2" x2="6.5" y2="11" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/>
              <line x1="2" y1="6.5" x2="11" y2="6.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
            Add account
          </button>
        </div>

        {/* Vault body */}
        <div className="flex-1 overflow-y-auto p-5 max-md:p-3 max-md:pb-20 scrollbar-thin">
          {error && (
            <div className="bg-red-bg text-red text-[13px] rounded-lg p-3 mb-4">
              {error}
              <button onClick={() => setError('')} className="ml-2 font-medium hover:underline">Dismiss</button>
            </div>
          )}

          {loading ? (
            <p className="text-center text-text-muted py-12">Loading...</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-text-muted mb-2">No accounts yet</p>
              <p className="text-[13px] text-text-muted">Scan a QR code or add one manually to get started</p>
            </div>
          ) : (
            Object.entries(grouped).map(([group, groupAccounts]) => (
              <div key={group}>
                <div className="text-[11px] font-medium uppercase tracking-widest text-text-muted mb-2.5 mt-5 first:mt-0">
                  {group}
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-2.5 mb-1 max-md:grid-cols-1 max-md:gap-2">
                  {groupAccounts.map(account => (
                    <TOTPCard key={account.id} account={account} onDelete={handleDelete} />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* QR Scanner modal */}
        {showScanner && (
          <QRScanner onScan={handleQRScan} onClose={() => setShowScanner(false)} />
        )}

        {/* Manual entry modal */}
        {showManual && (
          <ManualEntryModal
            onAdd={async (data) => {
              await totpApi.create(data)
              setShowManual(false)
              fetchAccounts()
            }}
            onClose={() => setShowManual(false)}
          />
        )}
      </main>

      {/* Mobile FAB */}
      <button
        onClick={() => setShowManual(true)}
        className="md:hidden fixed bottom-6 right-5 w-[50px] h-[50px] bg-navy rounded-full flex items-center justify-center cursor-pointer z-50 border-none shadow-lg"
      >
        <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
          <line x1="10" y1="4" x2="10" y2="16" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
          <line x1="4" y1="10" x2="16" y2="10" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  )
}

function ManualEntryModal({ onAdd, onClose }: {
  onAdd: (data: { issuer: string; account_name: string; seed: string; group_name?: string }) => Promise<void>
  onClose: () => void
}) {
  const [form, setForm] = useState({ issuer: '', account_name: '', seed: '', group_name: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showScanner, setShowScanner] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await onAdd({
        ...form,
        group_name: form.group_name || undefined,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add account')
    } finally {
      setLoading(false)
    }
  }

  const handleQRScan = (data: string) => {
    setShowScanner(false)
    const parsed = parseOTPAuthURI(data)
    if (parsed) {
      setForm({
        issuer: parsed.issuer,
        account_name: parsed.account_name,
        seed: parsed.seed,
        group_name: form.group_name,
      })
    }
  }

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }))

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-bg-surface rounded-2xl p-6 w-full max-w-sm border border-border shadow-xl">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-[15px] font-semibold text-text-primary">Add Account</h3>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {showScanner ? (
          <QRScanner onScan={handleQRScan} onClose={() => setShowScanner(false)} />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <div className="bg-red-bg text-red text-[13px] rounded-lg p-3">{error}</div>}

            <button
              type="button"
              onClick={() => setShowScanner(true)}
              className="w-full h-9 border border-dashed border-border-hover rounded-lg text-[13px] text-text-secondary hover:bg-bg-muted transition-colors cursor-pointer"
            >
              Scan QR Code
            </button>

            <div className="text-center text-[11px] text-text-muted">or enter manually</div>

            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">Service name</label>
              <input
                value={form.issuer}
                onChange={update('issuer')}
                placeholder="e.g. Google, GitHub"
                className="w-full h-8 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
                required
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">Account</label>
              <input
                value={form.account_name}
                onChange={update('account_name')}
                placeholder="e.g. user@gmail.com"
                className="w-full h-8 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
                required
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">Secret key</label>
              <input
                value={form.seed}
                onChange={update('seed')}
                placeholder="Base32 secret"
                className="w-full h-8 bg-bg-muted border border-border rounded-lg px-3 text-[13px] font-mono text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
                required
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">Group (optional)</label>
              <input
                value={form.group_name}
                onChange={update('group_name')}
                placeholder="e.g. Work, Personal"
                className="w-full h-8 bg-bg-muted border border-border rounded-lg px-3 text-[13px] text-text-primary outline-none focus:border-border-hover placeholder:text-text-muted"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-9 bg-navy text-white rounded-lg text-[13px] font-medium hover:bg-navy-hover disabled:opacity-50 transition-colors cursor-pointer"
            >
              {loading ? 'Adding...' : 'Add account'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
