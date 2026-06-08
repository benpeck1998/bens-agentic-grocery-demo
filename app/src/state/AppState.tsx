import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { CartItem, Lang, Screen } from '../types'
import { INITIAL_CART } from '../data/products'

export type DemoFlow = 'weekly' | 'dinner'
export type Fulfilment = 'home' | 'pickup'
export type PickupStore = {
  id: string
  name: string
  nameEn: string
  region: string
  district: string
  address: string
  hours: string
}

type Ctx = {
  screen: Screen
  setScreen: (s: Screen) => void
  lang: Lang
  setLang: (l: Lang) => void
  toggleLang: () => void
  cart: CartItem[]
  setCart: (next: CartItem[] | ((prev: CartItem[]) => CartItem[])) => void
  selectedPayment: number
  setSelectedPayment: (i: number) => void
  selectedDelivery: 'next' | 'express'
  setSelectedDelivery: (d: 'next' | 'express') => void
  fulfilment: Fulfilment
  setFulfilment: (f: Fulfilment) => void
  pickupStore: PickupStore | null
  setPickupStore: (s: PickupStore | null) => void
  hasOrdered: boolean
  /** Increment to force ChatScreen to fully remount and restart the story. */
  chatKey: number
  resetChat: () => void
  /** Active demo scenario. */
  flow: DemoFlow
  /** Cold-start a scenario: resets cart, hasOrdered, and remounts ChatScreen. */
  resetScenario: (flow: DemoFlow) => void
  /** loyalty voucher applied flag — shared by the chat basket and cart screen so
   *  the displayed total stays consistent across both views. Defaults to OFF
   *  so the checkout page shows the genuine final price. */
  loyaltyApplied: boolean
  setLoyaltyApplied: (b: boolean) => void
  /** Day offset (0=today, 1=tomorrow, 2=day after) chosen for home delivery. */
  deliveryDateOffset: 0 | 1 | 2
  setDeliveryDateOffset: (n: 0 | 1 | 2) => void
  /** Time window picked for home delivery. */
  deliveryTimeSlot: 'morning' | 'afternoon'
  setDeliveryTimeSlot: (s: 'morning' | 'afternoon') => void
  /** Open-state for the shared delivery date+time-slot dialog — any view can
   *  open it (chat basket card, cart screen, etc.) and the dialog itself
   *  closes it. */
  deliveryDialogOpen: boolean
  setDeliveryDialogOpen: (b: boolean) => void
  /** Stream of "agent thinking" bubbles shown in the side panel — reasoning,
   *  tool calls, memory references. Populated by agent steps. */
  agentThoughts: AgentThought[]
  pushAgentThought: (t: Omit<AgentThought, 'id'>) => void
  clearAgentThoughts: () => void
  /** Whether the side panel showing agent thoughts is visible. */
  agentPanelOpen: boolean
  setAgentPanelOpen: (b: boolean) => void
  /** Typing hint shown outside the phone frame during demo input steps. */
  typingHint: string | null
  setTypingHint: (hint: string | null) => void
}

export type AgentThoughtKind = 'reason' | 'tool' | 'memory'
export type AgentThought = {
  id: string
  kind: AgentThoughtKind
  /** Optional short label rendered before the body (e.g. tool name). */
  label?: string
  /** Body text — plain English so demo viewers can follow along. */
  text: string
}

