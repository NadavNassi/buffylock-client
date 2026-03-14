import { useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'

const LOCK_TIMEOUT = 5 * 60 * 1000 // 5 minutes

export function useAutoLock() {
  const { isUnlocked, lock } = useAuth()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!isUnlocked) return

    const resetTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(lock, LOCK_TIMEOUT)
    }

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart']
    events.forEach(e => window.addEventListener(e, resetTimer))
    resetTimer()

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      events.forEach(e => window.removeEventListener(e, resetTimer))
    }
  }, [isUnlocked, lock])
}
