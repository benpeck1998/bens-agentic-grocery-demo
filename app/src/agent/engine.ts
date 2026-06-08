import type { ChatMsg, ChatOption, Lang, CartItem, BiLang } from '../types'

let nextId = 0
export const newId = () => `m${++nextId}`

/** Drop `id` from each member of the ChatMsg union — preserves discrimination. */
type DistOmitId<T> = T extends { id: string } ? Omit<T, 'id'> & { id?: string } : never
export type ChatMsgInput = DistOmitId<ChatMsg>

export type AgentEnv = {
  lang: () => Lang
  /** Append a message and return its id. */
  push: (msg: ChatMsgInput) => string
  /** Remove a message by id (used to clear stale option groups). */
  remove: (id: string) => void
  /** Show a typing indicator for ms milliseconds, then remove it. */
  typing: (ms?: number) => Promise<void>
  /** Sleep ms. */
  wait: (ms: number) => Promise<void>
  /** Append a user echo message. */
  echo: (text: string) => void
  /** Set / get the cart. */
  cart: () => CartItem[]
  setCart: (next: CartItem[] | ((prev: CartItem[]) => CartItem[])) => void
  /** Switch top-level screen. */
  goto: (screen: 'cart' | 'pay' | 'toast' | 'chat' | 'home') => void
  /** Open product drawer with onAdd callback. */
  openProduct: (key: string, onAdd: (qty: number) => void) => void
  /** Run an action by name (option click target). */
  dispatch: (action: string) => void
  /** Optional conversation mode used to route free-text (e.g. "egg-search"). */
  getMode: () => string | null
  setMode: (mode: string | null) => void
  /** Open the in-chat store picker sheet (wired up in ChatScreen). */
  openStorePicker?: () => void
  /** Set delivery fulfilment method (wired up in ChatScreen). */
  setFulfilment?: (f: 'home' | 'pickup') => void
  /** Set the selected pickup store (wired up in ChatScreen). */
  setPickupStore?: (s: { id: string; name: string; nameEn: string; region: string; district: string; address: string; hours: string } | null) => void
  /** Append an "agent thinking" bubble to the side panel — used to surface the
   *  agent's reasoning, tool calls, and memory references for the demo. */
  pushThought?: (t: { kind: 'reason' | 'tool' | 'memory'; label?: string; text: string }) => void
  /** Show / clear a typing hint tooltip outside the phone frame. */
  setTypingHint?: (hint: string | null) => void
}

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** Build option message helper. */
export const opts = (options: ChatOption[]): ChatMsgInput => ({
  kind: 'options',
  options,
})

/** zh/en branch helper — resolves to a plain string at call time. */
export const z = (lang: Lang, zh: string, en: string) => (lang === 'zh' ? zh : en)

/** Creates a bilingual pair that the UI resolves using the active lang at render time. */
export const bi = (zh: string, en: string): BiLang => ({ zh, en })
