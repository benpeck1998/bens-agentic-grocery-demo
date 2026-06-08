import { useEffect, useRef, useState } from 'react'
import { useApp } from '../state/AppState'
import { tr } from '../data/i18n'
import { ALL_PRODUCTS as PRODUCTS } from '../data/all-products'
import { PRODUCTS as WEEKLY_PRODUCTS } from '../data/products'
import { priceLine } from '../data/pricing'
import { computePickupSlot, formatPickupSlot } from '../utils/pickupSlot'
import { getDemoNow } from '../utils/demoTime'
import { formatDeliverySlot } from '../utils/deliverySlot'
import { Stars } from '../components/Stars'
import { ProductDrawer } from '../components/ProductDrawer'

// Pricing knobs — kept in sync with CartScreen.tsx
const DISCOUNT = 23
const FREE_DELIVERY_THRESHOLD = 500
const DELIVERY_FEE = 50
const PACKAGING_FEE = 1
const PICKUP_FEE = 2

export function ToastScreen() {
  const app = useApp()
  const v = tr(app.lang)
  const zh = app.lang === 'zh'
  const [expanded, setExpanded] = useState(false)
  const [manDrawerKey, setManDrawerKey] = useState<string | null>(null)

  // Stream the order-confirmation trace (order created → routed to the right
  // pickup store → slot reserved → notification queued). Dinner-only.
  const emittedRef = useRef(false)
  useEffect(() => {
    if (app.flow !== 'dinner') return
    if (emittedRef.current) return
    emittedRef.current = true

    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
    ;(async () => {
      app.pushAgentThought({
        kind: 'tool',
        label: 'create_order',
        text: `items=${app.cart.length} · fulfilment="${app.fulfilment}" · status="confirmed" · order_id=auto`,
      })
      await sleep(450)
      const storeName = app.pickupStore ? (zh ? app.pickupStore.name : app.pickupStore.nameEn) : 'unknown'
      app.pushAgentThought({
        kind: 'tool',
        label: 'route_to_store',
        text: `store_id="${app.pickupStore?.id ?? 'n/a'}" · store="${storeName}" · district="${app.pickupStore?.district ?? 'n/a'}" → routing manifest dispatched to store fulfilment queue.`,
      })
      await sleep(500)
      app.pushAgentThought({
        kind: 'reason',
        text: 'Routed to the same Kowloon Bay branch we matched at pickup-slot selection — the basket is already prepped against that store\'s live inventory, so no last-minute substitutions should be needed.',
      })
      await sleep(450)
      app.pushAgentThought({
        kind: 'tool',
        label: 'notify_user',
        text: 'channel="push" · template="pickup_ready" · scheduled=t+slot_start · also emails receipt to Sandy\'s registered account.',
      })
    })()
  }, [app, zh])

  // Subtotal must use ALL_PRODUCTS (so hot pot items resolve) and apply the
  // promo rules just like the cart screen does — otherwise dinner orders only
  // surface items that happen to exist in the weekly catalog (e.g. mushroom).
  const sub = app.cart.reduce((a, ci) => {
    const p = PRODUCTS[ci.key]
    if (!p || p.oos || ci.qty < 1) return a
    return a + priceLine(p, ci.qty).total
  }, 0)
  const isHome = app.fulfilment === 'home'
  const qualifiesFreeDelivery = sub >= FREE_DELIVERY_THRESHOLD
  const deliveryFee = isHome && !qualifiesFreeDelivery ? DELIVERY_FEE : 0
  const packagingFee = isHome ? PACKAGING_FEE : 0
  const pickupFee = !isHome ? PICKUP_FEE : 0
  // loyalty voucher is opt-in — read the shared app state so the order total here
  // matches what the user saw on the cart screen (with or without the discount).
  const loyaltyDiscount = app.loyaltyApplied ? DISCOUNT : 0
  const tot = Math.max(0, sub - loyaltyDiscount + deliveryFee + packagingFee + pickupFee)

  // Build the order-details rows dynamically so pickup orders show the chosen
  // store + time slot, and home-delivery orders show the next-day window.
  const orderRows: [string, string][] = (() => {
    if (isHome) {
      return [
        [zh ? '送貨' : 'Delivery', formatDeliverySlot(app.flow, app.deliveryDateOffset, app.deliveryTimeSlot, app.lang)],
        [zh ? '地址' : 'Address', zh ? '九龍灣宏光道1號，觀塘區' : '1 Wang Kwong Rd, Kowloon Bay'],
        [zh ? '付款' : 'Payment', 'AlipayHK'],
        [zh ? '預計' : 'ETA', zh ? '準時送達' : 'On time'],
      ]
    }
    // Pickup — show the chosen store + the soonest collection slot
    const store = app.pickupStore
    const slot = computePickupSlot(store?.hours ?? '07:00 - 22:00', getDemoNow(app.flow))
    const time = formatPickupSlot(slot, app.lang)
    const day = slot.isTomorrow
      ? zh ? '明日' : 'tomorrow'
      : zh ? '今日' : 'today'
    const storeName = store ? (zh ? store.name : store.nameEn) : zh ? '未選擇門市' : 'No store selected'
    return [
      [zh ? '自取' : 'Pickup', zh ? `${storeName} · ${day} ${time}` : `${storeName} · ${day} ${time}`],
      [zh ? '地址' : 'Address', store?.address ?? (zh ? '未選擇門市' : 'No store selected')],
      [zh ? '付款' : 'Payment', 'AlipayHK'],
      [zh ? '預計' : 'ETA', zh ? '準時可取' : 'Ready on time'],
    ]
  })()

  return (
    <div className="absolute inset-0 rounded-[34px] flex flex-col bg-brand-cbg overflow-y-auto">
      {manDrawerKey && (
        <ProductDrawer
          productKey={manDrawerKey}
          onClose={() => setManDrawerKey(null)}
          onAdd={() => setManDrawerKey(null)}
          manning
        />
      )}
      <div className="flex flex-col items-center px-4 pt-6 pb-5 text-center">
        <div
          className="w-15 h-15 rounded-full bg-[#E8F5EE] flex items-center justify-center text-3xl mb-3.5 animate-pop"
          style={{ width: 60, height: 60 }}
        >
          ✅
        </div>
        <div className="font-display text-lg font-bold text-brand-char mb-0.5">
          訂單確認
        </div>
        <div className="text-[9.5px] text-brand-mu mb-4 font-mono uppercase tracking-wider">
          {v.tSub}
        </div>

        {/* Order details card */}
        <div className="bg-white rounded-xl border-[1.5px] border-brand-brd p-3 w-full mb-3 text-left">
          {orderRows.map(([lbl, val], i) => (
            <div
              key={i}
              className="flex items-start gap-2 py-1 border-b border-brand-brd last:border-b-0 last:pb-0 text-[10px]"
            >
              <span className="text-brand-mu min-w-[55px] font-mono text-[9px] uppercase tracking-wider pt-px">
                {lbl}
              </span>
              <span className="text-brand-char font-semibold leading-snug flex-1">{val}</span>
            </div>
          ))}
        </div>

        {/* Expandable items */}
        <div className="bg-white rounded-xl border-[1.5px] border-brand-brd w-full mb-3 overflow-hidden text-left">
          <button
            onClick={() => setExpanded((e) => !e)}
            className="w-full flex items-center justify-between px-3 py-2.5 cursor-pointer"
          >
            <span className="text-[10.5px] font-semibold text-brand-char">{v.expandTtl}</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-brand-char">${tot} HKD</span>
              <span
                className={`text-[11px] text-brand-mu transition-transform ${
                  expanded ? 'rotate-180' : ''
                }`}
              >
                ▾
              </span>
            </div>
          </button>
          {expanded && (
            <div className="border-t border-brand-brd">
              {app.cart
                .filter((ci) => {
                  const p = PRODUCTS[ci.key]
                  return p && ci.qty >= 1
                })
                .map((ci, i) => {
                  const p = PRODUCTS[ci.key]
                  if (!p) return null
                  const name = zh ? p.name.zh : p.name.en
                  const lineTotal = priceLine(p, ci.qty).total
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-2 px-3 py-1.5 border-b border-brand-brd last:border-b-0 text-[10px]"
                    >
                      <span className="text-base shrink-0">{p.emoji}</span>
                      <span className="flex-1 text-brand-char font-medium">
                        {name}
                        {ci.qty > 1 && ` ×${ci.qty}`}
                      </span>
                      <span className="text-brand-mu font-mono">${lineTotal}</span>
                    </div>
                  )
                })}
            </div>
          )}
        </div>

        {/* loyalty points earned — $1 = 1 pt, rounded down from the final total. */}
        {(() => {
          const earned = Math.floor(tot)
          const baseline = 2847
          const grandTotal = baseline + earned
          return (
            <div className="bg-[#FEF0F3] rounded-[9px] px-3 py-2 w-full flex items-center gap-1.5 text-[10.5px] text-brand-red-dark mb-3.5">
              {zh ? (
                <span>
                  ⭐ 今次賺了 <strong>+{earned.toLocaleString()} 積分</strong> — 累積共 {grandTotal.toLocaleString()}分
                </span>
              ) : (
                <span>
                  ⭐ Earned <strong>+{earned.toLocaleString()} loyalty points</strong> — total {grandTotal.toLocaleString()}
                </span>
              )}
            </div>
          )
        })()}

        {/* Cross-sell */}
        <div className="bg-white rounded-xl border-2 border-neutral-200 w-full mb-3.5 overflow-hidden text-left">
          <div className="bg-neutral-100 px-3 py-2 flex items-center gap-2">
            <span className="text-[10px] text-neutral-600 font-medium">{v.manTagline}</span>
          </div>
          <div className="px-3 pt-2.5 pb-1">
            <div className="text-[10.5px] text-brand-char mb-2 leading-snug">{v.manMsg}</div>
          </div>
          <div className="border-t border-neutral-200">
            {['man1', 'man2', 'man3', 'man4'].map((key, i) => {
              const p = WEEKLY_PRODUCTS[key]
              if (!p) return null
              const name = zh ? p.name.zh : p.name.en
              return (
                <button
                  key={key}
                  onClick={() => setManDrawerKey(key)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 text-left cursor-pointer hover:bg-neutral-50 transition-colors ${
                    i < 3 ? 'border-b border-neutral-100' : ''
                  }`}
                >
                  <div className="w-11 h-11 rounded-md bg-neutral-100 border border-neutral-200 flex items-center justify-center text-2xl shrink-0 overflow-hidden">
                    {p.image
                      ? <img src={p.image} alt="" loading="lazy" className="w-full h-full object-contain" />
                      : p.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[8px] uppercase font-mono tracking-wider mb-px text-neutral-500">
                      {p.brand.zh}
                    </div>
                    <div className="text-[11px] font-semibold text-brand-char leading-tight truncate">{name}</div>
                    <div className="flex items-center gap-px mt-0.5">
                      <Stars rating={p.rating} />
                      <span className="text-[8px] text-brand-mu font-mono ml-1">{p.rating}</span>
                      <span className="text-[8px] text-brand-mu font-mono ml-0.5">{p.size}</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-[13px] font-bold text-brand-char leading-none">${p.price}</div>
                  </div>
                </button>
              )
            })}
          </div>
          <div className="h-2" />
        </div>

        <button
          onClick={() => app.setScreen('home')}
          className="bg-brand-red text-white border-none rounded-[10px] px-5 py-2.5 text-[12px] font-bold cursor-pointer w-full hover:bg-brand-red-dark transition-colors mb-2"
        >
          {v.tDone}
        </button>
        <div className="text-[8.5px] text-brand-mu font-mono tracking-wider">{v.tOrd}</div>
      </div>
    </div>
  )
}
