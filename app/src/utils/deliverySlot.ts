import type { Lang } from '../types'
import type { DemoFlow } from '../state/AppState'
import { getDemoNow } from './demoTime'

/** Time-window options for home delivery. */
export type DeliveryTimeSlot = 'morning' | 'afternoon'

export const TIME_SLOT_RANGES: Record<DeliveryTimeSlot, { en: string; zh: string }> = {
  morning:   { en: '10 AM – 2 PM', zh: '上午10時 – 下午2時' },
  afternoon: { en: '2 PM – 6 PM',  zh: '下午2時 – 下午6時' },
}

/** Day-offsets that can appear in the picker. Always exactly three days. */
export const DELIVERY_DATE_OFFSETS = [0, 1, 2] as const
export type DeliveryDateOffset = (typeof DELIVERY_DATE_OFFSETS)[number]

/** Return a Date for the chosen offset, anchored to the scenario's demo "now". */
export function getDeliveryDate(flow: DemoFlow, offset: DeliveryDateOffset): Date {
  const d = getDemoNow(flow)
  d.setDate(d.getDate() + offset)
  return d
}

/** Short day label for a date offset (e.g. "Today", "Tomorrow", "Fri 30 May"). */
export function formatDeliveryDay(flow: DemoFlow, offset: DeliveryDateOffset, lang: Lang): string {
  if (offset === 0) return lang === 'zh' ? '今日' : 'Today'
  if (offset === 1) return lang === 'zh' ? '明日' : 'Tomorrow'
  const d = getDeliveryDate(flow, offset)
  if (lang === 'zh') {
    const wd = new Intl.DateTimeFormat('zh-HK', { timeZone: 'Asia/Hong_Kong', weekday: 'short' }).format(d)
    const md = new Intl.DateTimeFormat('zh-HK', { timeZone: 'Asia/Hong_Kong', month: 'numeric', day: 'numeric' }).format(d)
    return `${wd} · ${md}`
  }
  const wd = new Intl.DateTimeFormat('en-HK', { timeZone: 'Asia/Hong_Kong', weekday: 'short' }).format(d)
  const md = new Intl.DateTimeFormat('en-HK', { timeZone: 'Asia/Hong_Kong', day: 'numeric', month: 'short' }).format(d)
  return `${wd} ${md}`
}

/** "Tomorrow · 10 AM – 2 PM" — the value rendered on the "Delivery:" line. */
export function formatDeliverySlot(
  flow: DemoFlow,
  offset: DeliveryDateOffset,
  slot: DeliveryTimeSlot,
  lang: Lang,
): string {
  const day = formatDeliveryDay(flow, offset, lang)
  const time = TIME_SLOT_RANGES[slot][lang]
  return `${day} · ${time}`
}
