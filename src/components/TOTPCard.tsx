import { useState } from 'react'
import { useTOTPCode } from '../hooks/useTOTP'
import type { TOTPAccount } from '../api/client'

type Props = {
  account: TOTPAccount
  onDelete: (id: string) => void
}

const SERVICE_COLORS: Record<string, { bg: string; color: string }> = {
  google:    { bg: '#FEE5D4', color: '#993C1D' },
  slack:     { bg: '#F5EAF7', color: '#993556' },
  aws:       { bg: '#E1F5EE', color: '#0F6E56' },
  linkedin:  { bg: '#E0EEF8', color: '#185FA5' },
  instagram: { bg: '#FBEAF0', color: '#993556' },
  binance:   { bg: '#FAF0D7', color: '#BA7517' },
  revolut:   { bg: '#F0F0FF', color: '#534AB7' },
  github:    { bg: '#E8EBF0', color: '#3C3489' },
  facebook:  { bg: '#E0EEF8', color: '#185FA5' },
  twitter:   { bg: '#E0EEF8', color: '#185FA5' },
  discord:   { bg: '#ECEAF8', color: '#534AB7' },
  microsoft: { bg: '#FEE5D4', color: '#993C1D' },
  apple:     { bg: '#E8EBF0', color: '#1A1A18' },
  amazon:    { bg: '#FAF0D7', color: '#BA7517' },
}

function getServiceStyle(issuer: string) {
  const key = issuer.toLowerCase().split(' ')[0]
  return SERVICE_COLORS[key] || { bg: '#E8EBF0', color: '#3C3489' }
}

function getInitials(name: string) {
  return name.slice(0, 2).toUpperCase()
}

export function TOTPCard({ account, onDelete }: Props) {
  const { code, remaining } = useTOTPCode(account.seed, account.digits, account.period, account.algorithm)
  const [copied, setCopied] = useState(false)

  const progress = (remaining / account.period) * 100
  const isUrgent = remaining <= 7
  const style = getServiceStyle(account.issuer)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const formatCode = (c: string) => {
    const mid = Math.floor(c.length / 2)
    return `${c.slice(0, mid)} ${c.slice(mid)}`
  }

  return (
    <div className="bg-bg-surface border border-border rounded-xl p-4 cursor-pointer transition-[border-color] hover:border-border-hover relative group"
         onClick={handleCopy}>
      {/* Copied toast */}
      <div className={`absolute -top-[34px] left-1/2 -translate-x-1/2 bg-navy text-white text-[11px] px-[11px] py-[5px] rounded-md whitespace-nowrap pointer-events-none z-10 transition-opacity ${copied ? 'opacity-100' : 'opacity-0'}`}>
        Copied
      </div>

      {/* Top row: icon + name + copy button */}
      <div className="flex items-center gap-2.5 mb-3.5 md:mb-3.5">
        <div
          className="w-[38px] h-[38px] rounded-[10px] flex items-center justify-center text-[14px] font-bold shrink-0 tracking-tight"
          style={{ background: style.bg, color: style.color }}
        >
          {getInitials(account.issuer)}
        </div>
        <div className="overflow-hidden flex-1">
          <div className="text-[13px] font-medium text-text-primary truncate">{account.issuer}</div>
          <div className="text-[11px] text-text-muted mt-0.5 truncate">{account.account_name}</div>
        </div>
        <button
          className="w-7 h-7 rounded-md border border-border bg-bg-muted flex items-center justify-center text-text-secondary opacity-0 group-hover:opacity-100 transition-opacity shrink-0 hover:bg-border"
          onClick={(e) => { e.stopPropagation(); handleCopy() }}
          title="Copy code"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-[13px] h-[13px]">
            <rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M3 11H2.5A1.5 1.5 0 011 9.5V2.5A1.5 1.5 0 012.5 1h7A1.5 1.5 0 0111 2.5V3" stroke="currentColor" strokeWidth="1.2"/>
          </svg>
        </button>
        <button
          className="w-7 h-7 rounded-md border border-border bg-bg-muted flex items-center justify-center text-text-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0 hover:bg-red-bg hover:text-red hover:border-red/20"
          onClick={(e) => { e.stopPropagation(); onDelete(account.id) }}
          title="Delete"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-[13px] h-[13px]">
            <path d="M2 4h12M5.5 4V2.5a1 1 0 011-1h3a1 1 0 011 1V4M12.5 4v9a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 13V4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* Code row — desktop */}
      <div className="hidden md:flex items-baseline justify-between mb-2.5">
        <span className={`font-mono text-[26px] font-medium tracking-[0.14em] transition-colors ${isUrgent ? 'text-red' : 'text-text-primary'}`}>
          {formatCode(code)}
        </span>
        <span className={`text-[11px] tabular-nums ${isUrgent ? 'text-red' : 'text-text-muted'}`}>
          {remaining}s
        </span>
      </div>

      {/* Progress bar — desktop */}
      <div className="hidden md:block h-0.5 bg-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-[width] duration-1000 linear ${isUrgent ? 'bg-red' : 'bg-navy'}`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Code — mobile (inline) */}
      <div className="flex md:hidden flex-col items-end gap-1 shrink-0">
        <span className={`font-mono text-[22px] font-medium tracking-[0.1em] transition-colors ${isUrgent ? 'text-red' : 'text-text-primary'}`}>
          {formatCode(code)}
        </span>
        <span className={`text-[11px] tabular-nums ${isUrgent ? 'text-red' : 'text-text-muted'}`}>
          {remaining}s
        </span>
      </div>
    </div>
  )
}
