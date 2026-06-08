import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type KeyboardEvent,
} from 'react'
import { useApp } from '../state/AppState'
import { tr } from '../data/i18n'
import { ALL_PRODUCTS as PRODUCTS } from '../data/all-products'
import type { ChatMsg, ChatOption, BiLang, Lang } from '../types'
import { newId, type AgentEnv } from '../agent/engine'

/** Resolves a plain string or bilingual pair using the active language. */
const resolveBi = (v: string | BiLang, lang: Lang): string =>
  typeof v === 'string' ? v : v[lang]
import { STEPS, classifyText, searchEggs } from '../agent/steps'
import { DINNER_STEPS, classifyTextDinner } from '../agent/steps-dinner'

const ALL_STEPS = { ...STEPS, ...DINNER_STEPS }
import { ChevronLeft, ArrowUp } from '../components/Icon'
import { Stars } from '../components/Stars'
import { ProductDrawer } from '../components/ProductDrawer'
import { StorePicker } from '../components/StorePicker'
import { priceLine } from '../data/pricing'
import { pickupReadySlot } from '../utils/pickupSlot'
import { getDemoNow } from '../utils/demoTime'
import { formatDeliverySlot } from '../utils/deliverySlot'

const formatMoney = (n: number) =>
  Number.isInteger(n) ? `${n}` : n.toFixed(n.toFixed(2).endsWith('00') ? 0 : 1).replace(/\.0$/, '')


export function ChatScreen() {
  const app = useApp()
  const v = tr(app.lang)
  const [msgs, setMsgs] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const startedRef = useRef(false)
  const hasOrderedRef = useRef(app.hasOrdered)
  const prevMsgCountRef = useRef(0)
  const [drawerKey, setDrawerKey] = useState<string | null>(null)
  const drawerCbRef = useRef<((qty: number) => void) | null>(null)
  const [storePickerOpen, setStorePickerOpen] = useState(false)
  const modeRef = useRef<string | null>(null)
  const cartRef = useRef(app.cart)
  cartRef.current = app.cart  // Keep in sync with every render

  // Build the agent env
  const envRef = useRef<AgentEnv | null>(null)
  if (!envRef.current) {
    envRef.current = {
      lang: () => app.lang,
      push: (msg) => {
        const id = msg.id ?? newId()
        const full = { ...msg, id } as ChatMsg
        setMsgs((m) => [...m, full])
        return id
      },
      remove: (id) => setMsgs((m) => m.filter((x) => x.id !== id)),
      typing: async (ms = 850) => {
        const id = newId()
        setMsgs((m) => [...m, { kind: 'typing', id }])
        await new Promise((r) => setTimeout(r, ms))
        setMsgs((m) => m.filter((x) => x.id !== id))
      },
      wait: (ms) => new Promise((r) => setTimeout(r, ms)),
      echo: (text) =>
        setMsgs((m) => [...m, { kind: 'user', id: newId(), text }]),
      cart: () => cartRef.current,
      setCart: (next) => app.setCart(next),
      goto: (s) => app.setScreen(s),
      openProduct: (key, onAdd) => {
        drawerCbRef.current = onAdd
        setDrawerKey(key)
      },
      dispatch: (action: string) => {
        const fn = ALL_STEPS[action]
        if (fn && envRef.current) fn(envRef.current)
      },
      getMode: () => modeRef.current,
      setMode: (mode) => {
        modeRef.current = mode
      },
      openStorePicker: () => setStorePickerOpen(true),
      setFulfilment: (f) => app.setFulfilment(f),
      setPickupStore: (s) => app.setPickupStore(s),
      pushThought: (t) => app.pushAgentThought(t),
      setTypingHint: (h) => app.setTypingHint(h),
    }
  }

  // Keep lang fresh on the env
  useEffect(() => {
    if (envRef.current) envRef.current.lang = () => app.lang
  }, [app.lang])

  // Scroll to the top of newly added content, not the bottom.
  // In-place updates (e.g. option selected state) don't trigger scroll at all.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const prev = prevMsgCountRef.current
    prevMsgCountRef.current = msgs.length
    if (msgs.length <= prev) return
    requestAnimationFrame(() => {
      const firstNewId = msgs[prev]?.id
      const firstNewEl = firstNewId
        ? (el.querySelector(`[data-msg-id="${firstNewId}"]`) as HTMLElement | null)
        : null
      if (firstNewEl) {
        const containerTop = el.getBoundingClientRect().top
        const msgTop = firstNewEl.getBoundingClientRect().top
        el.scrollTo({ top: el.scrollTop + (msgTop - containerTop) - 12, behavior: 'smooth' })
      } else {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
      }
    })
  }, [msgs])

  // Kick off the story once — capture flow at mount time so it stays stable
  const flowRef = useRef(app.flow)
  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    if (envRef.current) {
      const startStep = hasOrderedRef.current
        ? STEPS.postOrder
        : flowRef.current === 'dinner'
          ? DINNER_STEPS.dinnerGreeting
          : STEPS.start
      startStep(envRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleOption = useCallback((action: string, optMsgId: string) => {
    setMsgs((m) =>
      m.map((x) => {
        if (x.id === optMsgId && x.kind === 'options') return { ...x, selected: action }
        if (x.kind === 'cards' && x.checkout && !x.locked) return { ...x, locked: true }
        return x
      })
    )
    envRef.current?.dispatch(action)
  }, [])

  const handleSend = useCallback(() => {
    const text = input.trim()
    if (!text) return
    setInput('')
    app.setTypingHint(null)
    const env = envRef.current
    if (!env) return

    // Mode-aware routing: when in egg-search mode, route free-text to the egg filter
    if (env.getMode() === 'egg-search') {
      env.echo(text)
      ;(async () => {
        const handled = await searchEggs(env, text)
        if (!handled) {
          await env.typing(700)
          env.push({
            kind: 'agent',
            html:
              app.lang === 'zh'
                ? '我可以幫你篩選雞蛋。試下：「日本」、「最便宜」、「有機」、「本地」'
                : 'I can filter eggs. Try: "Japan", "cheapest", "organic", "local"',
          })
        }
      })()
      return
    }

    const action = classifyText(text) ?? classifyTextDinner(text)
    if (action) {
      envRef.current?.dispatch(action)
    } else {
      env.echo(text)
      ;(async () => {
        await env.typing(850)
        env.push({
          kind: 'agent',
          html:
            app.lang === 'zh'
              ? '明白了！（試試點選快捷選項探索更多功能 😊）'
              : 'Got it! (Try the quick-reply buttons 😊)',
        })
      })()
    }
  }, [input, app.lang])

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSend()
  }

  return (
    <div className="absolute inset-0 rounded-[34px] flex flex-col bg-white overflow-hidden">
      {/* Title bar */}
      <div className="bg-brand-red px-3 pt-9 pb-2.5 flex items-center gap-2 flex-shrink-0">
        <button
          className="text-white text-base opacity-80 cursor-pointer"
          onClick={() => app.setScreen('home')}
          aria-label="back"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="w-7 h-7 bg-white rounded-md flex items-center justify-center text-[15px]">
          🛒
        </div>
        <div className="flex-1 ml-0.5">
          <span className="text-[12px] font-semibold text-white block leading-tight">{v.tbN}</span>
          <span className="text-[9px] text-white/60 flex items-center gap-1 mt-0.5">
            <span className="w-[5px] h-[5px] rounded-full bg-[#5EE891] animate-online-blink" />
            {v.tbS}
          </span>
        </div>
        <button
          onClick={app.toggleLang}
          className="bg-white/20 border border-white/30 rounded-md px-1.5 py-0.5 text-[9px] font-semibold text-white font-mono tracking-wider hover:bg-white/30 transition-colors"
        >
          {v.langBtn}
        </button>
      </div>

      <div className="bg-[#FEF6F8] px-3 py-1.5 flex items-center gap-1.5 text-[10px] text-brand-red-dark border-b border-[#F5D8DF] flex-shrink-0">
        <span className="text-[11px]">📍</span>
        <span className="flex-1 font-medium">{v.addr}</span>
        <a className="text-[9px] text-brand-mu underline cursor-pointer font-mono">
          {v.addrChange}
        </a>
      </div>

      <div className="bg-brand-blu px-3 py-1 flex items-center gap-1 text-[10px] text-white border-b border-[#3A56C0] flex-shrink-0">
        <span>⭐</span>
        <span className="flex-1" dangerouslySetInnerHTML={{ __html: v.pts }} />
        <span className="bg-white text-brand-blu text-[8px] font-black px-1 py-0.5 rounded font-mono tracking-wider">
          PTS
        </span>
      </div>

      {/* Chat area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto no-scrollbar bg-brand-cbg px-2.5 pt-3 pb-1.5"
      >
        {msgs.map((m) => (
          <div key={m.id} data-msg-id={m.id}>
          <MessageRow
            msg={m}
            agentName={v.agentName}
            onOption={handleOption}
            onExplore={() => envRef.current?.dispatch('exploreMore')}
            onCardClick={(key) => {
              drawerCbRef.current = (qty) => {
                const env = envRef.current
                if (!env) return
                const p = PRODUCTS[key]
                if (!p) return
                const inEggMode = env.getMode() === 'egg-search'
                const inBeefMode = env.getMode() === 'beef-search'
                env.setCart((c) => {
                  // In egg-search mode, swap the OOS Kaame egg for the chosen alternative
                  if (inEggMode) {
                    const oosIdx = c.findIndex((ci) => ci.key === 'egg_bad')
                    if (oosIdx >= 0) {
                      return c.map((ci, i) => (i === oosIdx ? { key, qty } : ci))
                    }
                  }
                  // In beef-search mode, remove both the original brisket and the pre-loaded
                  // substitute (beef2) and replace with the chosen alternative
                  if (inBeefMode) {
                    const withoutBeef = c.filter((ci) => ci.key !== 'beef' && ci.key !== 'beef2')
                    return [...withoutBeef, { key, qty }]
                  }
                  const ex = c.find((ci) => ci.key === key)
                  if (ex) return c.map((ci) => (ci.key === key ? { ...ci, qty: ci.qty + qty } : ci))
                  return [...c, { key, qty }]
                })
                const name = app.lang === 'zh' ? p.name.zh : p.name.en
                env.echo(
                  (app.lang === 'zh'
                    ? inEggMode || inBeefMode
                      ? '換成：'
                      : '加入購物車：'
                    : inEggMode || inBeefMode
                      ? 'Switch to: '
                      : 'Added to cart: ') +
                    name +
                    (qty > 1 ? ` ×${qty}` : '') +
                    ' ✅'
                )
                if (inEggMode) {
                  env.setMode(null)
                  ;(async () => {
                    await env.typing(550)
                    env.push({
                      kind: 'agent',
                      html:
                        app.lang === 'zh'
                          ? `✅ 已將 <strong>${name}</strong> 換到你嘅購物車。以下係更新後嘅購物清單：`
                          : `✅ Swapped <strong>${name}</strong> into your cart. Here's your updated basket:`,
                    })
                    env.push({
                      kind: 'cards',
                      source: 'cart',
                      label:
                        app.lang === 'zh'
                          ? '本週建議訂單 · 已更新'
                          : "This week's order · updated",
                      layout: 'list',
                      checkout: true,
                    })
                  })()
                  return
                }
                if (inBeefMode) {
                  env.setMode(null)
                  ;(async () => {
                    await env.typing(550)
                    env.push({
                      kind: 'agent',
                      html:
                        app.lang === 'zh'
                          ? `✅ 已將 <strong>${name}</strong> 換到你嘅購物車。以下係更新後嘅購物清單：`
                          : `✅ Swapped <strong>${name}</strong> into your cart. Here's your updated basket:`,
                    })
                    env.push({
                      kind: 'cards',
                      source: 'cart',
                      label:
                        app.lang === 'zh'
                          ? '本週建議訂單 · 已更新'
                          : "This week's order · updated",
                      layout: 'list',
                      checkout: true,
                    })
                  })()
                  return
                }
                ;(async () => {
                  await env.typing(600)
                  env.push({
                    kind: 'agent',
                    html:
                      app.lang === 'zh'
                        ? `✅ <strong>${name}</strong> 已加入購物車！以下係更新後嘅購物清單 👇`
                        : `✅ <strong>${name}</strong> added to cart! Here's your updated basket 👇`,
                  })
                  env.push({
                    kind: 'cards',
                    source: 'cart',
                    label:
                      app.lang === 'zh'
                        ? '購物清單 · 已更新'
                        : 'Basket · updated',
                    layout: 'list',
                    checkout: true,
                  })
                })()
              }
              setDrawerKey(key)
            }}
            onOpenStorePicker={() => setStorePickerOpen(true)}
            onReplace={(key) => {
              const env = envRef.current
              if (!env) return
              const p = PRODUCTS[key]
              const itemName = p ? (app.lang === 'zh' ? p.name.zh : p.name.en) : ''
              env.echo(
                app.lang === 'zh'
                  ? `查看「${itemName}」相似商品 🔍`
                  : `Show similar to "${itemName}" 🔍`
              )
              const similar = getSubstitutes(key).slice(0, 4)
              if (similar.length === 0) {
                drawerCbRef.current = null
                setDrawerKey(key)
                return
              }
              ;(async () => {
                // Surface the agent's reasoning trace for the "show similar"
                // request — scoped to the dinner-prep demo where the side panel
                // is visible. Knowledge graph → Kowloon Grocery SKU check →
                // ranking → results.
                const isDinner = app.flow === 'dinner'
                if (isDinner) {
                  env.pushThought?.({
                    kind: 'reason',
                    text: `Sandy wants to compare "${itemName}" against alternatives — likely sanity-checking the pick before committing. Surfacing the top peer products with the same constraints already in play (peanut-free, family-of-4).`,
                  })
                  await env.wait(400)
                  env.pushThought?.({
                    kind: 'tool',
                    label: 'knowledge_graph_query',
                    text: `entity="${itemName}" · relation="substitutable_with" · constraints=[peanut_free, family_4] → candidate set returned from the product graph.`,
                  })
                  await env.wait(450)
                  env.pushThought?.({
                    kind: 'tool',
                    label: 'check_sku_inventory',
                    text: 'store="Grocery" · region="Kowloon Bay" → in-stock filter applied · out-of-region & low-stock SKUs dropped from the candidate set.',
                  })
                  await env.wait(400)
                  env.pushThought?.({
                    kind: 'reason',
                    text: 'Ranking the surviving candidates by peanut-safety (hard filter), star rating, price-per-unit, and brand familiarity (Sandy\'s past purchase history). Top 4 surfaced for comparison.',
                  })
                  await env.wait(350)
                  env.pushThought?.({
                    kind: 'tool',
                    label: 'render_similar_grid',
                    text: `items=${similar.length} · layout="grid"`,
                  })
                }
                await env.typing(650)
                env.push({
                  kind: 'agent',
                  html:
                    app.lang === 'zh'
                      ? `搵到 ${similar.length} 款相似商品 👇`
                      : `Found ${similar.length} similar items 👇`,
                })
                env.push({
                  kind: 'cards',
                  keys: similar,
                  layout: 'grid',
                })
              })()
            }}
          />
          </div>
        ))}
      </div>

      {/* Input bar */}
      <div className="bg-white px-3 pt-2 pb-4 border-t border-brand-brd flex gap-1.5 items-center flex-shrink-0">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder={v.ph}
          className="flex-1 bg-brand-cbg border border-brand-brd rounded-2xl px-3 py-1.5 text-[11px] outline-none focus:border-brand-red text-brand-char"
        />
        <button
          onClick={handleSend}
          className="w-8 h-8 rounded-full bg-brand-red text-white flex items-center justify-center hover:opacity-90 transition-opacity"
          aria-label="send"
        >
          <ArrowUp size={14} />
        </button>
      </div>

      {drawerKey && (
        <ProductDrawer
          productKey={drawerKey}
          onClose={() => setDrawerKey(null)}
          onAdd={(qty) => {
            const cb = drawerCbRef.current
            setDrawerKey(null)
            cb?.(qty)
          }}
        />
      )}

      <StorePicker
        open={storePickerOpen}
        onClose={() => setStorePickerOpen(false)}
        onSelect={(s) => {
          app.setPickupStore(s)
          app.setFulfilment('pickup')
          setStorePickerOpen(false)
        }}
      />
    </div>
  )
}