const AppCtx = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [screen, setScreenRaw] = useState<Screen>('lock')
  const [lang, setLang] = useState<Lang>('zh')
  const [cart, setCartRaw] = useState<CartItem[]>(INITIAL_CART)
  const [selectedPayment, setSelectedPayment] = useState(0)
  const [selectedDelivery, setSelectedDelivery] = useState<'next' | 'express'>('next')
  const [fulfilment, setFulfilment] = useState<Fulfilment>('home')
  const [pickupStore, setPickupStore] = useState<PickupStore | null>(null)
  const [hasOrdered, setHasOrdered] = useState(false)
  const [chatKey, setChatKey] = useState(0)
  const [flow, setFlow] = useState<DemoFlow>('weekly')
  const [loyaltyApplied, setLoyaltyApplied] = useState(false)
  // Home-delivery date + time slot. Default = tomorrow, morning window.
  const [deliveryDateOffset, setDeliveryDateOffset] = useState<0 | 1 | 2>(1)
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState<'morning' | 'afternoon'>('morning')
  const [deliveryDialogOpen, setDeliveryDialogOpen] = useState(false)
  const [agentThoughts, setAgentThoughts] = useState<AgentThought[]>([])
  const [agentPanelOpen, setAgentPanelOpen] = useState(false)
  const [typingHint, setTypingHint] = useState<string | null>(null)

  const pushAgentThought = useCallback((t: Omit<AgentThought, 'id'>) => {
    setAgentThoughts((arr) => [...arr, { ...t, id: `t${Date.now()}-${arr.length}` }])
  }, [])
  const clearAgentThoughts = useCallback(() => setAgentThoughts([]), [])
  // Resetting the chat also clears the loyalty voucher — every fresh session starts
  // with the genuine pre-discount total so the user can compare before opting in.
  // Agent thoughts persist intentionally: they begin streaming at the lock-screen
  // step (the proactive nudge), so tapping into the chat should carry that trace
  // forward rather than wiping it. resetScenario handles the full clear.
  const resetChat = useCallback(() => {
    setChatKey((k) => k + 1)
    setLoyaltyApplied(false)
  }, [])

  const resetScenario = useCallback((newFlow: DemoFlow) => {
    setFlow(newFlow)
    setCartRaw(newFlow === 'weekly' ? INITIAL_CART : [])
    setHasOrdered(false)
    setSelectedPayment(0)
    setSelectedDelivery('next')
    // Dinner / quick-collect defaults to Click & Collect at the closest store
    // (Kowloon Bay Laguna, in Kwun Tong — same district as the delivery address).
    // Weekly restock keeps home delivery as default.
    if (newFlow === 'dinner') {
      setFulfilment('pickup')
      setPickupStore({
        id: 'kln-kt-2',
        name: '九龍灣 (麗晶花園)',
        nameEn: 'Kowloon Bay (Laguna City)',
        region: 'Kowloon',
        district: 'Kwun Tong',
        address: '九龍九龍灣麗晶花園21座地下C1號',
        hours: '07:00 - 22:00',
      })
    } else {
      setFulfilment('home')
      setPickupStore(null)
    }
    setLoyaltyApplied(false) // Reset loyalty voucher between scenarios
    setAgentThoughts([])
    setChatKey((k) => k + 1)
    setScreenRaw('lock')
  }, [])

  const setScreen = useCallback((s: Screen) => {
    if (s === 'pay') setHasOrdered(true)
    setScreenRaw(s)
  }, [])

  const toggleLang = useCallback(() => setLang((l) => (l === 'zh' ? 'en' : 'zh')), [])

  const setCart = useCallback(
    (next: CartItem[] | ((prev: CartItem[]) => CartItem[])) => {
      setCartRaw((prev) => (typeof next === 'function' ? next(prev) : next))
    },
    []
  )

  return (
    <AppCtx.Provider
      value={{
        screen,
        setScreen,
        lang,
        setLang,
        toggleLang,
        cart,
        setCart,
        selectedPayment,
        setSelectedPayment,
        selectedDelivery,
        setSelectedDelivery,
        fulfilment,
        setFulfilment,
        pickupStore,
        setPickupStore,
        hasOrdered,
        chatKey,
        resetChat,
        flow,
        resetScenario,
        loyaltyApplied,
        setLoyaltyApplied,
        deliveryDateOffset,
        setDeliveryDateOffset,
        deliveryTimeSlot,
        setDeliveryTimeSlot,
        deliveryDialogOpen,
        setDeliveryDialogOpen,
        agentThoughts,
        pushAgentThought,
        clearAgentThoughts,
        agentPanelOpen,
        setAgentPanelOpen,
        typingHint,
        setTypingHint,
      }}
    >
      {children}
    </AppCtx.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppCtx)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
