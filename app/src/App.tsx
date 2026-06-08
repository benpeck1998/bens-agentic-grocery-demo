import { AppProvider, useApp, type DemoFlow } from './state/AppState'
import { PhoneFrame } from './components/PhoneFrame'
import { LockScreen } from './screens/LockScreen'
import { HomeScreen } from './screens/HomeScreen'
import { ChatScreen } from './screens/ChatScreen'
import { CartScreen } from './screens/CartScreen'
import { PaymentScreen } from './screens/PaymentScreen'
import { ToastScreen } from './screens/ToastScreen'
import { DeliverySlotDialog } from './components/DeliverySlotDialog'
import { AgentThoughtsPanel, AgentThoughtsToggle } from './components/AgentThoughtsPanel'

function ScreenRouter() {
  const { screen, chatKey, deliveryDialogOpen, setDeliveryDialogOpen } = useApp()
  const currentScreen = (() => {
    switch (screen) {
      case 'lock': return <LockScreen />
      case 'home': return <HomeScreen />
      case 'chat': return <ChatScreen key={chatKey} />
      case 'cart': return <CartScreen />
      case 'pay': return <PaymentScreen />
      case 'toast': return <ToastScreen />
    }
  })()
  return (
    <>
      {currentScreen}
      {/* Singleton — any view in the app can open the delivery picker via
          app.setDeliveryDialogOpen(true); rendered at the top so it overlays
          every screen consistently inside the phone frame. */}
      <DeliverySlotDialog open={deliveryDialogOpen} onClose={() => setDeliveryDialogOpen(false)} />
    </>
  )
}

const SCENARIOS: { flow: DemoFlow; emoji: string; label: string }[] = [
  { flow: 'weekly', emoji: '🛒', label: 'Weekly Restock' },
  { flow: 'dinner', emoji: '🍲', label: 'Last-minute Dinner Prep' },
]

function ScenarioButtons() {
  const { flow, resetScenario } = useApp()
  return (
    <div className="flex gap-3 mt-5 w-[393px]">
      {SCENARIOS.map(({ flow: f, emoji, label }) => {
        const active = flow === f
        return (
          <button
            key={f}
            onClick={() => resetScenario(f)}
            className={`flex-1 min-w-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-[12px] font-semibold border-2 transition-all cursor-pointer select-none ${
              active
                ? 'bg-brand-red text-white border-brand-red shadow-lg'
                : 'bg-white/10 text-white/60 border-white/20 hover:bg-white/20 hover:text-white hover:border-white/40'
            }`}
          >
            <span>{emoji}</span>
            <span>{label}</span>
          </button>
        )
      })}
    </div>
  )
}

function PhoneWithToggle() {
  const { flow } = useApp()
  // The thoughts panel + toggle are scoped to the dinner-prep demo only —
  // the weekly-restock flow doesn't emit thoughts and the chip would be noise.
  const showToggle = flow === 'dinner'
  return (
    <div className="relative">
      <PhoneFrame>
        <ScreenRouter />
      </PhoneFrame>
      {showToggle && <AgentThoughtsToggle />}
    </div>
  )
}

function ThoughtsPanelSlot() {
  const { flow } = useApp()
  if (flow !== 'dinner') return null
  return <AgentThoughtsPanel />
}

function TypingHint() {
  const { typingHint } = useApp()
  if (!typingHint) return null
  return (
    <div className="mt-4 animate-fade-up flex justify-center">
      <div className="bg-zinc-900 text-white text-[12px] px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 max-w-[360px]">
        <span className="text-[15px] shrink-0">⌨️</span>
        <span className="leading-snug">{typingHint}</span>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col items-center justify-center p-5">
        <div className="flex items-center gap-5">
          <PhoneWithToggle />
          <ThoughtsPanelSlot />
        </div>
        <TypingHint />
        <ScenarioButtons />
      </div>
    </AppProvider>
  )
}
