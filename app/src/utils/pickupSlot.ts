import type { Lang } from '../types'

export type PickupSlot = {
  /** Start of the pickup window, minutes since midnight. */
  startMin: number
  /** End of the pickup window, minutes since midnight. */
  endMin: number
  /** True if the window falls on the next calendar day (e.g. ordered late at night). */
  isTomorrow: boolean
}

/**
 * Compute the soonest collection slot — a 30-minute window starting 30 minutes
 * from now. Snaps the start to the next 5-minute boundary so the slot stays
 * stable across rapid recomputes (option click → confirm).
 *
 * If the window would fall outside the store's hours, snaps to the next opening.
 */
export function computePickupSlot(storeHours: string, now: Date = new Date()): PickupSlot {
  const parts = storeHours.split(' - ')
  const parseHM = (s: string) => {
    const [h, m] = s.trim().split(':').map(Number)
    return { h, m: m ?? 0, total: h * 60 + (m ?? 0) }
  }
  // Fallback to a 24h-open store if parsing fails — never returns an invalid slot.
  const open = parts.length === 2 ? parseHM(parts[0]) : { h: 0, m: 0, total: 0 }
  const close = parts.length === 2 ? parseHM(parts[1]) : { h: 23, m: 59, total: 23 * 60 + 59 }

  const nowMin = now.getHours() * 60 + now.getMinutes()
  // Earliest pickup = now + 30 min, rounded up to next 5-minute mark
  const earliest = Math.ceil((nowMin + 30) / 5) * 5
  let startMin = earliest
  let endMin = startMin + 30
  let isTomorrow = false

  if (startMin < open.total) {
    // Before today's opening — snap to opening time
    startMin = open.total
    endMin = startMin + 30
  } else if (endMin > close.total) {
    // Window would extend past closing — push to tomorrow's opening
    startMin = open.total
    endMin = startMin + 30
    isTomorrow = true
  }

  return { startMin, endMin, isTomorrow }
}

/** Format a slot as "下午 4:15–4:45" / "4:15–4:45pm". */
export function formatPickupSlot(slot: PickupSlot, lang: Lang): string {
  return `${fmtClock(slot.startMin, lang)}–${fmtClock(slot.endMin, lang)}`
}

function fmtClock(totalMin: number, lang: Lang): string {
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  const pad = m.toString().padStart(2, '0')
  if (lang === 'zh') {
    const period = h >= 12 ? '下午' : '上午'
    const display = h > 12 ? h - 12 : h === 0 ? 12 : h
    return `${period}${display}:${pad}`
  }
  const period = h >= 12 ? 'pm' : 'am'
  const display = h > 12 ? h - 12 : h === 0 ? 12 : h
  return `${display}:${pad}${period}`
}

/**
 * Given a store's hours string (e.g. "07:30 - 22:00"), returns a localized
 * "Ready today X–Y" / "Ready tomorrow X–Y" phrase for the soonest 30-min slot.
 *
 * @param now Optional anchor Date. Defaults to wall-clock now; callers can pass
 *            a fixed "demo now" to keep slots reproducible across reloads.
 */
export function pickupReadySlot(storeHours: string, lang: Lang, now?: Date): string {
  const slot = computePickupSlot(storeHours, now ?? new Date())
  const time = formatPickupSlot(slot, lang)
  if (slot.isTomorrow) {
    return lang === 'zh' ? `明日 ${time} 可取` : `Ready tomorrow ${time}`
  }
  return lang === 'zh' ? `今日 ${time} 可取` : `Ready today ${time}`
}