type RowProps = {
  msg: ChatMsg
  agentName: string
  onOption: (action: string, optMsgId: string) => void
  onCardClick: (key: string) => void
  onReplace: (key: string) => void
  onOpenStorePicker: () => void
  onExplore: () => void
}

function MessageRow({
  msg,
  agentName,
  onOption,
  onCardClick,
  onReplace,
  onOpenStorePicker,
  onExplore,
}: RowProps) {
  const { lang } = useApp()
  switch (msg.kind) {
    case 'sep':
      return <Separator text={resolveBi(msg.text, lang)} />
    case 'agent':
      return <AgentBubble agentName={agentName} html={msg.html} />
    case 'user':
      return <UserBubble text={msg.text} />
    case 'typing':
      return <TypingIndicator />
    case 'household':
      return <HouseholdCard />
    case 'note-good':
      return <div className="text-[8.5px] text-brand-grn mx-0.5 mb-2 leading-relaxed">{resolveBi(msg.text, lang)}</div>
    case 'note-warn':
      return <div className="text-[8.5px] text-brand-amb mx-0.5 mb-2 leading-relaxed">{resolveBi(msg.text, lang)}</div>
    case 'swap-card':
      return <SwapCard msg={msg} />
    case 'cards':
      return (
        <IngredientCards
          keys={msg.keys}
          source={msg.source}
          label={msg.label}
          layout={msg.layout}
          checkout={msg.checkout}
          locked={msg.locked}
          recommended={msg.recommended}
          onCardClick={onCardClick}
          onReplace={onReplace}
          onOpenStorePicker={onOpenStorePicker}
          onExplore={onExplore}
        />
      )
    case 'deal-row':
      return <DealRow onCardClick={onCardClick} />
    case 'options':
      return (
        <Options
          options={msg.options}
          onOption={(a) => onOption(a, msg.id)}
          selected={msg.selected}
        />
      )
    case 'summary':
      return <SummaryCard rows={msg.rows} total={msg.total} />
    case 'celebrate':
      return <div className="text-center text-[12px] my-1 animate-pop">🎉 🎂 🎈</div>
    case 'image':
      return (
        <RecipeImage
          src={resolveBi(msg.src, lang)}
          alt={resolveBi(msg.alt, lang)}
          caption={msg.caption ? resolveBi(msg.caption, lang) : undefined}
          downloadName={msg.downloadName ?? 'recipe.svg'}
          lang={lang}
        />
      )
  }
}

/**
 * Chat-bubble image. Long-press (mouse hold, touch hold, or right-click) prompts
 * the user to confirm downloading the image to disk.
 */
