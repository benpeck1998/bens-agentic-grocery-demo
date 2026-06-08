import { useApp } from '../state/AppState'
import { tr } from '../data/i18n'
import { PAYMENT_METHODS } from '../data/products'
import { ALL_PRODUCTS as PRODUCTS } from '../data/all-products'
import { ChevronLeft } from '../components/Icon'
import { priceLine } from '../data/pricing'
import { formatDeliverySlot } from '../utils/deliverySlot'

// Pricing model — keep in sync with the chat basket card in ChatScreen.tsx
const DISCOUNT = 23
const FREE_DELIVERY_THRESHOLD = 500
const DELIVERY_FEE = 50
const PACKAGING_FEE = 1
const PICKUP_FEE = 2

export function CartScreen() {
  const app = useApp()
  const v = tr(app.lang)
  const zh = app.lang === 'zh'

  const cart = app.cart
  const totalQty = cart.reduce((a, c) => a + c.qty, 0)

  const ensureSelected = () => cart.map((ci) => ({ ...ci, selected: ci.selected ?? true }))
  const items = ensureSelected()
  const selectedSub = items
    .filter((i) => i.selected)
    .reduce((a, i) => {
      const p = PRODUCTS[i.key]
      if (!p || p.oos) return a
      return a + priceLine(p, i.qty).total
    }, 0)
  const selectedCount = items.filter((i) => i.selected).reduce((a, i) => a + i.qty, 0)
  const allSel = items.every((i) => i.selected)

  const isHome = app.fulfilment === 'home'
  const qualifiesFreeDelivery = selectedSub >= FREE_DELIVERY_THRESHOLD
  const deliveryFee = isHome && !qualifiesFreeDelivery ? DELIVERY_FEE : 0
  const packagingFee = isHome ? PACKAGING_FEE : 0
  const pickupFee = !isHome ? PICKUP_FEE : 0
  const amountToFree = Math.max(0, FREE_DELIVERY_THRESHOLD - selectedSub)
  // loyalty voucher is OPT-IN — the checkout page shows the genuine final price
  // until the user explicitly toggles the voucher (same state as chat basket).
  const loyaltyDiscount = app.loyaltyApplied ? DISCOUNT : 0
  const total = Math.max(0, selectedSub - loyaltyDiscount + deliveryFee + packagingFee + pickupFee)

  const toggleItem = (idx: number) => {
    app.setCart((c) =>
      c.map((ci, i) => (i === idx ? { ...ci, selected: !(ci.selected ?? true) } : ci))
    )
  }
  const toggleAll = () => {
    app.setCart((c) => {
      const all = c.every((ci) => ci.selected ?? true)
      return c.map((ci) => ({ ...ci, selected: !all }))
    })
  }
  const adjQty = (idx: number, d: number) => {
    app.setCart((c) =>
      c.map((ci, i) => (i === idx ? { ...ci, qty: Math.max(0, ci.qty + d) } : ci))
    )
  }

  const pct = Math.min(100, (selectedSub / FREE_DELIVERY_THRESHOLD) * 100)

  return (
    <div className="absolute inset-0 rounded-[34px] flex flex-col bg-white overflow-hidden">
      {/* Title bar */}
      <div className="bg-brand-red px-3 pt-9 pb-2.5 flex items-center gap-2 flex-shrink-0">
        <button onClick={() => app.setScreen('chat')} className="text-white opacity-80 cursor-pointer">
          <ChevronLeft size={16} />
        </button>
        <div className="w-7 h-7 bg-white rounded-md flex items-center justify-center text-[15px]">
          🛒
        </div>
        <span className="text-[12px] font-semibold text-white leading-tight flex-1 ml-1">
          {v.cartTtl}
        </span>
        <span className="text-[11px] text-white/65 font-mono">
          {totalQty}
          {zh ? '件' : ' items'}
        </span>
      </div>

      {/* Free-delivery progress bar */}
      {isHome && (
        <div className="bg-white px-3 pt-2 pb-1.5 border-b border-brand-brd flex-shrink-0">
          <div className="text-[10.5px] text-brand-char mb-1.5 leading-snug">
            {qualifiesFreeDelivery ? (
              <span className="text-brand-grn font-bold">
                🎉 {zh ? `已享免運費（滿$${FREE_DELIVERY_THRESHOLD}）` : `Free delivery unlocked (over $${FREE_DELIVERY_THRESHOLD})`}
              </span>
            ) : (
              <>
                {zh ? '再買 ' : 'Spend '}
                <span className="text-brand-red font-bold">${amountToFree}</span>
                {zh ? ' 即享 ' : ' more to unlock '}
                <span className="text-brand-red font-bold">
                  {zh ? '免運費' : 'free delivery'}
                </span>
                {zh ? `（滿$${FREE_DELIVERY_THRESHOLD}）` : ` (over $${FREE_DELIVERY_THRESHOLD})`}
              </>
            )}
          </div>
          <div className="h-[7px] bg-[#F0EBE5] rounded overflow-hidden mb-1">
            <div
              className="h-full bg-gradient-to-r from-brand-red to-[#FF6B8A] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto bg-brand-cbg">
        {/* Items */}
        <div className="bg-white mb-2 px-3 py-2.5">
          <div className="text-[8.5px] text-brand-mu tracking-wider uppercase font-mono mb-2">
            {v.items}
          </div>
          {items.map((ci, idx) => {
            const p = PRODUCTS[ci.key]
            if (!p) return null
            const sel = ci.selected ?? true
            const brand = zh ? p.brand.zh : p.brand.en
            const name = zh ? p.name.zh : p.name.en
            const isRemoved = ci.qty === 0
            // For priceLine, compute as if qty=1 when removed, so we can still
            // surface the per-unit strikethrough + raised/discounted price.
            const displayQty = isRemoved ? 1 : ci.qty
            const line = priceLine(p, displayQty)
            // Three sources of "was $X" strikethrough:
            //   - a promo rule discounted the line (member price, buy-N-for-Y, etc.)
            //   - the product carries a static origPrice (sale item)
            //   - the product is flagged priceUp with a recorded prevPrice (e.g. beef)
            const ruleDiscounted = line.discounted
            const staticDiscounted = !!p.origPrice && p.origPrice > p.price
            const priceUpVisible = !!p.priceUp && p.prevPrice != null
            const strikethroughDisplay = ruleDiscounted
              ? line.original
              : staticDiscounted
                ? (p.origPrice as number) * displayQty
                : priceUpVisible
                  ? (p.prevPrice as number) * displayQty
                  : null
            // The "current" price text. For priceUp we want red; for sale items green; otherwise normal.
            // When removed (qty=0), show the per-unit price (so the user sees "was $56 / now $68").
            // When in cart (qty>=1), show the line total (priceLine already applied for promos).
            const currentDisplay = p.oos
              ? 0
              : isRemoved
                ? p.price
                : line.total
            const priceClass = priceUpVisible
              ? 'text-brand-red'
              : ruleDiscounted || staticDiscounted
                ? 'text-brand-grn'
                : 'text-brand-char'
            return (
              <div
                key={idx}
                className={`flex items-center gap-2 py-1.5 border-b border-brand-brd last:border-b-0 transition-opacity ${
                  !sel || isRemoved ? 'opacity-40' : ''
                }`}
              >
                <button
                  onClick={() => toggleItem(idx)}
                  className={`w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${
                    sel ? 'border-brand-red bg-brand-red' : 'border-neutral-300 bg-white'
                  }`}
                >
                  {sel && <span className="text-[11px] text-white font-bold leading-none">✓</span>}
                </button>
                <div className="w-8 h-8 shrink-0 flex items-center justify-center overflow-hidden">
                  {p.image
                    ? <img src={p.image} alt="" loading="lazy" className="w-full h-full object-contain" />
                    : <span className="text-xl">{p.emoji}</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[7px] text-brand-mu font-mono uppercase tracking-wider">
                    {brand}
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="text-[10px] font-semibold text-brand-char leading-tight">
                      {name}
                    </span>
                    {p.oos && (
                      <span className="text-[7px] bg-[#FFECEE] text-brand-red rounded px-1 font-mono shrink-0">
                        {v.oos}
                      </span>
                    )}
                    {p.sponsored && (
                      <span className="text-[7px] bg-[#EEF4FB] text-points-blu border border-[#C8D6F2] rounded px-1 font-mono shrink-0 tracking-wide">
                        {zh ? '贊助' : 'Sponsored'}
                      </span>
                    )}
                  </div>
                  <div className="text-[8px] text-brand-mu">{p.size}</div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <div className="flex flex-col items-end leading-tight">
                    {sel && strikethroughDisplay != null && (
                      <div className="text-[8px] line-through text-brand-mu tabular-nums">
                        ${strikethroughDisplay}
                      </div>
                    )}
                    <div className={`text-[10.5px] font-bold tabular-nums ${
                      !sel ? 'text-brand-mu' : priceClass
                    }`}>
                      ${sel ? currentDisplay : 0}
                    </div>
                  </div>
                  <div className="flex items-center bg-brand-cbg rounded overflow-hidden border border-brand-brd">
                    <button
                      onClick={() => adjQty(idx, -1)}
                      className="w-5 h-5 text-[13px] text-brand-red font-bold leading-none"
                    >
                      −
                    </button>
                    <div className="w-5 text-center text-[10px] font-semibold">{ci.qty}</div>
                    <button
                      onClick={() => adjQty(idx, 1)}
                      className="w-5 h-5 text-[13px] text-brand-red font-bold leading-none"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Address */}
        <div className="bg-white mb-2 px-3 py-2.5">
          <div className="text-[8.5px] text-brand-mu tracking-wider uppercase font-mono mb-2">
            {v.address}
          </div>
          <div className="flex items-start gap-2">
            <div className="text-[15px] mt-0.5">📍</div>
            <div>
              <div className="text-[9px] text-brand-mu font-mono mb-0.5">{v.deliver}</div>
              <div className="text-[11px] font-semibold text-brand-char leading-snug">
                {v.addr}
              </div>
              {/* Delivery / pickup timing — surfaces the SLA right next to the
                  delivery address so the user knows when to expect their order.
                  Picks up the date + time slot chosen below in the Fulfilment card. */}
              {isHome && (
                <div className="text-[9.5px] text-brand-grn font-medium mt-1 flex items-center gap-1 flex-wrap">
                  🕘
                  <span>
                    {zh ? '送貨時間：' : 'Delivery: '}
                    {formatDeliverySlot(app.flow, app.deliveryDateOffset, app.deliveryTimeSlot, app.lang)}
                  </span>
                  <button
                    onClick={() => app.setDeliveryDialogOpen(true)}
                    className="text-[9px] text-brand-red underline cursor-pointer ml-1"
                  >
                    {zh ? '更改' : 'Change'}
                  </button>
                </div>
              )}
              <div className="text-[9px] text-brand-mu underline cursor-pointer mt-0.5">
                {v.addrChange}
              </div>
            </div>
          </div>
        </div>

        {/* Fulfilment method */}
        <div className="bg-white mb-2 px-3 py-2.5">
          <div className="text-[8.5px] text-brand-mu tracking-wider uppercase font-mono mb-2">
            {zh ? '送貨方式' : 'Fulfilment'}
          </div>
          {(['home', 'pickup'] as const).map((opt) => {
            const sel = app.fulfilment === opt
            const isHomeOpt = opt === 'home'
            return (
              <button
                key={opt}
                onClick={() => {
                  app.setFulfilment(opt)
                  // Tapping Home delivery (or re-tapping while it's already selected)
                  // opens the date + time-slot dialog so the user can lock in a slot.
                  if (opt === 'home') app.setDeliveryDialogOpen(true)
                }}
                className="w-full flex items-start gap-2.5 py-2 border-b border-brand-brd last:border-b-0 cursor-pointer text-left"
              >
                <div
                  className={`w-[18px] h-[18px] rounded-full border-2 mt-0.5 shrink-0 flex items-center justify-center transition-colors ${
                    sel ? 'border-brand-red' : 'border-neutral-300'
                  }`}
                >
                  {sel && <div className="w-2 h-2 rounded-full bg-brand-red" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-semibold text-brand-char leading-tight flex items-center gap-1">
                    {isHomeOpt ? '🚚' : '🏬'}
                    <span>
                      {isHomeOpt
                        ? zh ? '送貨上門' : 'Home delivery'
                        : zh ? '門市自取' : 'Click & Collect'}
                    </span>
                    {isHomeOpt && (
                      <span
                        className={`ml-1 text-[7.5px] font-mono font-bold px-1.5 py-px rounded ${
                          qualifiesFreeDelivery
                            ? 'bg-[#E8F5EE] text-brand-grn'
                            : 'bg-[#FEF0F3] text-brand-red'
                        }`}
                      >
                        {qualifiesFreeDelivery
                          ? zh ? '已解鎖！' : 'Unlocked!'
                          : zh ? `滿$${FREE_DELIVERY_THRESHOLD}免費` : `Free over $${FREE_DELIVERY_THRESHOLD}`}
                      </span>
                    )}
                  </div>
                  <div className="text-[9.5px] text-brand-mu mt-0.5">
                    {isHomeOpt
                      ? zh
                        ? '送貨費 $50 + 包裝費 $1，滿$500免送貨費'
                        : `Delivery $${DELIVERY_FEE} + packaging $${PACKAGING_FEE}, free delivery over $${FREE_DELIVERY_THRESHOLD}`
                      : zh
                        ? `門市自取手續費 $${PICKUP_FEE}，到指定門市取貨`
                        : `Click & Collect handling fee $${PICKUP_FEE}, pick up at a chosen store`}
                  </div>
                </div>
                <div
                  className={`text-[11px] font-bold shrink-0 tabular-nums ${
                    isHomeOpt
                      ? qualifiesFreeDelivery ? 'text-brand-grn' : 'text-brand-char'
                      : 'text-brand-char'
                  }`}
                >
                  {isHomeOpt
                    ? qualifiesFreeDelivery
                      ? zh ? '免費' : 'Free'
                      : `$${DELIVERY_FEE}`
                    : `$${PICKUP_FEE}`}
                </div>
              </button>
            )
          })}

        </div>

        {/* Payment */}
        <div className="bg-white mb-2 px-3 py-2.5">
          <div className="text-[8.5px] text-brand-mu tracking-wider uppercase font-mono mb-2">
            {v.payment}
          </div>
          {PAYMENT_METHODS.map((pm, i) => {
            const sel = app.selectedPayment === i
            return (
              <button
                key={i}
                onClick={() => app.setSelectedPayment(i)}
                className="w-full flex items-center gap-2.5 py-1.5 border-b border-brand-brd last:border-b-0 cursor-pointer"
              >
                <div
                  className={`w-[15px] h-[15px] rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                    sel ? 'border-brand-red' : 'border-neutral-300'
                  }`}
                >
                  {sel && <div className="w-[7px] h-[7px] rounded-full bg-brand-red" />}
                </div>
                <div className="text-[17px] shrink-0">{pm.emoji}</div>
                <div className="text-[10.5px] font-medium text-brand-char flex-1 text-left">
                  {pm.name}
                </div>
                {pm.isDefault && (
                  <span className="text-[8px] text-brand-grn font-mono">{v.defLabel}</span>
                )}
              </button>
            )
          })}
        </div>

        {/* Summary */}
        <div className="bg-white mb-2 px-3 py-2.5">
          <div className="text-[8.5px] text-brand-mu tracking-wider uppercase font-mono mb-2">
            {v.summary}
          </div>
          <div className="flex justify-between text-[10px] py-1 border-b border-brand-brd text-brand-mid">
            <span>{v.subtotal}</span>
            <span className="tabular-nums">${selectedSub}</span>
          </div>
          {/* loyalty voucher — opt-in. Tapping toggles whether the $23 discount is applied. */}
          <button
            onClick={() => app.setLoyaltyApplied(!app.loyaltyApplied)}
            className="w-full flex justify-between items-center text-[10px] py-1 border-b border-brand-brd text-left cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                app.loyaltyApplied ? 'border-brand-grn' : 'border-brand-mu'
              }`}>
                {app.loyaltyApplied && <div className="w-1.5 h-1.5 rounded-full bg-brand-grn" />}
              </div>
              <span className="bg-brand-blu text-white text-[6.5px] font-black px-1.5 py-0.5 rounded font-mono tracking-wider shrink-0">
                VCH
              </span>
              <span className={app.loyaltyApplied ? 'text-brand-grn font-medium' : 'text-brand-mid'}>
                {zh ? '$23 現金券（積分錢包）' : `$${DISCOUNT} Off Voucher (Loyalty wallet)`}
              </span>
            </span>
            <span className={`tabular-nums ${app.loyaltyApplied ? 'text-brand-grn font-medium' : 'text-brand-mu'}`}>
              -${DISCOUNT}
            </span>
          </button>
          {isHome ? (
            <>
              <div className="flex justify-between text-[10px] py-1 border-b border-brand-brd text-brand-mid">
                <span>🚚 {zh ? '送貨費' : 'Delivery fee'}</span>
                {qualifiesFreeDelivery ? (
                  <span className="text-brand-grn tabular-nums">{zh ? '免費' : 'Free'}</span>
                ) : (
                  <span className="tabular-nums">${DELIVERY_FEE}</span>
                )}
              </div>
              <div className="flex justify-between text-[10px] py-1 border-b border-brand-brd text-brand-mid">
                <span>📦 {zh ? '包裝費' : 'Packaging fee'}</span>
                <span className="tabular-nums">${PACKAGING_FEE}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between text-[10px] py-1 border-b border-brand-brd text-brand-mid">
              <span>🏬 {zh ? '門市自取手續費' : 'Click & Collect handling fee'}</span>
              <span className="tabular-nums">${PICKUP_FEE}</span>
            </div>
          )}
          <div className="flex justify-between text-[12.5px] font-bold text-brand-char pt-1.5 mt-0.5 border-t-[1.5px] border-brand-char">
            <span>{v.total}</span>
            <span className="tabular-nums">${total}</span>
          </div>
        </div>
      </div>

      {/* Sticky footer */}
      <div className="bg-white border-t border-brand-brd flex-shrink-0">
        <div className="h-14 flex items-center">
          <button
            onClick={toggleAll}
            className="flex items-center gap-1.5 px-3 cursor-pointer h-full shrink-0"
          >
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${
                allSel ? 'border-brand-red bg-brand-red' : 'border-neutral-300 bg-white'
              }`}
            >
              {allSel && <span className="text-[10px] text-white font-bold leading-none">✓</span>}
            </div>
            <span className="text-[11px] text-brand-char">{zh ? '全選' : 'All'}</span>
          </button>
          <div className="flex-1 px-1.5">
            <div className="text-[8.5px] text-brand-mu font-mono">{v.total}</div>
            <div className="text-[15px] font-bold text-brand-char leading-tight">
              ${total}
              {app.loyaltyApplied && selectedSub >= DISCOUNT && (
                <span className="text-[9px] text-brand-grn ml-1 font-medium align-middle">
                  {zh ? '已慳$' : 'Saved $'}
                  {DISCOUNT}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => app.setScreen('pay')}
            className="bg-brand-red text-white px-4 h-full font-bold text-[12px] hover:bg-brand-red-dark transition-colors flex items-center gap-1 self-stretch animate-demo-glow"
          >
            {zh ? '結帳 ' : 'Checkout '}
            {selectedCount}
            {zh ? '件' : ' items'}
          </button>
        </div>
        <button
          onClick={() => app.setScreen('chat')}
          className="w-full bg-transparent border-t border-brand-brd py-2 text-[11px] text-brand-mu cursor-pointer hover:text-brand-red transition-colors"
        >
          {v.cbBtn}
        </button>
      </div>

    </div>
  )
}
