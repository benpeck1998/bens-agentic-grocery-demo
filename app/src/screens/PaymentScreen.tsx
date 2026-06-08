import { useEffect, useRef } from 'react'
import { useApp } from '../state/AppState'
import { tr } from '../data/i18n'
import { PAYMENT_METHODS } from '../data/products'

export function PaymentScreen() {
  const app = useApp()
  const v = tr(app.lang)
  const pm = PAYMENT_METHODS[app.selectedPayment]

  useEffect(() => {
    const t = setTimeout(() => app.setScreen('toast'), 2200)
    return () => clearTimeout(t)
  }, [app])

  // Surface the agent's payment-processing trace in the side panel. Dinner-only
  // — the panel is scoped to that demo, and we don't want to pollute the weekly
  // flow's state with thoughts the user can't see.
  const emittedRef = useRef(false)
  useEffect(() => {
    if (app.flow !== 'dinner') return
    if (emittedRef.current) return
    emittedRef.current = true

    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
    ;(async () => {
      app.pushAgentThought({
        kind: 'tool',
        label: 'call_alipay_gateway',
        text: `provider="AlipayHK" · method="${pm.name}" · amount=HK$ basket-total · idempotency_key=auto`,
      })
      await sleep(550)
      app.pushAgentThought({
        kind: 'tool',
        label: 'await_payment',
        text: 'Waiting for gateway authorisation token… 3DS bypass=device-bound · risk_score=low.',
      })
      await sleep(700)
      app.pushAgentThought({
        kind: 'tool',
        label: 'verify_payment',
        text: 'Gateway returned status="captured" · txn_id=auto · settlement="T+1". Payment confirmed ✓',
      })
    })()
  }, [app, pm.name])

  return (
    <div className="absolute inset-0 rounded-[34px] flex flex-col items-center justify-center bg-white">
      <div
        className="w-14 h-14 bg-brand-red rounded-[14px] flex items-center justify-center text-3xl mb-5 animate-pay-pulse"
      >
        🛒
      </div>
      <div className="text-sm font-bold text-brand-char mb-1.5">{v.payTitle}</div>
      <div className="text-[11px] text-brand-mu mb-7">{pm.name}</div>
      <div className="w-[200px] h-[5px] bg-brand-brd rounded overflow-hidden mb-3.5">
        <div className="h-full bg-brand-red rounded animate-pay-fill" />
      </div>
      <div
        className="text-[10px] text-brand-mu font-mono tracking-wider"
        style={{ animation: 'online-blink 1.5s ease-in-out infinite' }}
      >
        {v.payStatus}
      </div>
    </div>
  )
}
