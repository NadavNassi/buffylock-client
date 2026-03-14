import { useState, useEffect } from 'react'
import { generateTOTP, getRemainingSeconds } from '../lib/totp'

export function useTOTPCode(seed: string, digits: number = 6, period: number = 30, algorithm: string = 'SHA1') {
  const [code, setCode] = useState(() => generateTOTP(seed, digits, period, algorithm))
  const [remaining, setRemaining] = useState(() => getRemainingSeconds(period))

  useEffect(() => {
    const interval = setInterval(() => {
      const r = getRemainingSeconds(period)
      setRemaining(r)
      if (r === period) {
        setCode(generateTOTP(seed, digits, period, algorithm))
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [seed, digits, period, algorithm])

  return { code, remaining }
}