function RecipeImage({
  src,
  alt,
  caption,
  downloadName,
  lang,
}: {
  src: string
  alt: string
  caption?: string
  downloadName: string
  lang: Lang
}) {
  const timerRef = useRef<number | null>(null)
  const triggeredRef = useRef(false)

  const promptDownload = async () => {
    const confirmed = window.confirm(
      lang === 'zh'
        ? `係咪要下載「${alt}」呢張相？`
        : `Download "${alt}"?`
    )
    if (!confirmed) return
    try {
      if (src.startsWith('data:')) {
        // Data URL (e.g. the inline SVG recipe card) — download directly.
        const a = document.createElement('a')
        a.href = src
        a.download = downloadName
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        return
      }
      const res = await fetch(src, { mode: 'cors' })
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = objectUrl
      a.download = downloadName
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(objectUrl)
    } catch {
      // CORS or network fallback — open in a new tab so the user can save it.
      window.open(src, '_blank', 'noopener,noreferrer')
    }
  }

  const startPress = () => {
    triggeredRef.current = false
    timerRef.current = window.setTimeout(() => {
      triggeredRef.current = true
      promptDownload()
    }, 550)
  }
  const endPress = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  return (
    <div className={`mb-2 animate-fade-up ${AGENT_COL_CLASS}`}>
      <button
        type="button"
        onMouseDown={startPress}
        onMouseUp={endPress}
        onMouseLeave={endPress}
        onTouchStart={startPress}
        onTouchEnd={endPress}
        onTouchMove={endPress}
        onTouchCancel={endPress}
        onContextMenu={(e) => {
          e.preventDefault()
          promptDownload()
        }}
        onDragStart={(e) => e.preventDefault()}
        className="block w-full overflow-hidden rounded-2xl border border-brand-brd bg-brand-cream cursor-pointer select-none"
        aria-label={alt}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          draggable={false}
          className="w-full h-auto block pointer-events-none select-none"
          style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
        />
      </button>
      {caption && (
        <div className="text-[9px] text-brand-mu mt-1 ml-1 font-mono">
          {caption}
        </div>
      )}
      <div className="text-[8.5px] text-brand-mu/70 mt-0.5 ml-1 italic">
        {lang === 'zh' ? '長按相片可下載' : 'Long-press image to download'}
      </div>
    </div>
  )
}

function Separator({ text }: { text: string }) {
  return (
    <div className="text-center text-[8px] text-brand-mu tracking-widest uppercase my-2 mb-3 flex items-center gap-1.5 font-mono">
      <span className="flex-1 h-px bg-black/10" />
      {text}
      <span className="flex-1 h-px bg-black/10" />
    </div>
  )
}

// Uniform chat-column widths.
// The phone frame is 393px wide; the chat scroll area has px-2.5 (≈10px each side),
// so the usable inner width is ~373px. Agent rows reserve 22px for the avatar
// + 6px gap, so non-bubble agent outputs use ml-[28px] to line up with the bubble.
// All agent-side outputs (text, options, basket list, recipe image, etc.) share
// AGENT_COL_WIDTH; user-side bubbles share USER_BUBBLE_WIDTH on the right edge.
const AGENT_COL_WIDTH = 'w-[270px]'
/** Class string for non-bubble agent outputs — adds the avatar-gap offset. */
const AGENT_COL_CLASS = `ml-[28px] ${AGENT_COL_WIDTH}`
const AGENT_BUBBLE_WIDTH = AGENT_COL_WIDTH
const USER_BUBBLE_WIDTH = AGENT_COL_WIDTH

function AgentBubble({ agentName, html }: { agentName: string; html: string | BiLang }) {
  const { lang } = useApp()
  return (
    <div className="flex items-end gap-1.5 mb-1">
      <div className="w-[22px] h-[22px] rounded-md bg-brand-red flex items-center justify-center text-[12px] shrink-0 mb-0.5">
        🛒
      </div>
      <div className={`flex flex-col ${AGENT_BUBBLE_WIDTH}`}>
        <div className="text-[7.5px] text-brand-mu tracking-wider mb-0.5 ml-px font-mono">
          {agentName}
        </div>
        <div
          className="bg-white rounded-[3px_12px_12px_12px] text-brand-char shadow-sm px-2.5 py-1.5 text-[11px] leading-snug animate-fade-up"
          dangerouslySetInnerHTML={{ __html: resolveBi(html, lang) }}
        />
      </div>
    </div>
  )
}

/**
 * Sandy's profile picture. Drop the JPG (or PNG) at `app/public/sandy.jpg` and
 * the avatar populates automatically. The onError fallback paints a coloured
 * "S" pill so the chat still looks right even if the file is missing.
 */
function SandyAvatar() {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className="w-[22px] h-[22px] rounded-full bg-gradient-to-br from-[#F5C8A8] to-[#D89A6E] text-white text-[9.5px] font-black flex items-center justify-center shrink-0 mb-0.5 font-display">
        S
      </div>
    )
  }
  return (
    <img
      src="/sandy.jpg"
      alt="Sandy"
      onError={() => setFailed(true)}
      className="w-[22px] h-[22px] rounded-full object-cover shrink-0 mb-0.5"
    />
  )
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex items-end justify-end gap-1.5 mb-2">
      <div
        className={`bg-brand-red text-white rounded-[12px_3px_12px_12px] px-2.5 py-1.5 text-[11px] leading-snug animate-fade-up ${USER_BUBBLE_WIDTH}`}
        style={{ boxShadow: '0 2px 7px rgba(227,24,55,.22)' }}
      >
        {text}
      </div>
      <SandyAvatar />
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-1.5 mb-1">
      <div className="w-[22px] h-[22px] rounded-md bg-brand-red flex items-center justify-center text-[12px] shrink-0 mb-0.5">
        🛒
      </div>
      <div className="flex items-center gap-1 px-2.5 py-2 bg-white rounded-[3px_12px_12px_12px] shadow-sm mb-1">
        <span className="w-[5px] h-[5px] rounded-full bg-brand-mu animate-typing-bounce" />
        <span
          className="w-[5px] h-[5px] rounded-full bg-brand-mu animate-typing-bounce"
          style={{ animationDelay: '.2s' }}
        />
        <span
          className="w-[5px] h-[5px] rounded-full bg-brand-mu animate-typing-bounce"
          style={{ animationDelay: '.4s' }}
        />
      </div>
    </div>
  )
}

function HouseholdCard() {
  const { lang } = useApp()
  const zh = lang === 'zh'
  return (
    <div className="bg-white border-[1.5px] border-brand-brd rounded-[10px] px-3 py-2.5 mb-2 animate-fade-up">
      <div className="text-[7.5px] text-brand-mu tracking-widest uppercase mb-2 font-mono">
        {zh ? '你嘅家庭設定' : 'Your household'}
      </div>
      <div className="flex items-center gap-2 py-1 border-b border-brand-brd text-[10.5px]">
        <span>👩</span>
        <span className="flex-1 font-semibold">Sandy</span>
      </div>
      <div className="flex items-center gap-2 py-1 border-b border-brand-brd text-[10.5px]">
        <span>👨</span>
        <span className="flex-1 font-semibold">{zh ? '丈夫' : 'Husband'}</span>
      </div>
      <div className="flex items-center gap-2 py-1 border-b border-brand-brd text-[10.5px]">
        <span>👦</span>
        <span className="flex-1 font-semibold">{zh ? '仔仔' : 'Son'}</span>
        <span className="text-[7.5px] bg-[#EAF0FB] text-brand-blu px-1 py-0.5 rounded font-mono">
          🐟 {zh ? '鍾意魚' : 'Loves fish'}
        </span>
      </div>
      <div className="flex items-center gap-2 py-1 text-[10.5px]">
        <span>👧</span>
        <span className="flex-1 font-semibold">{zh ? '女兒' : 'Daughter'}</span>
        <span className="text-[7.5px] bg-[#FEE8EC] text-brand-red-dark px-1 py-0.5 rounded font-mono">
          ⚠️ {zh ? '花生過敏' : 'Peanut allergy'}
        </span>
      </div>
    </div>
  )
}

/**
 * Maps an OOS cart item key to its recommended substitute key. The substitute
 * is rendered inline (greyed out as "Replaced" once the swap is in the cart).
 *
 * Beef is intentionally NOT here — it carries `priceUp: true` and its row
 * keeps the dedicated priceUp render (strikethrough old price + raised price),
 * with qty 0 in INITIAL_CART so the box appears greyed-out by default.
 */
const SUBSTITUTES: Record<string, string> = {
  egg_bad: 'egg_freds',
}

/**
 * Return up to 4 substitute product keys for any product.
 * Priority: explicit `similar` array → emoji match → tag/allergen overlap → arbitrary filler.
 * Guarantees a non-empty list as long as PRODUCTS has at least 5 entries.
 */
function getSubstitutes(key: string): string[] {
  const p = PRODUCTS[key]
  if (!p) return []

  // 1. Start with the curated list
  const out: string[] = []
  for (const k of p.similar ?? []) {
    if (k !== key && PRODUCTS[k] && !out.includes(k)) out.push(k)
    if (out.length >= 4) return out
  }

  // 2. Score remaining candidates by similarity
  const tags = new Set(p.tags ?? [])
  const allergens = new Set(p.allergens ?? [])
  const scored = Object.entries(PRODUCTS)
    .filter(([k]) => k !== key && !out.includes(k))
    .map(([k, prod]) => {
      let score = 0
      if (prod.emoji === p.emoji) score += 10
      score += (prod.tags ?? []).filter((t) => tags.has(t)).length * 3
      score += (prod.allergens ?? []).filter((a) => allergens.has(a)).length
      return { k, score }
    })
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)

  for (const { k } of scored) {
    if (!out.includes(k)) out.push(k)
    if (out.length >= 4) return out
  }

  // 3. Final filler — pick any other product keys to reach 4
  for (const k of Object.keys(PRODUCTS)) {
    if (k === key || out.includes(k)) continue
    out.push(k)
    if (out.length >= 4) break
  }
  return out
}

/** [productKey, tag] — shown as "Suggested for you" in the checkout basket.
 *  tag: 'sponsored' | 'birthday' | null */
const BASKET_SUGGESTIONS: [string, 'sponsored' | 'birthday' | null][] = [
  ['hokkaido_cake', 'birthday'],
  ['sug_shampoo', null],
  ['sug_snack', null],
]

