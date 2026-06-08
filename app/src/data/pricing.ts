import type { Product, PromoRule } from '../types'

export type LinePrice = {
  /** What the customer pays for `qty` items, after the promo rule. */
  total: number
  /** What it would have cost without the promo (qty × unit). */
  original: number
  /** True when total < original. */
  discounted: boolean
}

/**
 * Apply a single product's promo rule to a (price, qty) pair.
 * Rules that don't affect price (e.g. `gift_at_subtotal`) leave the line untouched.
 */
export function priceLine(p: Product, qty: number): LinePrice {
  const original = p.price * qty
  const rule = p.promo?.rule
  if (!rule || qty < 1) return { total: original, original, discounted: false }

  const total = applyRule(rule, p.price, qty)
  return { total, original, discounted: total < original }
}

function applyRule(rule: PromoRule, unit: number, qty: number): number {
  switch (rule.type) {
    case 'percent_off_at_qty': {
      // e.g. buy 2 → 20% off ALL of them. Below threshold, full price.
      if (qty < rule.minQty) return unit * qty
      const factor = (100 - rule.percent) / 100
      return Math.round(unit * qty * factor * 100) / 100
    }
    case 'second_half_off': {
      // Pairs at 1.5× unit; odd remainder pays full price.
      const pairs = Math.floor(qty / 2)
      const remainder = qty - pairs * 2
      return pairs * unit * 1.5 + remainder * unit
    }
    case 'bundle_qty_price': {
      // e.g. 2 packs for $25. Bundles use bundle price; remainder full price.
      const bundles = Math.floor(qty / rule.qty)
      const remainder = qty - bundles * rule.qty
      return bundles * rule.price + remainder * unit
    }
    case 'member_price': {
      // Always discounted (we pretend Sandy is a loyalty member).
      return rule.price * qty
    }
    case 'gift_at_subtotal': {
      // No price change to the line — tracked separately for the gift indicator.
      return unit * qty
    }
  }
}
