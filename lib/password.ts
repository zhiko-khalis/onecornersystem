import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'

const KEY_LEN = 64

/** Hash a plain-text password for storage (scrypt + salt). */
export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(plain, salt, KEY_LEN).toString('hex')
  return `${salt}:${hash}`
}

/** Verify plain text against a stored `salt:hash` value. */
export function verifyPassword(plain: string, stored: string): boolean {
  if (!stored.includes(':')) return false
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const hashBuf = Buffer.from(hash, 'hex')
  const testBuf = scryptSync(plain, salt, KEY_LEN)
  if (hashBuf.length !== testBuf.length) return false
  return timingSafeEqual(hashBuf, testBuf)
}

/** Legacy seed placeholder — accept bootstrap password until reset. */
export const PLACEHOLDER_PASSWORD = '$placeholder$'
export const BOOTSTRAP_PASSWORD = 'admin123'
