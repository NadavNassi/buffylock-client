import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { TOTPAccount } from '../api/client'

type Props = {
  accounts: TOTPAccount[]
  activeGroup: string | null
  onGroupChange: (group: string | null) => void
}

export function Sidebar({ accounts, activeGroup, onGroupChange }: Props) {
  const { user, logout } = useAuth()
  const location = useLocation()

  const groups = accounts.reduce<Record<string, number>>((acc, a) => {
    const g = a.group_name || 'Ungrouped'
    acc[g] = (acc[g] || 0) + 1
    return acc
  }, {})

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  return (
    <aside className="w-56 shrink-0 bg-bg-muted border-r border-border flex flex-col h-screen max-md:hidden">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-[18px] py-5 border-b border-border">
        <div className="w-[30px] h-[30px] bg-navy rounded-[9px] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 17 17" fill="none" className="w-[17px] h-[17px]">
            <path d="M8.5 2L11.2 5.2H14V9L11.2 12.5L8.5 15L5.8 12.5L3 9V5.2H5.8L8.5 2Z" stroke="#6AABF0" strokeWidth="1.3" fill="none"/>
            <circle cx="8.5" cy="8.5" r="2.2" fill="#6AABF0"/>
          </svg>
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-text-primary">BuffyLock</span>
      </div>

      {/* Nav */}
      <nav className="py-3 flex-1 flex flex-col">
        <button
          onClick={() => onGroupChange(null)}
          className={`flex items-center gap-2.5 px-[18px] py-2 text-[13px] border-l-2 transition-colors cursor-pointer ${
            activeGroup === null
              ? 'bg-bg-surface text-text-primary font-medium border-l-navy'
              : 'text-text-secondary border-l-transparent hover:bg-navy/5 hover:text-text-primary'
          }`}
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-[15px] h-[15px] shrink-0 opacity-55">
            <rect x="2" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
            <rect x="8.5" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
            <rect x="2" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
            <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
          </svg>
          All accounts
          <span className="ml-auto text-[11px] px-[7px] py-px rounded-[10px] bg-border text-text-muted">
            {accounts.length}
          </span>
        </button>

        <div className="text-[10px] font-medium uppercase tracking-widest text-text-muted px-[18px] pt-3 pb-1">
          Groups
        </div>

        {Object.entries(groups).map(([group, count]) => (
          <button
            key={group}
            onClick={() => onGroupChange(group)}
            className={`flex items-center gap-2.5 px-[18px] py-2 text-[13px] border-l-2 transition-colors cursor-pointer ${
              activeGroup === group
                ? 'bg-bg-surface text-text-primary font-medium border-l-navy'
                : 'text-text-secondary border-l-transparent hover:bg-navy/5 hover:text-text-primary'
            }`}
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-[15px] h-[15px] shrink-0 opacity-55">
              <rect x="2" y="4" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
            </svg>
            {group}
            <span className="ml-auto text-[11px] px-[7px] py-px rounded-[10px] bg-border text-text-muted">
              {count}
            </span>
          </button>
        ))}

        <div className="mt-auto">
          <div className="text-[10px] font-medium uppercase tracking-widest text-text-muted px-[18px] pt-3 pb-1">
            Account
          </div>
          <Link
            to="/settings"
            className={`flex items-center gap-2.5 px-[18px] py-2 text-[13px] border-l-2 transition-colors no-underline ${
              location.pathname === '/settings'
                ? 'bg-bg-surface text-text-primary font-medium border-l-navy'
                : 'text-text-secondary border-l-transparent hover:bg-navy/5 hover:text-text-primary'
            }`}
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-[15px] h-[15px] shrink-0 opacity-55">
              <circle cx="8" cy="6" r="3" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M2 14c0-2.5 2.7-4 6-4s6 1.5 6 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            Profile & Settings
          </Link>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className={`flex items-center gap-2.5 px-[18px] py-2 text-[13px] border-l-2 transition-colors no-underline ${
                location.pathname.startsWith('/admin')
                  ? 'bg-bg-surface text-text-primary font-medium border-l-navy'
                  : 'text-text-secondary border-l-transparent hover:bg-navy/5 hover:text-text-primary'
              }`}
            >
              <svg viewBox="0 0 16 16" fill="none" className="w-[15px] h-[15px] shrink-0 opacity-55">
                <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.2"/>
                <path d="M5 8h6M8 5v6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
              Admin
            </Link>
          )}
        </div>
      </nav>

      {/* User */}
      <div className="px-[18px] py-3.5 border-t border-border flex items-center gap-2.5">
        <div className="w-[30px] h-[30px] rounded-full bg-[#D4E3F5] text-[#185FA5] flex items-center justify-center text-[11px] font-medium shrink-0">
          {initials}
        </div>
        <div className="overflow-hidden flex-1">
          <div className="text-[12px] font-medium text-text-primary truncate">{user?.name}</div>
          <div className="text-[10px] text-text-muted">{user?.role}</div>
        </div>
        <button onClick={logout} className="text-text-muted hover:text-text-primary transition-colors" title="Sign out">
          <svg viewBox="0 0 16 16" fill="none" className="w-[14px] h-[14px]">
            <path d="M6 2H3.5A1.5 1.5 0 002 3.5v9A1.5 1.5 0 003.5 14H6M11 11l3-3-3-3M14 8H6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </aside>
  )
}
