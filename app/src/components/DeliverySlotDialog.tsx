import { useApp } from '../state/AppState'
import {
  DELIVERY_DATE_OFFSETS,
  formatDeliveryDay,
  formatDeliverySlot,
  TIME_SLOT_RANGES,
  type DeliveryDateOffset,
  type DeliveryTimeSlot,
} from '../utils/deliverySlot'

type Props = {
  open: boolean
  onClose: () => void
}

/**
 * Modal that lets the user pick a delivery date (next 3 days) and time window
 * (10 AM – 2 PM or 2 PM – 6 PM). Pops over the phone frame.
 */
export function DeliverySlotDialog({ open, onClose }: Props) {
  const app = useApp()
  const zh = app.lang === 'zh'
  if (!open) return null
  return (
    <>
      <div
        className="absolute inset-0 bg-black/55 z-[130] rounded-[34px] animate-fade-up"
        onClick={onClose}
      />
      <div
        className="absolute z-[140] left-3 right-3 top-1/2 -translate-y-1/2 bg-white rounded-2xl p-4 animate-fade-up"
        style={{ boxShadow: '0 12px 40px rgba(0,0,0,.22)' }}
      >
        <div className="flex items-center gap-1.5 mb-3">
          <span className="text-[18px]">🚚</span>
          <span className="text-[12.5px] font-bold text-brand-char flex-1">
            {zh ? '揀選送貨時間' : 'Choose your delivery slot'}
          </span>
          <button
            onClick={onClose}
            className="text-brand-mu hover:text-brand-char text-[16px] leading-none cursor-pointer"
            aria-label="close"
          >
            ×
          </button>
        </div>

        <div className="mb-3">
          <div className="text-[8.5px] text-brand-mu tracking-wider uppercase font-mono mb-1.5">
            {zh ? '送貨日期' : 'Delivery date'}
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {DELIVERY_DATE_OFFSETS.map((offset) => {
              const active = app.deliveryDateOffset === offset
              return (
                <button
                  key={offset}
                  onClick={() => app.setDeliveryDateOffset(offset as DeliveryDateOffset)}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-brand-red border-brand-red text-white'
                      : 'bg-white border-brand-brd text-brand-mid hover:border-brand-red hover:text-brand-red'
                  }`}
                >
                  {formatDeliveryDay(app.flow, offset as DeliveryDateOffset, app.lang)}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mb-4">
          <div className="text-[8.5px] text-brand-mu tracking-wider uppercase font-mono mb-1.5">
            {zh ? '送貨時段' : 'Delivery window'}
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {(['morning', 'afternoon'] as DeliveryTimeSlot[]).map((slot) => {
              const active = app.deliveryTimeSlot === slot
              return (
                <button
                  key={slot}
                  onClick={() => app.setDeliveryTimeSlot(slot)}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-brand-red border-brand-red text-white'
                      : 'bg-white border-brand-brd text-brand-mid hover:border-brand-red hover:text-brand-red'
                  }`}
                >
                  {TIME_SLOT_RANGES[slot][app.lang]}
                </button>
              )
            })}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-brand-red text-white border-none rounded-lg py-2 text-[11.5px] font-bold cursor-pointer hover:bg-brand-red-dark transition-colors"
        >
          {zh
            ? `✅ 確認：${formatDeliverySlot(app.flow, app.deliveryDateOffset, app.deliveryTimeSlot, app.lang)}`
            : `✅ Confirm: ${formatDeliverySlot(app.flow, app.deliveryDateOffset, app.deliveryTimeSlot, app.lang)}`}
        </button>
      </div>
    </>
  )
}
