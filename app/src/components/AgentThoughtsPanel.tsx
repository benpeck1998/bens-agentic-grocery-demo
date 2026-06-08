import { useEffect, useRef } from 'react'
import { useApp, type AgentThought, type AgentThoughtKind } from '../state/AppState'

const KIND_STYLES: Record<AgentThoughtKind, { emoji: string; ring: string; bg: string; label: string; labelColor: string }> = {
  reason: {
    emoji: '💭',
    ring: 'ring-zinc-700/50',
    bg: 'bg-zinc-800/70',
    label: 'reasoning',
    labelColor: 'text-zinc-300',
  },
  tool: {
    emoji: '🔧',
    ring: 'ring-cyan-500/40',
    bg: 'bg-cyan-950/60',
    label: 'tool',
    labelColor: 'text-cyan-300',
  },
  memory: {
    emoji: '📚',
    ring: 'ring-amber-500/40',
    bg: 'bg-amber-950/50',
    label: 'memory',
    labelColor: 'text-amber-300',
  },
}

function ThoughtBubble({ thought }: { thought: AgentThought }) {
  const style = KIND_STYLES[thought.kind]
  return (
    <div
      className={`relative rounded-2xl px-3 py-2.5 ring-1 ${style.ring} ${style.bg} animate-fade-up`}
      style={{ animationDuration: '320ms' }}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-[12px] leading-none">{style.emoji}</span>
        <span className={`text-[8.5px] uppercase tracking-[.14em] font-mono font-bold ${style.labelColor}`}>
          {style.label}
        </span>
        {thought.label && (
          <span className="text-[9.5px] font-mono text-white/40 truncate">
            · {thought.label}
          </span>
        )}
      </div>
      <div className="text-[11.5px] leading-[1.5] text-white/85">
        {thought.text}
      </div>
    </div>
  )
}

export function AgentThoughtsPanel() {
  const { agentPanelOpen, agentThoughts, flow } = useApp()
  const scrollRef = useRef<HTMLDivElement | null>(null)

  // Auto-scroll to the bottom whenever a new thought arrives.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [agentThoughts.length])

  if (!agentPanelOpen) return null

  return (
    <div
      className="w-[300px] h-[876px] flex flex-col bg-[#0d0d12] rounded-[28px] border border-white/10 overflow-hidden flex-shrink-0 animate-fade-up"
      style={{ boxShadow: '0 30px 80px rgba(0,0,0,.45)' }}
    >
      <div className="px-4 pt-4 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] uppercase tracking-[.18em] font-mono text-white/50">
            Agent thinking
          </span>
        </div>
        <div className="text-[13px] font-semibold text-white">
          {flow === 'dinner' ? 'Dinner-prep reasoning trace' : 'Reasoning trace'}
        </div>
        <div className="text-[10.5px] text-white/40 mt-0.5">
          {agentThoughts.length} {agentThoughts.length === 1 ? 'thought' : 'thoughts'} · live
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-3 py-3 space-y-2 scrollbar-thin"
        style={{ scrollbarWidth: 'thin' }}
      >
        {agentThoughts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="text-[28px] mb-2 opacity-40">🧠</div>
            <div className="text-[11px] text-white/40 leading-snug">
              No thoughts yet. As the agent reasons, calls tools, or references memory, you'll see live bubbles here.
            </div>
          </div>
        ) : (
          agentThoughts.map((t) => <ThoughtBubble key={t.id} thought={t} />)
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-white/10 flex items-center gap-3 text-[9px] font-mono text-white/40 uppercase tracking-wider">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
          reason
        </span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          tool
        </span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          memory
        </span>
      </div>
    </div>
  )
}

export function AgentThoughtsToggle() {
  const { agentPanelOpen, setAgentPanelOpen, agentThoughts } = useApp()
  return (
    <button
      onClick={() => setAgentPanelOpen(!agentPanelOpen)}
      className={`fixed z-[200] bottom-5 right-5 w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
        agentPanelOpen
          ? 'bg-emerald-500/90 text-white shadow-lg shadow-emerald-500/30'
          : 'bg-white/85 text-zinc-700 hover:bg-white backdrop-blur animate-demo-glow'
      }`}
      style={{ boxShadow: agentPanelOpen ? undefined : '0 4px 12px rgba(0,0,0,.18)' }}
      title={agentPanelOpen ? 'Hide agent thoughts' : 'Show agent thoughts'}
      aria-label="Toggle agent thoughts panel"
    >
      <span className="text-[16px] leading-none">🧠</span>
      {!agentPanelOpen && agentThoughts.length > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-brand-red text-white text-[9px] font-bold font-mono flex items-center justify-center">
          {agentThoughts.length}
        </span>
      )}
    </button>
  )
}
