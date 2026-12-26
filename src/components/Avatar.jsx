import { useState } from 'react'
import { mediaUrl } from '../config'

// Calm colours from the site's palette; a person always gets the same one.
const TONES = ['var(--avatar-1)', 'var(--avatar-2)', 'var(--avatar-3)', 'var(--avatar-4)', 'var(--avatar-5)', 'var(--avatar-6)', 'var(--avatar-7)']

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

function initialsOf(name) {
  const words = (name || '').trim().split(/\s+/).filter(Boolean)
  if (!words.length) return '?'
  return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase()
}

/** A person's picture, or their initials on a coloured circle when they have none. */
export default function Avatar({ user, size = 40, className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const name = user?.full_name || user?.username || ''
  const src = user?.avatar ? mediaUrl(user.avatar) : ''
  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) }
  if (src && failedSrc !== src) {
    return <img src={src} alt="" width={size} height={size} className={`avatar ${className}`} style={style} onError={() => setFailedSrc(src)} />
  }
  return (
    <span className={`avatar avatar--initials ${className}`} style={{ ...style, background: TONES[hash(name) % TONES.length] }} aria-hidden="true">
      {initialsOf(name)}
    </span>
  )
}
