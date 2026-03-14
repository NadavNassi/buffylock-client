import * as OTPAuth from 'otpauth'

export function generateTOTP(seed: string, digits: number = 6, period: number = 30, algorithm: string = 'SHA1'): string {
  const totpInstance = new OTPAuth.TOTP({
    secret: OTPAuth.Secret.fromBase32(seed),
    digits,
    period,
    algorithm,
  })
  return totpInstance.generate()
}

export function getRemainingSeconds(period: number = 30): number {
  return period - (Math.floor(Date.now() / 1000) % period)
}

export function parseOTPAuthURI(uri: string): {
  issuer: string
  account_name: string
  seed: string
  digits: number
  period: number
  algorithm: string
} | null {
  try {
    const parsed = OTPAuth.URI.parse(uri)
    if (!(parsed instanceof OTPAuth.TOTP)) return null

    return {
      issuer: parsed.issuer || 'Unknown',
      account_name: parsed.label.includes(':') ? parsed.label.split(':')[1].trim() : parsed.label,
      seed: parsed.secret.base32,
      digits: parsed.digits,
      period: parsed.period,
      algorithm: parsed.algorithm,
    }
  } catch {
    return null
  }
}
