import type { Lang } from '../types'
import type { DemoFlow } from '../state/AppState'

/**
 * Fixed demo timestamps used as the "logged-in" app time for each scenario.
 * The lock screen, pickup-slot anchor, and delivery quotes all derive from these
 * so the demo is reproducible at any wall-clock time.
 */
export const DEMO_TIME = {
  weekly: { hour: 9, minute: 0 }, // 9:00 AM
  dinner: { hour: 15, minute: 30 }, // 3:30 PM
} as const

/** Returns a Date set to today at the scenario's demo time (local timezone). */
export function getDemoNow(flow: DemoFlow): Date {
  const { hour, minute } = DEMO_TIME[flow]
  const d = new Date()
  d.setHours(hour, minute, 0, 0)
  return d
}

/** Format the demo time as "9:00 AM" / "3:30 PM" / "上午 9:00" / "下午 3:30". */
export function formatDemoTime(flow: DemoFlow, lang: Lang): string {
  const { hour, minute } = DEMO_TIME[flow]
  const mm = minute.toString().padStart(2, '0')
  const h: number = hour
  if (lang === 'zh') {
    const period = h >= 12 ? '下午' : '上午'
    const display = h === 0 ? 12 : h > 12 ? h - 12 : h
    return `${period} ${display}:${mm}`
  }
  const period = h >= 12 ? 'PM' : 'AM'
  const display = h === 0 ? 12 : h > 12 ? h - 12 : h
  return `${display}:${mm} ${period}`
}