function IngredientCards({
  keys,
  source,
  label,
  layout = 'scroll',
  checkout = false,
  locked = false,
  recommended,
  onCardClick,
  onReplace,
  onOpenStorePicker,
  onExplore,
}: {
  keys?: string[]
  source?: 'cart'
  label?: string | BiLang
  layout?: 'scroll' | 'list' | 'grid'
  checkout?: boolean
  locked?: boolean
  recommended?: Record<string, string | BiLang>
  onCardClick: (k: string) => void
  onReplace?: (k: string) => void
  onOpenStorePicker?: () => void
  onExplore?: () => void
}) {
  const { lang, cart, setCart, setScreen, fulfilment, setFulfilment, pickupStore, loyaltyApplied, setLoyaltyApplied, flow, deliveryDateOffset, deliveryTimeSlot, setDeliveryDialogOpen } = useApp()
  // Anchor pickup-time formatting to the scenario's fixed demo time so the
  // basket card matches the StorePicker (which already uses getDemoNow).
  const demoNow = getDemoNow(flow)
  const v = tr(lang)
  // Derive keys from the live cart when the message is cart-sourced; otherwise
  // use the explicit list passed in by the agent step.
  const resolvedKeys: string[] = source === 'cart' ? cart.map((ci) => ci.key) : (keys ?? [])
  const [expandedPromos, setExpandedPromos] = useState<Set<string>>(new Set())
  const [rationaleKey, setRationaleKey] = useState<string | null>(null)
  const togglePromo = (key: string) => {
    setExpandedPromos((s) => {
      const next = new Set(s)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  if (layout === 'list') {
    const adjQty = (key: string, d: number) => {
      if (locked) return
      setCart((c) => {
        const ex = c.find((ci) => ci.key === key)
        if (!ex) {
          if (d > 0) return [...c, { key, qty: 1 }]
          return c
        }
        // Allow qty to drop to 0 — the row stays in the cart (greyed out)
        // so the user can bring it back via the "+" button.
        const nextQty = Math.max(0, ex.qty + d)
        return c.map((ci) => (ci.key === key ? { ...ci, qty: nextQty } : ci))
      })
    }

    return (
      <div className={`mb-2 animate-fade-up ${AGENT_COL_CLASS}`}>
        {label && (
          <div className="text-[8px] text-brand-mu tracking-wider uppercase mb-1 ml-px font-mono">
            {resolveBi(label, lang)}
          </div>
        )}
        <div className="bg-white border-[1.5px] border-brand-brd rounded-[10px] overflow-hidden">
          {(() => {
            type ListRow =
              | { kind: 'item'; key: string }
              | { kind: 'sub'; origKey: string; subKey: string }
            // Keys rendered as sub rows must not also appear as standalone items
            const subRowKeys = new Set(
              resolvedKeys.flatMap((k) => { const s = SUBSTITUTES[k]; return s ? [s] : [] })
            )
            const rows: ListRow[] = []
            for (const key of resolvedKeys) {
              if (subRowKeys.has(key)) continue  // shown inline as sub row, not as a standalone item
              rows.push({ kind: 'item', key })
              const subKey = SUBSTITUTES[key]
              if (subKey) {
                rows.push({ kind: 'sub', origKey: key, subKey })
              }
            }
            return rows.map((row, i) => {
              const isLast = i === rows.length - 1
              const borderB = isLast ? '' : 'border-b border-brand-brd'

              /* ── Substitute suggestion row ───────────────────────── */
              if (row.kind === 'sub') {
                const sub = PRODUCTS[row.subKey]
                if (!sub) return null
                const subName = lang === 'zh' ? sub.name.zh : sub.name.en
                const subIsActive = cart.some((ci) => ci.key === row.subKey)
                return (
                  <div key={`sub-${row.subKey}`} className={`min-h-[95px] flex items-stretch gap-2 px-2.5 py-2 bg-[#F8FDF9] border-l-[3px] border-brand-grn ${borderB}`}>
                      <div className="w-11 h-11 rounded-md bg-brand-cream border border-brand-brd flex items-center justify-center overflow-hidden shrink-0 text-xl">
                        {sub.image
                          ? <img src={sub.image} alt="" loading="lazy" className="w-full h-full object-contain" />
                          : sub.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-1 flex-wrap">
                          <span className="text-[10.5px] font-semibold text-brand-char leading-tight">{subName}</span>
                          <span className="text-[7px] bg-brand-grn text-white rounded px-1 font-mono font-semibold tracking-wide shrink-0 mt-px whitespace-nowrap">
                            {subIsActive
                              ? (lang === 'zh' ? '✓ 已替換' : '✓ Replacing')
                              : (lang === 'zh' ? '💡 建議' : '💡 Swap')}
                          </span>
                        </div>
                        <div className="flex items-center gap-px mt-0.5">
                          <Stars rating={sub.rating} />
                          <span className="text-[8px] text-brand-mu font-mono ml-1">{sub.rating}</span>
                        </div>
                        <div className="text-[8px] text-brand-mu font-mono mt-px">
                          {lang === 'zh' ? sub.brand.zh : sub.brand.en} · {sub.size}
                        </div>
                        <div className="min-h-[18px]">
                          {sub.promo && (() => {
                            const subKey = row.subKey
                            const isExpanded = expandedPromos.has(subKey)
                            const short = lang === 'zh' ? sub.promo!.short.zh : sub.promo!.short.en
                            const full = sub.promo!.full
                              ? lang === 'zh' ? sub.promo!.full.zh : sub.promo!.full.en
                              : null
                            const hasMore = !!full && full !== short
                            return (
                              <button
                                onClick={() => hasMore && togglePromo(subKey)}
                                className={`mt-1 text-left ${hasMore ? 'cursor-pointer' : 'cursor-default'} block w-full`}
                                aria-expanded={isExpanded}
                              >
                                <div className={`text-[9px] text-brand-grn bg-[#F0FBF4] border border-[#B7E5CA] rounded px-1.5 py-0.5 leading-snug ${isExpanded ? '' : 'truncate'}`}>
                                  🏷️ {isExpanded && full ? full : short}
                                  {hasMore && (
                                    <span className="text-brand-mu ml-1 font-mono">
                                      {isExpanded ? '收起' : '…'}
                                    </span>
                                  )}
                                </div>
                              </button>
                            )
                          })()}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0 w-[88px]">
                        {/* Price — applies priceLine rules (e.g. bundle_qty_price) so
                            promos like "2 for $27" show the strikethrough+green pattern. */}
                        {(() => {
                          const subQty = cart.find((ci) => ci.key === row.subKey)?.qty ?? 1
                          const subLine = priceLine(sub, subQty)
                          const staticDiscount = !!sub.origPrice && sub.origPrice > sub.price
                          if (subLine.discounted) {
                            return (
                              <>
                                <div className="text-[10px] line-through text-brand-mu leading-none tabular-nums">${subLine.original}</div>
                                <div className="text-[13px] font-bold leading-none tabular-nums text-brand-grn">${subLine.total}</div>
                              </>
                            )
                          }
                          if (staticDiscount) {
                            return (
                              <>
                                <div className="text-[10px] line-through text-brand-mu leading-none tabular-nums">${sub.origPrice}</div>
                                <div className="text-[13px] font-bold leading-none tabular-nums text-brand-grn">${sub.price}</div>
                              </>
                            )
                          }
                          return (
                            <>
                              <div className="text-[13px] font-bold leading-none tabular-nums text-brand-char">${subLine.total}</div>
                              <div className="h-[10px]" aria-hidden />
                            </>
                          )
                        })()}
                        {/* Qty stepper for the substitute */}
                        <div className={`flex items-center rounded overflow-hidden border ${locked ? 'bg-neutral-100 border-neutral-200' : 'bg-brand-cbg border-brand-brd'}`}>
                          <button
                            onClick={() => {
                              if (locked) return
                              setCart((c) => {
                                const ex = c.find((ci) => ci.key === row.subKey)
                                if (!ex) return c
                                const nextQty = ex.qty - 1
                                if (nextQty < 1) return c.filter((ci) => ci.key !== row.subKey)
                                return c.map((ci) => ci.key === row.subKey ? { ...ci, qty: nextQty } : ci)
                              })
                            }}
                            disabled={locked}
                            className={`w-5 h-5 text-[13px] font-bold leading-none ${locked ? 'text-neutral-300 cursor-not-allowed' : 'text-brand-red cursor-pointer hover:bg-[#FEF0F3]'}`}
                            aria-label="decrease"
                          >−</button>
                          <div className={`w-5 text-center text-[10px] font-semibold tabular-nums ${locked ? 'text-neutral-400' : ''}`}>
                            {cart.find((ci) => ci.key === row.subKey)?.qty ?? 1}
                          </div>
                          <button
                            onClick={() => {
                              if (locked) return
                              setCart((c) => {
                                const ex = c.find((ci) => ci.key === row.subKey)
                                if (ex) return c.map((ci) => ci.key === row.subKey ? { ...ci, qty: ci.qty + 1 } : ci)
                                return [...c, { key: row.subKey, qty: 1 }]
                              })
                            }}
                            disabled={locked}
                            className={`w-5 h-5 text-[13px] font-bold leading-none ${locked ? 'text-neutral-300 cursor-not-allowed' : 'text-brand-red cursor-pointer hover:bg-[#FEF0F3]'}`}
                            aria-label="increase"
                          >+</button>
                        </div>
                        {/* More alternatives */}
                        <button
                          onClick={() => !locked && onReplace?.(row.origKey)}
                          disabled={locked}
                          className={`rounded px-2 py-1 text-[9px] font-semibold leading-none whitespace-nowrap border transition-colors ${locked ? 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed' : 'bg-white border-brand-brd text-brand-char cursor-pointer hover:border-brand-red hover:text-brand-red animate-demo-glow'}`}
                        >
                          {lang === 'zh' ? '查看相似' : 'See Similar'}
                        </button>
                      </div>
                  </div>
                )
              }

              /* ── Regular cart item row ───────────────────────────── */
              const { key } = row
              const isReplaced = key in SUBSTITUTES && cart.some((ci) => ci.key === SUBSTITUTES[key])
              const p = PRODUCTS[key]
              if (!p) return null
              const name = lang === 'zh' ? p.name.zh : p.name.en
              const inCart = cart.find((ci) => ci.key === key)
              const qty = inCart?.qty ?? 1
              const isRemoved = qty === 0
              // For priceLine display in qty=0 rows, use 1 so the per-unit
              // strikethrough/red price stays visible even when the user has
              // removed the item from the order.
              const line = priceLine(p, qty === 0 ? 1 : qty)
              return (
              <div
                key={key}
                className={`flex items-stretch gap-2 min-h-[95px] px-2.5 py-2 transition-opacity ${borderB} ${(isReplaced || isRemoved) ? 'opacity-40' : ''}`}
              >
                <button
                  onClick={() => onCardClick(key)}
                  className="w-11 h-11 rounded-md bg-brand-cream border border-brand-brd flex items-center justify-center text-2xl shrink-0 cursor-pointer hover:border-brand-red transition-colors overflow-hidden"
                  aria-label="view details"
                >
                  {p.image
                    ? <img src={p.image} alt="" loading="lazy" className="w-full h-full object-contain" />
                    : p.emoji}
                </button>
                <div className="flex-1 min-w-0">
                  <button
                    onClick={() => onCardClick(key)}
                    className="block w-full text-left cursor-pointer"
                  >
                    <div className="flex items-start gap-1 flex-wrap">
                      <span className="text-[11.5px] font-semibold text-brand-char leading-tight">
                        {name}
                      </span>
                      {p.oos && (
                        <span className="text-[7px] bg-[#FFECEE] text-brand-red rounded px-1 font-mono shrink-0 mt-px">
                          {v.oos}
                        </span>
                      )}
                      {p.priceUp && (
                        <span className="text-[7px] bg-[#FFF3E0] text-[#E65100] rounded px-1 font-mono shrink-0 mt-px">
                          ↑ {lang === 'zh' ? '價格升' : 'Price up'}
                        </span>
                      )}
                      {p.sponsored && (
                        <span className="text-[7px] bg-[#EEF4FB] text-[#1565C0] border border-[#90CAF9] rounded px-1 font-mono shrink-0 mt-px tracking-wide">
                          {lang === 'zh' ? '贊助' : 'Sponsored'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-px mt-0.5">
                      <Stars rating={p.rating} />
                      <span className="text-[8px] text-brand-mu font-mono ml-1">
                        {p.rating}
                      </span>
                    </div>
                  </button>
                  <div className="min-h-[18px]">
                  {p.promo && (() => {
                    const isExpanded = expandedPromos.has(key)
                    const short = lang === 'zh' ? p.promo.short.zh : p.promo.short.en
                    const full = p.promo.full
                      ? lang === 'zh'
                        ? p.promo.full.zh
                        : p.promo.full.en
                      : null
                    const hasMore = !!full && full !== short
                    return (
                      <button
                        onClick={() => hasMore && togglePromo(key)}
                        className={`mt-1 text-left ${hasMore ? 'cursor-pointer' : 'cursor-default'} block w-full`}
                        aria-expanded={isExpanded}
                      >
                        <div
                          className={`text-[9px] text-brand-grn bg-[#F0FBF4] border border-[#B7E5CA] rounded px-1.5 py-0.5 leading-snug ${
                            isExpanded ? '' : 'truncate'
                          }`}
                        >
                          🏷️ {isExpanded && full ? full : short}
                          {hasMore && (
                            <span className="text-brand-mu ml-1 font-mono">
                              {isExpanded ? '收起' : '…'}
                            </span>
                          )}
                        </div>
                      </button>
                    )
                  })()}
                  </div>
                </div>
                <div className="flex flex-col items-end justify-between shrink-0 gap-1 w-[88px]">
                  {isReplaced ? (
                    <div className="h-full flex items-center justify-end">
                      <span className="text-[7.5px] font-mono text-brand-mu bg-neutral-100 border border-neutral-200 px-2 py-1 rounded-full whitespace-nowrap">
                        {lang === 'zh' ? '已替換' : 'Replaced'}
                      </span>
                    </div>
                  ) : p.oos ? (
                    <>
                      <div className="h-[13px]" aria-hidden />
                      <button
                        onClick={() => !locked && onReplace?.(key)}
                        disabled={locked}
                        className={`rounded-md border px-2 py-1 text-[9.5px] font-semibold whitespace-nowrap leading-none transition-colors ${
                          locked
                            ? 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed'
                            : 'bg-white border-brand-brd text-brand-char cursor-pointer hover:border-brand-red hover:text-brand-red animate-demo-glow'
                        }`}
                      >
                        {lang === 'zh' ? '查看相似' : 'See Similar'}
                      </button>
                    </>
                  ) : p.priceUp ? (
                    <>
                      {p.prevPrice && (
                        <div className="text-[10px] line-through text-brand-mu leading-none tabular-nums">
                          ${p.prevPrice}
                        </div>
                      )}
                      <div className="text-[13px] font-bold leading-none tabular-nums text-brand-red">
                        ${line.original}
                      </div>
                      <div className="text-[8px] text-brand-mu font-mono leading-none h-[10px]">
                        {qty > 1 ? `$${p.price} × ${qty}` : ''}
                      </div>
                      <div className={`flex items-center rounded overflow-hidden border ${locked ? 'bg-neutral-100 border-neutral-200' : 'bg-brand-cbg border-brand-brd'}`}>
                        <button onClick={() => adjQty(key, -1)} disabled={locked} className={`w-5 h-5 text-[13px] font-bold leading-none ${locked ? 'text-neutral-300 cursor-not-allowed' : 'text-brand-red cursor-pointer hover:bg-[#FEF0F3]'}`} aria-label="decrease">−</button>
                        <div className={`w-5 text-center text-[10px] font-semibold tabular-nums ${locked ? 'text-neutral-400' : ''}`}>{qty}</div>
                        <button onClick={() => adjQty(key, 1)} disabled={locked} className={`w-5 h-5 text-[13px] font-bold leading-none ${locked ? 'text-neutral-300 cursor-not-allowed' : 'text-brand-red cursor-pointer hover:bg-[#FEF0F3]'}`} aria-label="increase">+</button>
                      </div>
                      <button
                        onClick={() => !locked && onReplace?.(key)}
                        disabled={locked}
                        className={`rounded-md border px-2 py-1 text-[9.5px] font-semibold whitespace-nowrap leading-none transition-colors ${
                          locked
                            ? 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed'
                            : 'bg-white border-brand-brd text-brand-char cursor-pointer hover:border-brand-red hover:text-brand-red animate-demo-glow'
                        }`}
                      >
                        {lang === 'zh' ? '查看相似' : 'See Similar'}
                      </button>
                    </>
                  ) : (
                    <>
                      {line.discounted ? (
                        <>
                          <div className="text-[10px] line-through text-brand-mu leading-none tabular-nums">
                            ${line.original}
                          </div>
                          <div className="text-[13px] font-bold leading-none tabular-nums text-brand-grn">
                            ${formatMoney(line.total)}
                          </div>
                        </>
                      ) : p.origPrice && p.origPrice > p.price ? (
                        <>
                          <div className="text-[10px] line-through text-brand-mu leading-none tabular-nums">
                            ${p.origPrice * qty}
                          </div>
                          <div className="text-[13px] font-bold leading-none tabular-nums text-brand-grn">
                            ${line.original}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-[13px] font-bold leading-none tabular-nums text-brand-char">
                            ${line.original}
                          </div>
                          <div className="h-[10px]" aria-hidden />
                        </>
                      )}
                      <div className="text-[8px] text-brand-mu font-mono leading-none h-[10px]">
                        {qty > 1 ? `$${p.price} × ${qty}` : ''}
                      </div>
                      <div className={`flex items-center rounded overflow-hidden border ${locked ? 'bg-neutral-100 border-neutral-200' : 'bg-brand-cbg border-brand-brd'}`}>
                        <button onClick={() => adjQty(key, -1)} disabled={locked} className={`w-5 h-5 text-[13px] font-bold leading-none ${locked ? 'text-neutral-300 cursor-not-allowed' : 'text-brand-red cursor-pointer hover:bg-[#FEF0F3]'}`} aria-label="decrease">−</button>
                        <div className={`w-5 text-center text-[10px] font-semibold tabular-nums ${locked ? 'text-neutral-400' : ''}`}>{qty}</div>
                        <button onClick={() => adjQty(key, 1)} disabled={locked} className={`w-5 h-5 text-[13px] font-bold leading-none ${locked ? 'text-neutral-300 cursor-not-allowed' : 'text-brand-red cursor-pointer hover:bg-[#FEF0F3]'}`} aria-label="increase">+</button>
                      </div>
                      <button
                        onClick={() => !locked && onReplace?.(key)}
                        disabled={locked}
                        className={`rounded-md border px-2 py-1 text-[9.5px] font-semibold whitespace-nowrap leading-none transition-colors ${
                          locked
                            ? 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed'
                            : 'bg-white border-brand-brd text-brand-char cursor-pointer hover:border-brand-red hover:text-brand-red'
                        }`}
                      >
                        {lang === 'zh' ? '查看相似' : 'See Similar'}
                      </button>
                    </>
                  )}
                </div>
              </div>
              )
            })
          })()}

          {/* ── Suggested for you — before checkout footer ─── */}
          {checkout && (() => {
            const suggestions = BASKET_SUGGESTIONS.filter(([k]) => !cart.some((ci) => ci.key === k))
            if (suggestions.length === 0) return null
            return (
              <div className="border-t border-brand-brd">
                <div className="text-[8px] text-brand-mu tracking-wider uppercase px-2.5 pt-2 pb-1.5 font-mono">
                  {lang === 'zh' ? '⭐ 為你推薦' : '⭐ Suggested for you'}
                </div>
                {suggestions.map(([k, tag], idx) => {
                  const sp = PRODUCTS[k]
                  if (!sp) return null
                  const spName = lang === 'zh' ? sp.name.zh : sp.name.en
                  return (
                    <div key={k} className={`flex items-stretch gap-2 min-h-[95px] px-2.5 py-2 bg-[#FFFDF0] ${idx < suggestions.length - 1 ? 'border-b border-brand-brd' : ''}`}>
                      <div className="w-11 h-11 rounded-md bg-brand-cream border border-brand-brd flex items-center justify-center overflow-hidden shrink-0 text-2xl">
                        {sp.image
                          ? <img src={sp.image} alt="" loading="lazy" className="w-full h-full object-contain" />
                          : sp.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-1 flex-wrap">
                          <span className="text-[11.5px] font-semibold text-brand-char leading-tight">
                            {spName}
                          </span>
                          {tag === 'sponsored' && (
                            <span className="text-[7px] bg-[#4A90D9] text-white rounded px-1 font-mono shrink-0 mt-px">
                              {lang === 'zh' ? '贊助' : 'Ad'}
                            </span>
                          )}
                          {tag === 'birthday' && (
                            <span className="text-[7px] bg-[#FEE8EC] text-brand-red-dark rounded px-1 font-mono shrink-0 mt-px whitespace-nowrap">
                              🎂 {lang === 'zh' ? '生日快到喇！' : "Your birthday's soon!"}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-px mt-0.5">
                          <Stars rating={sp.rating} />
                          <span className="text-[8px] text-brand-mu font-mono ml-1">{sp.rating}</span>
                        </div>
                        <div className="text-[8.5px] text-brand-mu font-mono mt-px">
                          {lang === 'zh' ? sp.brand.zh : sp.brand.en} · {sp.size}
                        </div>
                        <div className="min-h-[18px]" />
                      </div>
                      <div className="flex flex-col items-end justify-between shrink-0 gap-1 w-[88px]">
                        {sp.origPrice && sp.origPrice > sp.price ? (
                          <>
                            <div className="text-[10px] line-through text-brand-mu leading-none tabular-nums">${sp.origPrice}</div>
                            <div className="text-[13px] font-bold leading-none tabular-nums text-brand-grn">${sp.price}</div>
                          </>
                        ) : (
                          <>
                            <div className="text-[13px] font-bold leading-none tabular-nums text-brand-char">${sp.price}</div>
                            <div className="h-[10px]" aria-hidden />
                          </>
                        )}
                        <button
                          onClick={() => setCart((c) => {
                            const ex = c.find((ci) => ci.key === k)
                            if (ex) return c.map((ci) => ci.key === k ? { ...ci, qty: ci.qty + 1 } : ci)
                            return [...c, { key: k, qty: 1 }]
                          })}
                          className="bg-brand-red text-white border-none rounded-md px-2 py-1 text-[9px] font-semibold cursor-pointer hover:bg-brand-red-dark transition-colors whitespace-nowrap leading-none w-full text-center"
                        >
                          {lang === 'zh' ? '＋ 加入' : '+ Add'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          })()}

          {checkout && (() => {
            const subtotal = resolvedKeys.reduce((sum, k) => {
              const p = PRODUCTS[k]
              if (!p || p.oos) return sum
              const inCart = cart.find((ci) => ci.key === k)
              const qty = inCart?.qty ?? 1
              return sum + priceLine(p, qty).total
            }, 0)
            const VOUCHER_VALUE = 23
            const discount = loyaltyApplied ? VOUCHER_VALUE : 0
            const FREE_DELIVERY_THRESHOLD = 500
            const DELIVERY_FEE = 50
            const PACKAGING_FEE = 1
            const PICKUP_FEE = 2
            const isHome = fulfilment === 'home'
            const qualifiesFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD
            const deliveryFee = isHome && !qualifiesFreeDelivery ? DELIVERY_FEE : 0
            const packagingFee = isHome ? PACKAGING_FEE : 0
            const pickupFee = !isHome ? PICKUP_FEE : 0
            const amountToFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal)
            const total = Math.max(0, subtotal - discount + deliveryFee + packagingFee + pickupFee)
            return (
              <div className="border-t-[1.5px] border-brand-char bg-[#FEF6F8] px-2.5 py-2.5">
                <div className="flex items-center justify-between text-[10px] text-brand-mid mb-1">
                  <span>{v.subtotal}</span>
                  <span className="tabular-nums">${subtotal}</span>
                </div>
                {isHome && (
                  <>
                    <div className="flex items-center justify-between text-[10px] text-brand-mid mb-1">
                      <span>🚚 {lang === 'zh' ? '送貨費' : 'Delivery fee'}</span>
                      {qualifiesFreeDelivery ? (
                        <span className="tabular-nums text-brand-grn">
                          {lang === 'zh' ? '免費' : 'Free'}
                        </span>
                      ) : (
                        <span className="tabular-nums">${DELIVERY_FEE}</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-brand-mid mb-2">
                      <span>📦 {lang === 'zh' ? '包裝費' : 'Packaging fee'}</span>
                      <span className="tabular-nums">${PACKAGING_FEE}</span>
                    </div>
                  </>
                )}
                {!isHome && (
                  <div className="flex items-center justify-between text-[10px] text-brand-mid mb-1">
                    <span>🏬 {lang === 'zh' ? '門市自取手續費' : 'Click & Collect handling fee'}</span>
                    <span className="tabular-nums">${PICKUP_FEE}</span>
                  </div>
                )}

                {/* loyalty voucher — after fees, before total */}
                <button
                  onClick={() => !locked && setLoyaltyApplied(!loyaltyApplied)}
                  disabled={locked}
                  className={`w-full flex items-center gap-1.5 text-[10px] mb-1 text-left transition-colors ${
                    locked ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  {/* Radio circle */}
                  <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    loyaltyApplied ? 'border-brand-grn' : 'border-brand-mu'
                  }`}>
                    {loyaltyApplied && <div className="w-1.5 h-1.5 rounded-full bg-brand-grn" />}
                  </div>
                  <span className="bg-brand-blu text-white text-[6.5px] font-black px-1.5 py-0.5 rounded font-mono tracking-wider shrink-0">
                    VCH
                  </span>
                  <span className={`flex-1 ${loyaltyApplied ? 'text-brand-grn font-medium' : 'text-brand-mid'}`}>
                    {lang === 'zh' ? '$23 現金券（積分錢包）' : '$23 Off Voucher (Loyalty wallet)'}
                  </span>
                  <span className={`shrink-0 tabular-nums ${loyaltyApplied ? 'text-brand-grn font-medium' : 'text-brand-mu'}`}>
                    -${VOUCHER_VALUE}
                  </span>
                </button>

                {/* Fulfilment toggle */}
                <div className="flex items-center bg-white rounded-lg border border-brand-brd p-0.5 mb-1.5">
                  <button
                    onClick={() => {
                      if (locked) return
                      setFulfilment('home')
                      // Tap the Home delivery button → date+slot picker pops up,
                      // no detour through the cart screen needed.
                      setDeliveryDialogOpen(true)
                    }}
                    disabled={locked}
                    className={`flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[10px] font-semibold transition-colors ${
                      locked
                        ? fulfilment === 'home'
                          ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed shadow-sm'
                          : 'text-neutral-300 cursor-not-allowed'
                        : fulfilment === 'home'
                          ? 'bg-brand-red text-white shadow-sm cursor-pointer'
                          : 'text-brand-mid hover:text-brand-red cursor-pointer'
                    }`}
                  >
                    <span>🚚</span>
                    <span>{lang === 'zh' ? '送貨上門' : 'Home delivery'}</span>
                  </button>
                  <button
                    onClick={() => { if (!locked) onOpenStorePicker?.() }}
                    disabled={locked}
                    className={`flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[10px] font-semibold transition-colors ${
                      locked
                        ? fulfilment === 'pickup'
                          ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed shadow-sm'
                          : 'text-neutral-300 cursor-not-allowed'
                        : fulfilment === 'pickup'
                          ? 'bg-brand-red text-white shadow-sm cursor-pointer'
                          : 'text-brand-mid hover:text-brand-red cursor-pointer'
                    }`}
                  >
                    <span>🏬</span>
                    <span>{lang === 'zh' ? '門市自取' : 'Click & Collect'}</span>
                  </button>
                </div>

                {/* Selected fulfilment detail */}
                {fulfilment === 'home' ? (
                  <div className="mb-1.5">
                    <div className="text-[9px] text-brand-mu leading-snug">
                      📍{' '}
                      {lang === 'zh'
                        ? `送往：${v.addr}`
                        : `Deliver to: ${v.addr}`}
                    </div>
                    {/* Delivery SLA — reads the date + time slot chosen on the
                        cart screen so the same string is surfaced everywhere. */}
                    <div className="text-[9px] text-brand-grn mt-0.5 leading-snug font-medium">
                      🕘{' '}
                      {lang === 'zh' ? '送貨時間：' : 'Delivery: '}
                      {formatDeliverySlot(flow, deliveryDateOffset, deliveryTimeSlot, lang)}
                    </div>
                    {qualifiesFreeDelivery ? (
                      <div className="text-[9px] text-brand-grn mt-0.5 leading-snug font-medium">
                        🎉{' '}
                        {lang === 'zh'
                          ? `已享免運費（滿$${FREE_DELIVERY_THRESHOLD}）`
                          : `Free delivery unlocked (over $${FREE_DELIVERY_THRESHOLD})`}
                      </div>
                    ) : (
                      <div className="text-[9px] text-brand-amb mt-0.5 leading-snug">
                        💡{' '}
                        {lang === 'zh' ? (
                          <>
                            再買 <strong>${amountToFree}</strong> 即享 <strong>免運費</strong>（滿${FREE_DELIVERY_THRESHOLD}）
                          </>
                        ) : (
                          <>
                            Spend <strong>${amountToFree}</strong> more for <strong>free delivery</strong> (over ${FREE_DELIVERY_THRESHOLD})
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => onOpenStorePicker?.()}
                    className="w-full text-left mb-1.5 cursor-pointer rounded-md animate-demo-glow"
                  >
                    <div className="text-[9px] text-brand-red leading-snug underline">
                      🏬{' '}
                      {pickupStore
                        ? lang === 'zh'
                          ? `取貨門市：${pickupStore.name}`
                          : `Pickup at: ${pickupStore.name}`
                        : lang === 'zh'
                          ? '請選擇取貨門市'
                          : 'Choose a pickup store'}
                    </div>
                    {pickupStore && (
                      <div className="text-[9px] text-brand-grn mt-0.5 font-mono">
                        🕒 {pickupReadySlot(pickupStore.hours, lang, demoNow)}
                      </div>
                    )}
                  </button>
                )}

                {/* Stack total above the two action buttons so neither button is
                    truncated when the agent column is narrow. Buttons share the
                    full row via flex-1 with min-w-0 to allow text shrinking. */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-col">
                    <span className="text-[8.5px] text-brand-mu font-mono uppercase tracking-wider">
                      {v.total}
                    </span>
                    <span className="text-[18px] font-bold text-brand-char leading-none tabular-nums">
                      ${total}
                      <span className="text-[10px] font-medium text-brand-mu ml-1">HKD</span>
                    </span>
                    <span className="text-[8px] text-brand-grn font-mono mt-0.5">
                      🌟 {lang === 'zh' ? `賺 +${Math.floor(total).toLocaleString()} 積分（$1 = 1 pt）` : `Earn +${Math.floor(total).toLocaleString()} loyalty pts ($1 = 1 pt)`}
                    </span>
                  </div>
                  <div className="flex items-stretch gap-1.5">
                    <button
                      onClick={() => !locked && onExplore?.()}
                      disabled={locked}
                      className={`flex-1 min-w-0 rounded-lg border px-2 py-2 text-[11px] font-semibold whitespace-nowrap text-center transition-colors ${
                        locked
                          ? 'border-neutral-200 text-neutral-400 bg-neutral-100 cursor-not-allowed'
                          : 'border-brand-red text-brand-red bg-white cursor-pointer hover:bg-[#FEF0F3]'
                      }`}
                    >
                      {lang === 'zh' ? '🛍️ 繼續購物' : '🛍️ Continue'}
                    </button>
                    <button
                      onClick={() => !locked && setScreen('pay')}
                      disabled={locked}
                      className={`flex-1 min-w-0 border-none rounded-lg px-2 py-2 text-[12px] font-bold whitespace-nowrap text-center transition-colors ${
                        locked
                          ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                          : 'bg-brand-red text-white cursor-pointer hover:bg-brand-red-dark shadow-sm animate-demo-glow'
                      }`}
                      style={locked ? undefined : { boxShadow: '0 2px 7px rgba(227,24,55,.22)' }}
                    >
                      {lang === 'zh' ? '⚡ 立即付款' : '⚡ Pay now'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })()}
        </div>
      </div>
    )
  }

  if (layout === 'grid') {
    return (
      <div className={`mb-2 animate-fade-up relative ${AGENT_COL_CLASS}`}>
        {label && (
          <div className="text-[8px] text-brand-mu tracking-wider uppercase mb-1 ml-px font-mono">
            {resolveBi(label, lang)}
          </div>
        )}
        <div className="grid grid-cols-2 gap-1.5">
          {resolvedKeys.map((key) => {
            const p = PRODUCTS[key]
            if (!p) return null
            const name = lang === 'zh' ? p.name.zh : p.name.en
            const promoShort = p.promo
              ? lang === 'zh'
                ? p.promo.short.zh
                : p.promo.short.en
              : null
            const isRec = recommended ? key in recommended : false
            return (
              <button
                key={key}
                onClick={() => onCardClick(key)}
                className={`border-[1.5px] rounded-[10px] p-2 flex flex-col items-stretch text-left cursor-pointer hover:shadow-sm transition-all ${
                  isRec
                    ? 'bg-[#F0FBF4] border-brand-grn hover:border-brand-grn'
                    : 'bg-white border-brand-brd hover:border-brand-red'
                }`}
              >
                {/* Recommended badge — tap to see rationale */}
                {isRec && (
                  <button
                    onClick={(e) => { e.stopPropagation(); setRationaleKey(key) }}
                    className="bg-brand-grn text-white text-[7.5px] font-bold px-1.5 py-0.5 rounded font-mono tracking-wider mb-1.5 self-start cursor-pointer hover:opacity-85 transition-opacity flex items-center gap-0.5"
                  >
                    {lang === 'zh' ? '✓ 推薦' : '✓ Recommended'}
                    <span className="text-white/70 text-[8px] leading-none">ⓘ</span>
                  </button>
                )}

                {/* Image */}
                <div className="aspect-square w-full bg-brand-cream rounded-md flex items-center justify-center overflow-hidden mb-1.5 shrink-0">
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Fall back to emoji if the remote image fails
                        const img = e.currentTarget
                        img.style.display = 'none'
                        const parent = img.parentElement
                        if (parent && !parent.querySelector('.emoji-fallback')) {
                          const span = document.createElement('span')
                          span.className = 'emoji-fallback text-3xl'
                          span.textContent = p.emoji
                          parent.appendChild(span)
                        }
                      }}
                    />
                  ) : (
                    <span className="text-3xl">{p.emoji}</span>
                  )}
                </div>

                {/* Name */}
                <div className="text-[10px] font-semibold text-brand-char leading-tight line-clamp-2 min-h-[2.4em] mb-1">
                  {name}
                </div>

                {/* Rating */}
                <div className="flex items-center gap-px mb-1">
                  <Stars rating={p.rating} />
                  <span className="text-[7.5px] text-brand-mu font-mono ml-0.5">
                    {p.rating}
                  </span>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-1 mb-1">
                  {p.origPrice && p.origPrice > p.price && (
                    <span className="text-[9px] line-through text-brand-mu tabular-nums">
                      ${p.origPrice}
                    </span>
                  )}
                  <span className="text-[14px] font-bold text-brand-red tabular-nums leading-none">
                    ${p.price}
                  </span>
                </div>

                {/* Promo pill — fixed-height row keeps button aligned across cards */}
                <div className="min-h-[18px] mb-1.5">
                  {promoShort && (
                    <div className="text-[8.5px] text-brand-grn bg-[#F0FBF4] border border-[#B7E5CA] rounded px-1 py-px leading-snug truncate">
                      🏷️ {promoShort}
                    </div>
                  )}
                </div>

                {/* Spacer pushes the action band to the bottom */}
                <div className="flex-1" />

                {/* Add-to-cart action */}
                <div className="bg-brand-red text-white text-[9.5px] font-semibold rounded py-1.5 text-center leading-none">
                  {lang === 'zh' ? '＋ 加入購物車' : '+ Add to cart'}
                </div>
              </button>
            )
          })}
        </div>

        {/* Rationale popover */}
        {rationaleKey && recommended?.[rationaleKey] && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center"
            onClick={() => setRationaleKey(null)}
          >
            <div
              className="bg-white border-[1.5px] border-brand-grn rounded-xl shadow-lg px-3 py-2.5 mx-2 w-full animate-pop"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1">
                  <span className="bg-brand-grn text-white text-[7.5px] font-bold px-1.5 py-0.5 rounded font-mono tracking-wider">
                    {lang === 'zh' ? '✓ 推薦原因' : '✓ Why recommended'}
                  </span>
                </div>
                <button
                  onClick={() => setRationaleKey(null)}
                  className="text-brand-mu hover:text-brand-char transition-colors text-[14px] leading-none cursor-pointer"
                  aria-label="close"
                >
                  ×
                </button>
              </div>
              <p className="text-[10.5px] text-brand-char leading-relaxed">
                {resolveBi(recommended[rationaleKey], lang)}
              </p>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`mb-2 animate-fade-up ${AGENT_COL_CLASS}`}>
      {label && (
        <div className="text-[8px] text-brand-mu tracking-wider uppercase mb-1 ml-px font-mono">
          {resolveBi(label, lang)}
        </div>
      )}
      <div className="flex gap-1.5 overflow-x-auto pb-2.5 px-px snap-x">
        {resolvedKeys.map((key) => {
          const p = PRODUCTS[key]
          if (!p) return null
          let extra = ''
          if (p.oos) extra = 'border-[#FFCDD5] bg-[#FFF8F9]'
          else if (p.swap) extra = 'border-[#A8D9BE] bg-[#F4FBF7]'
          else if (p.birthday) extra = 'border-[#F9C8D5] bg-[#FFF5F7]'
          else if (p.deal) extra = 'border-[#FFA800] bg-[#FFFBF0]'
          else if (p.manning) extra = 'border-brand-orange bg-[#FEF3EA]'
          const brand = lang === 'zh' ? p.brand.zh : p.brand.en
          const name = lang === 'zh' ? p.name.zh : p.name.en
          return (
            <button
              key={key}
              onClick={() => onCardClick(key)}
              className={`relative w-20 flex-shrink-0 bg-white border-[1.5px] border-brand-brd rounded-[10px] px-1.5 py-2 flex flex-col items-center cursor-pointer hover:border-brand-red hover:-translate-y-0.5 transition-all snap-start ${extra}`}
            >
              <div className="w-10 h-10 flex items-center justify-center overflow-hidden mb-0.5 shrink-0">
                {p.image
                  ? <img src={p.image} alt="" loading="lazy" className="w-full h-full object-contain" />
                  : <span className="text-xl leading-none">{p.emoji}</span>}
              </div>
              <div className="text-[7px] text-brand-mu uppercase font-mono mb-px">{brand}</div>
              <div className="text-[8.5px] text-brand-char text-center leading-tight font-semibold">
                {name}
              </div>
              <div className="text-[7px] text-brand-mu">{p.size}</div>
              <div className="flex items-center gap-px justify-center my-0.5">
                <Stars rating={p.rating} />
                <span className="text-[7px] text-brand-mu font-mono ml-0.5">{p.rating}</span>
              </div>
              {p.origPrice ? (
                <>
                  <div className="text-[8px] text-brand-mu line-through">${p.origPrice}</div>
                  <div className="text-[9.5px] font-bold text-brand-grn">${p.price}</div>
                  <div className="text-[6.5px] bg-[#FFF3E0] text-[#E65100] rounded px-1 py-px mt-px font-mono">
                    {lang === 'zh' ? '特價' : 'Sale'}
                  </div>
                </>
              ) : (
                <div
                  className={`text-[9.5px] font-bold mt-px ${
                    p.priceUp ? 'text-brand-red' : p.oos ? 'text-brand-red' : 'text-brand-char'
                  }`}
                >
                  {p.oos ? v.oos : `$${p.price}`}
                </div>
              )}
              {p.oos && (
                <div className="text-[6.5px] bg-[#FFECEE] text-brand-red rounded px-1 py-px mt-px font-mono">
                  {v.oos}
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DealRow({ onCardClick }: { onCardClick: (k: string) => void }) {
  const { lang } = useApp()
  const v = tr(lang)
  return (
    <div className={`mb-2 animate-fade-up ${AGENT_COL_CLASS}`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="bg-[#FFA800] text-white text-[7.5px] font-bold px-2 py-0.5 rounded-full tracking-wider font-mono">
          LIMITED DEAL
        </span>
        <span className="text-[9px] text-[#7A4800] font-semibold">{v.dealTitle}</span>
      </div>
      <div className="bg-white border-[1.5px] border-brand-brd rounded-[10px] overflow-hidden">
        {(['deal1', 'deal2', 'deal3'] as const).map((key, idx) => {
          const p = PRODUCTS[key]
          if (!p) return null
          const brand = lang === 'zh' ? p.brand.zh : p.brand.en
          const name = lang === 'zh' ? p.name.zh : p.name.en
          const sponsored = idx === 0
          return (
            <div
              key={key}
              className={`flex items-stretch gap-2 px-2.5 py-2 ${idx < 2 ? 'border-b border-brand-brd' : ''}`}
            >
              <button
                onClick={() => onCardClick(key)}
                className={`w-11 h-11 rounded-md border border-brand-brd flex items-center justify-center overflow-hidden shrink-0 cursor-pointer hover:border-brand-red transition-colors ${sponsored ? 'bg-[#EEF4FB]' : 'bg-[#FFFBF0]'}`}
                aria-label="view details"
              >
                {p.image
                  ? <img src={p.image} alt="" loading="lazy" className="w-full h-full object-contain" />
                  : <span className="text-2xl leading-none">{p.emoji}</span>}
              </button>
              <div className="flex-1 min-w-0">
                <button onClick={() => onCardClick(key)} className="block w-full text-left cursor-pointer">
                  <div className="flex items-start gap-1 flex-wrap">
                    <span className="text-[11.5px] font-semibold text-brand-char leading-tight">{name}</span>
                    {sponsored && (
                      <span className="text-[7px] bg-[#4A90D9] text-white rounded px-1 font-mono shrink-0 mt-px">
                        {lang === 'zh' ? '贊助' : 'Ad'}
                      </span>
                    )}
                  </div>
                  <div className="text-[8.5px] text-brand-mu font-mono mt-px">{brand} · {p.size}</div>
                  <div className="flex items-center gap-px mt-0.5">
                    <Stars rating={p.rating} />
                    <span className="text-[8px] text-brand-mu font-mono ml-1">{p.rating}</span>
                  </div>
                </button>
                <div className="mt-0.5">
                  <span className="text-[7.5px] bg-[#FFF3E0] text-[#E65100] rounded px-1 py-px font-mono">
                    {lang === 'zh' ? '特價' : 'Sale'}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end justify-between shrink-0 gap-1 w-[64px]">
                <div className="text-[10px] line-through text-brand-mu leading-none tabular-nums">
                  ${p.origPrice}
                </div>
                <div className="text-[13px] font-bold leading-none tabular-nums text-brand-grn">
                  ${p.price}
                </div>
                <button
                  onClick={() => onCardClick(key)}
                  className="bg-brand-red text-white border-none rounded-md px-2 py-1 text-[9.5px] font-semibold cursor-pointer hover:bg-brand-red-dark transition-colors whitespace-nowrap leading-none"
                >
                  {lang === 'zh' ? '加購' : '+ Add'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Options({
  options,
  onOption,
  selected,
}: {
  options: ChatOption[]
  onOption: (a: string) => void
  selected?: string
}) {
  const { lang } = useApp()
  const isUsed = selected !== undefined
  return (
    <div className={`flex flex-col gap-1 mb-2 animate-fade-up ${AGENT_COL_CLASS}`}>
      {options.map((opt, i) => {
        const isChosen = selected === opt.action
        const label = resolveBi(opt.label, lang)
        return (
          <button
            key={i}
            onClick={() => !isUsed && onOption(opt.action)}
            disabled={isUsed}
            className={`border-[1.5px] rounded-lg px-3 py-1.5 text-[10.5px] text-left transition-all ${
              isUsed
                ? isChosen
                  ? 'bg-neutral-100 border-neutral-300 text-neutral-500 cursor-default font-semibold'
                  : 'bg-white border-neutral-200 text-neutral-300 cursor-not-allowed'
                : opt.primary
                  ? 'bg-white border-brand-red text-brand-red font-semibold cursor-pointer hover:bg-[#FEF0F3] hover:translate-x-0.5 animate-demo-glow'
                  : 'bg-white border-brand-brd text-brand-char cursor-pointer hover:bg-[#FEF0F3] hover:border-brand-red hover:text-brand-red-dark hover:translate-x-0.5'
            }`}
          >
            {isChosen ? `✓ ${label}` : label}
          </button>
        )
      })}
    </div>
  )
}

function SwapCard({
  msg,
}: {
  msg: Extract<ChatMsg, { kind: 'swap-card' }>
}) {
  const { lang, cart, setCart } = useApp()
  const p = PRODUCTS[msg.key]
  if (!p) return null
  const name = lang === 'zh' ? p.name.zh : p.name.en
  const brand = lang === 'zh' ? p.brand.zh : p.brand.en
  const inCart = cart.find((ci) => ci.key === msg.key)
  const qty = inCart?.qty ?? 1
  const swapped = msg.swapped ?? false

  const adjQty = (d: number) => {
    if (swapped) return
    setCart((c) => {
      const ex = c.find((ci) => ci.key === msg.key)
      if (!ex) {
        if (d > 0) return [...c, { key: msg.key, qty: 1 }]
        return c
      }
      const nextQty = ex.qty + d
      if (nextQty < 1) return c.filter((ci) => ci.key !== msg.key)
      return c.map((ci) => (ci.key === msg.key ? { ...ci, qty: nextQty } : ci))
    })
  }

  return (
    <div className={`mb-2 animate-fade-up ${AGENT_COL_CLASS}`}>
      <div className="bg-[#F0FBF4] border-[1.5px] border-brand-grn rounded-[10px] overflow-hidden">
        <div className="flex items-stretch gap-2 px-2.5 py-2">
          {/* Thumbnail */}
          <div className="w-11 h-11 rounded-md bg-brand-cream border border-brand-brd flex items-center justify-center text-2xl shrink-0 overflow-hidden">
            {p.image
              ? <img src={p.image} alt="" loading="lazy" className="w-full h-full object-contain" />
              : p.emoji}
          </div>

          {/* Product info */}
          <div className="flex-1 min-w-0">
            <div className="text-[11.5px] font-semibold text-brand-char leading-tight">{name}</div>
            <div className="text-[8.5px] text-brand-mu font-mono mt-px">{brand} · {p.size}</div>
            <div className="flex items-center gap-px mt-0.5">
              <Stars rating={p.rating} />
              <span className="text-[8px] text-brand-mu font-mono ml-1">{p.rating}</span>
            </div>
            {/* Rationale (optional) */}
            {msg.rationale && (
              <div className="text-[9px] text-brand-grn mt-1 leading-snug bg-[#F0FBF4] border border-[#B7E5CA] rounded px-1.5 py-0.5">
                {resolveBi(msg.rationale, lang)}
              </div>
            )}
          </div>

          {/* Right col: price + qty stepper */}
          <div className="flex flex-col items-end justify-center shrink-0 gap-1.5 w-[72px]">
            <div className="text-[13px] font-bold leading-none tabular-nums text-brand-char">
              ${p.price}
            </div>
            {/* Qty stepper */}
            <div className="flex items-center rounded overflow-hidden border bg-brand-cbg border-brand-brd">
              <button
                onClick={() => adjQty(-1)}
                className="w-5 h-5 text-[13px] font-bold leading-none text-brand-red cursor-pointer hover:bg-[#FEF0F3]"
                aria-label="decrease"
              >−</button>
              <div className="w-5 text-center text-[10px] font-semibold tabular-nums">
                {qty}
              </div>
              <button
                onClick={() => adjQty(1)}
                className="w-5 h-5 text-[13px] font-bold leading-none text-brand-red cursor-pointer hover:bg-[#FEF0F3]"
                aria-label="increase"
              >+</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SummaryCard({
  rows,
  total,
}: {
  rows: [string | BiLang, string | BiLang, string?][]
  total: string | BiLang
}) {
  const { lang } = useApp()
  const zh = lang === 'zh'
  return (
    <div className="bg-white border-[1.5px] border-brand-brd rounded-[9px] px-3 py-2 mb-2 animate-fade-up">
      <div className="text-[8px] text-brand-mu tracking-wider mb-1.5 font-mono uppercase">
        {zh ? '訂單摘要' : 'Summary'}
      </div>
      {rows.map(([label, val, color], i) => (
        <div
          key={i}
          className="flex justify-between py-1 border-b border-brand-brd text-[9.5px] last:border-b-0"
        >
          <span>{resolveBi(label, lang)}</span>
          <span
            className="font-semibold"
            style={{ color: color === 'green' ? 'var(--color-brand-grn)' : undefined }}
          >
            {resolveBi(val, lang)}
          </span>
        </div>
      ))}
      <div className="flex justify-between mt-1.5 pt-1.5 border-t-[1.5px] border-brand-char text-[11.5px] font-bold">
        <span>{zh ? '合計' : 'Total'}</span>
        <span>{resolveBi(total, lang)}</span>
      </div>
    </div>
  )
}
