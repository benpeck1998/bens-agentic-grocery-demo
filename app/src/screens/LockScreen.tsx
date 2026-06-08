import { useEffect, useRef, useState } from 'react'
import { useApp } from '../state/AppState'
import { tr } from '../data/i18n'
import { getDemoNow, formatDemoTime } from '../utils/demoTime'

const HK = 'Asia/Hong_Kong'

function fmtTime(d: Date) {
  return new Intl.DateTimeFormat('en-HK', { timeZone: HK, hour: '2-digit', minute: '2-digit', hour12: false }).format(d)
}

function fmtDate(d: Date, lang: 'zh' | 'en') {
  if (lang === 'zh') {
    const wd = new Intl.DateTimeFormat('zh-HK', { timeZone: HK, weekday: 'long' }).format(d)
    const dt = new Intl.DateTimeFormat('zh-HK', { timeZone: HK, month: 'long', day: 'numeric' }).format(d)
    return `${wd} · ${dt}`
  }
  const wd = new Intl.DateTimeFormat('en-HK', { timeZone: HK, weekday: 'long' }).format(d)
  const dt = new Intl.DateTimeFormat('en-HK', { timeZone: HK, day: 'numeric', month: 'long' }).format(d)
  return `${wd} · ${dt}`
}

export function LockScreen() {
  const { setScreen, resetChat, lang, flow, agentThoughts, pushAgentThought } = useApp()
  const v = tr(lang)

  const isDinner = flow === 'dinner'

  // Fixed demo "now" — drives both the big clock and the notification timestamp
  // so the demo is reproducible at any real wall-clock time.
  const [demoNow, setDemoNow] = useState(() => getDemoNow(flow))
  // Recompute if the user switches scenarios while the lock screen is mounted.
  useEffect(() => {
    setDemoNow(getDemoNow(flow))
  }, [flow])

  // For the dinner-prep demo, the agent's reasoning trace begins AT the lock
  // screen with a single seed thought — the timing rationale that explains why
  // the proactive nudge fired right now. The rest of the early trace
  // (fulfilment decision, household profile, push_notification dispatch) is
  // emitted from dinnerGreeting once Sandy taps the notification, so the lock
  // screen itself stays focused on the "why now" moment.
  //
  // Cancellation uses a ref-based token (rather than a per-effect cleanup flag)
  // so React strict-mode's synthetic cleanup doesn't abort the async. We only
  // cancel on a real flow change (dinner → weekly).
  const emittedRef = useRef(false)
  const cancelTokenRef = useRef<{ cancelled: boolean }>({ cancelled: false })
  useEffect(() => {
    if (!isDinner) {
      cancelTokenRef.current.cancelled = true
      cancelTokenRef.current = { cancelled: false }
      emittedRef.current = false
      return
    }
    if (emittedRef.current) return
    if (agentThoughts.length > 0) return
    emittedRef.current = true
    const token = cancelTokenRef.current

    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
    ;(async () => {
      await sleep(300)
      if (token.cancelled) return
      pushAgentThought({
        kind: 'reason',
        text: "It's 3:30 PM — Sandy's usual mid-afternoon break, when she plans the family's dinner. She gets home at 5:30 PM and has ~1 hour to prep so dinner lands at 7:00–7:30 PM. Nudging now so the basket is ready before she leaves the office.",
      })
    })()
  }, [isDinner, agentThoughts.length, pushAgentThought])

  const notifTimestamp = formatDemoTime(flow, lang)
  const notifMsg = isDinner ? v.lockMsgDinner : v.lockMsg

  const handleNotificationClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    resetChat()
    setScreen('chat')
  }

  return (
    <div
      className="absolute inset-0 rounded-[34px] flex flex-col items-center justify-center px-[18px] py-6 cursor-pointer overflow-hidden"
      style={{
        // Happy-family photo as the lock-screen wallpaper — overlaid with a
        // dark gradient so the clock + notification card remain legible.
        backgroundImage:
          'linear-gradient(to bottom, rgba(10,8,16,0.45) 0%, rgba(10,8,16,0.25) 35%, rgba(10,8,16,0.7) 100%), url("https://images.unsplash.com/photo-1603367563698-67012943fd67?w=420&h=920&fit=crop&auto=format&q=60")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      onClick={() => setScreen('home')}
    >
      <div className="text-[54px] font-light text-white tracking-[-2px] leading-none mb-0.5">{fmtTime(demoNow)}</div>
      <div className="text-[10px] tracking-[.14em] text-white/40 uppercase font-mono mb-[28px]">
        {fmtDate(demoNow, lang)}
      </div>

      {/* Weekly groceries notification */}
      <div
        className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-[13px] px-[13px] py-[11px] w-full transition-colors hover:bg-white/15 animate-demo-glow-white"
        onClick={handleNotificationClick}
      >
        <div className="flex items-center gap-[7px] mb-[5px]">
          <div className="w-[19px] h-[19px] rounded-[5px] bg-brand-red flex items-center justify-center text-[11px] text-white">
            🛒
          </div>
          <span className="text-[9.5px] text-white/40 tracking-[.06em] flex-1 font-mono">
            {isDinner ? (lang === 'zh' ? '智能 · 晚餐助理' : 'AI · DINNER ASSISTANT') : '智能購物助理'}
          </span>
          <span className="text-[10px] text-white/30 font-mono">{notifTimestamp}</span>
        </div>
        <div className="text-[12px] font-semibold text-white leading-tight">{notifMsg}</div>
      </div>

      <div
        className="mt-[24px] text-[9.5px] tracking-[.1em] text-white/20 font-mono"
        style={{ animation: 'online-blink 2s ease 2s infinite' }}
      >
        {v.lockHint}
      </div>
    </div>
  )
}
