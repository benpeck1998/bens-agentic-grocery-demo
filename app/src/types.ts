export type Screen = 'lock' | 'home' | 'chat' | 'cart' | 'pay' | 'toast'
export type Lang = 'zh' | 'en'

export type Product = {
  emoji: string
  /** Optional remote product image. When set, takes priority over `emoji` in card thumbnails. */
  image?: string
  brand: { zh: string; en: string }
  name: { zh: string; en: string }
  size: string
  price: number
  origPrice?: number
  /** Previous (lower) price before a price increase. Used alongside priceUp to render crossed-out old price. */
  prevPrice?: number
  rating: number
  reviews: number
  desc: { zh: string; en: string }
  photos: string[]
  allergens: string[]
  /** Free-text searchable tags for follow-up queries (origin, attributes, etc.) */
  tags?: string[]
  oos?: boolean
  priceUp?: boolean
  swap?: boolean
  birthday?: boolean
  deal?: boolean
  manning?: boolean
  /** Marks a product as sponsored — shows a "Sponsored" badge in card views. */
  sponsored?: boolean
  /** Optional promo line shown under the size/SKU row. `full` is the expanded version revealed on tap. */
  promo?: {
    short: { zh: string; en: string }
    full?: { zh: string; en: string }
    /** Optional pricing rule. When the rule fires, the row shows original strikethrough + discounted price. */
    rule?: PromoRule
  }
  /** Up to 4 product keys shown when the user taps 更多/More on this item. */
  similar?: string[]
}

export type PromoRule =
  | { type: 'percent_off_at_qty'; minQty: number; percent: number }
  | { type: 'second_half_off' }
  | { type: 'bundle_qty_price'; qty: number; price: number }
  | { type: 'member_price'; price: number }
  | { type: 'gift_at_subtotal'; minSubtotal: number }

export type CartItem = {
  key: string
  qty: number
  selected?: boolean
}

export type PaymentMethod = {
  emoji: string
  name: string
  isDefault: boolean
}

/** Bilingual string pair — rendered using the active lang at display time. */
export type BiLang = { zh: string; en: string }

export type ChatMsg =
  | { kind: 'sep'; id: string; text: string | BiLang }
  | { kind: 'agent'; id: string; html: string | BiLang }
  | { kind: 'user'; id: string; text: string }
  | { kind: 'typing'; id: string }
  | { kind: 'household'; id: string }
  | { kind: 'note-good'; id: string; text: string | BiLang }
  | { kind: 'note-warn'; id: string; text: string | BiLang }
  | {
      kind: 'cards'
      id: string
      /** Frozen list of product keys (used for grids, scrolls, and one-off lists). */
      keys?: string[]
      /** When set to 'cart', the card derives its rows from the live cart at render time. */
      source?: 'cart'
      label?: string | BiLang
      layout?: 'scroll' | 'list' | 'grid'
      checkout?: boolean
      /** When true, all interactive controls (steppers, replace, pay button) are disabled. */
      locked?: boolean
      /** Keys in this map get a green "Recommended" highlight in grid layout.
       *  The value is the rationale shown when the badge is tapped. */
      recommended?: Record<string, string | BiLang>
    }
  | { kind: 'deal-row'; id: string }
  | { kind: 'options'; id: string; options: ChatOption[]; selected?: string }
  | { kind: 'summary'; id: string; rows: [string | BiLang, string | BiLang, string?][]; total: string | BiLang }
  | { kind: 'celebrate'; id: string }
  | {
      kind: 'swap-card'
      id: string
      /** Product key for the suggested replacement item. */
      key: string
      /** Short rationale shown at the bottom of the card (e.g. "$12 less, same protein"). Omit to suppress. */
      rationale?: string | BiLang
      /** Action to dispatch when the user taps 換/Swap. */
      action: string
      /** Set to true once the swap button has been tapped — disables all controls. */
      swapped?: boolean
    }
  | {
      kind: 'image'
      id: string
      /** Image URL — string for a shared asset, or BiLang for per-language artwork (e.g. a recipe card with localized text). */
      src: string | BiLang
      /** Alt text — also used as the suggested download filename stem. */
      alt: string | BiLang
      /** Optional caption rendered under the image. */
      caption?: string | BiLang
      /** Filename suggested when the user accepts the long-press download prompt. */
      downloadName?: string
    }

export type ChatOption = {
  label: string | BiLang
  primary?: boolean
  /** Identifier for the agent step to dispatch when the option is clicked. */
  action: string
}
