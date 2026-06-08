import { useMemo, useState } from 'react'
import { useApp, type PickupStore } from '../state/AppState'
import { getDemoNow } from '../utils/demoTime'
import {
  STORES,
  REGIONS,
  REGION_LABELS,
  DISTRICT_LABELS,
  PROXIMITY_DISTANCE_MAP,
  type ProximityMode,
  getMissingItemsAtStore,
  isItemMissingAtStore,
} from '../data/stores'
import { Clock, Search } from './Icon'
import { pickupReadySlot } from '../utils/pickupSlot'
import { ALL_PRODUCTS as PRODUCTS } from '../data/all-products'

/** Stable proximity rank: district distance from the chosen anchor, with array
 *  index as a tie-breaker so order is stable within a district. */
function proximityScore(s: PickupStore, indexFallback: number, mode: ProximityMode): number {
  const map = PROXIMITY_DISTANCE_MAP[mode]
  const km = map[s.district] ?? 99
  return km * 1000 + indexFallback
}

const MODE_OPTIONS: { mode: ProximityMode; emoji: string; zh: string; en: string }[] = [
  { mode: 'home', emoji: '🏠', zh: '住所', en: 'Home' },
  { mode: 'work', emoji: '🏢', zh: '公司', en: 'Work' },
  { mode: 'current', emoji: '📍', zh: '當前位置', en: 'Current' },
]

type Props = {
  open: boolean
  onClose: () => void
  onSelect: (store: PickupStore) => void
}

export function StorePicker({ open, onClose, onSelect }: Props) {
  const { lang, pickupStore, flow, cart, setCart } = useApp()
  const demoNow = getDemoNow(flow)
  const zh = lang === 'zh'

  // Active cart keys (ignore qty=0 placeholders — they aren't being ordered).
  const cartKeys = cart.filter((ci) => ci.qty > 0).map((ci) => ci.key)

  // When the user taps a store that's missing items, hold it here and pop a
  // confirmation dialog instead of selecting it immediately.
  const [pendingStore, setPendingStore] = useState<PickupStore | null>(null)
  const pendingMissing = pendingStore
    ? getMissingItemsAtStore(pendingStore.id, cartKeys)
    : []

  const handleSelect = (s: PickupStore) => {
    const missing = getMissingItemsAtStore(s.id, cartKeys)
    if (missing.length > 0) {
      setPendingStore(s)
      return
    }
    onSelect(s)
  }

  /** Pick the first `similar` item that's in stock at the chosen store. */
  const findSubstituteAt = (storeId: string, key: string): string | null => {
    const p = PRODUCTS[key]
    if (!p?.similar) return null
    for (const cand of p.similar) {
      if (!PRODUCTS[cand]) continue
      if (cand === key) continue
      if (cart.some((ci) => ci.key === cand && ci.qty > 0)) continue
      if (!isItemMissingAtStore(storeId, cand)) return cand
    }
    return null
  }

  const handleFindSubstitutes = () => {
    if (!pendingStore) return
    const store = pendingStore
    setCart((c) => {
      let next = [...c]
      for (const missingKey of pendingMissing) {
        const sub = findSubstituteAt(store.id, missingKey)
        const idx = next.findIndex((ci) => ci.key === missingKey)
        if (idx < 0) continue
        if (sub) {
          // Replace missing item with the substitute, preserving qty.
          const qty = next[idx].qty
          next = next.filter((ci) => ci.key !== missingKey)
          const existing = next.findIndex((ci) => ci.key === sub)
          if (existing >= 0) {
            next = next.map((ci, i) => (i === existing ? { ...ci, qty: ci.qty + qty } : ci))
          } else {
            next = [...next, { key: sub, qty }]
          }
        } else {
          // No substitute available — drop the line so the user isn't promised
          // an item the store can't provide.
          next = next.filter((ci) => ci.key !== missingKey)
        }
      }
      return next
    })
    setPendingStore(null)
    onSelect(store)
  }

  const handleProceedWithoutItems = () => {
    if (!pendingStore) return
    const store = pendingStore
    setCart((c) => c.filter((ci) => !pendingMissing.includes(ci.key)))
    setPendingStore(null)
    onSelect(store)
  }

  // Default to "all" filters so the user sees the full proximity ranking
  // immediately on open — otherwise the picker would pre-filter to the current
  // pickup store's district and there'd be nothing to rerank.
  const [region, setRegion] = useState<string | 'all'>('all')
  const [district, setDistrict] = useState<string | 'all'>('all')
  const [query, setQuery] = useState('')
  const [proximityMode, setProximityMode] = useState<ProximityMode>('home')

  // Reset region/district filters whenever the proximity anchor changes,
  // so the full reranked list shows up regardless of any earlier filter.
  const changeProximityMode = (m: ProximityMode) => {
    setProximityMode(m)
    setRegion('all')
    setDistrict('all')
  }

  const districts = useMemo(() => {
    const list = STORES
      .filter((s) => region === 'all' || s.region === region)
      .map((s) => s.district)
    return Array.from(new Set(list))
  }, [region])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return STORES.filter(
      (s) =>
        (region === 'all' || s.region === region) &&
        (district === 'all' || s.district === district) &&
        (q === '' ||
          s.name.toLowerCase().includes(q) ||
          s.nameEn.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.region.toLowerCase().includes(q) ||
          s.district.toLowerCase().includes(q))
    ).sort((a, b) => {
      const ia = STORES.indexOf(a)
      const ib = STORES.indexOf(b)
      return proximityScore(a, ia, proximityMode) - proximityScore(b, ib, proximityMode)
    })
  }, [region, district, query, proximityMode])

  // The closest store among the currently filtered list — highlighted with a "Closest" badge.
  const closestId = filtered[0]?.id

  if (!open) return null

  const localizeRegion = (r: string) => REGION_LABELS[r]?.[lang] ?? r
  const localizeDistrict = (d: string) => DISTRICT_LABELS[d]?.[lang] ?? d

  return (
    <>
      <div
        className="absolute inset-0 bg-black/40 z-[110] rounded-[34px] animate-fade-up"
        onClick={onClose}
      />
      <div
        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl z-[120] max-h-[88%] flex flex-col animate-fade-up"
        style={{ boxShadow: '0 -6px 32px rgba(0,0,0,.16)' }}
      >
        <div className="flex items-center justify-between px-3 pt-3 pb-2 border-b border-brand-brd flex-shrink-0">
          <div>
            <div className="text-[8.5px] text-brand-mu tracking-wider uppercase font-mono">
              {zh ? '選擇取貨門市' : 'Choose pickup store'}
            </div>
            <div className="text-[13px] font-bold text-brand-char leading-tight">
              {filtered.length} {zh ? '間門市' : `store${filtered.length === 1 ? '' : 's'}`}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-brand-mu text-base px-2 py-1 cursor-pointer hover:text-brand-char rounded-full animate-demo-glow"
            aria-label="close"
          >
            ✕
          </button>
        </div>

        {/* Search */}
        <div className="px-3 py-2 border-b border-brand-brd flex-shrink-0">
          <div className="flex items-center gap-1.5 bg-brand-cbg border border-brand-brd rounded-lg px-2 py-1.5 focus-within:border-brand-red transition-colors">
            <Search size={12} className="text-brand-mu shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={zh ? '搜尋門市名稱或地址…' : 'Search by name or address…'}
              className="flex-1 bg-transparent outline-none text-[11px] text-brand-char placeholder:text-brand-mu"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-brand-mu text-[10px] cursor-pointer hover:text-brand-char leading-none"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="px-3 py-2 flex flex-col gap-2 border-b border-brand-brd flex-shrink-0">
          {/* Proximity anchor — Home / Work / Current */}
          <div>
            <div className="text-[8px] text-brand-mu uppercase tracking-wider font-mono mb-1">
              {zh ? '排序依據' : 'Rank by nearest to'}
            </div>
            <div className="flex gap-1 flex-wrap">
              {MODE_OPTIONS.map((opt) => (
                <FilterChip
                  key={opt.mode}
                  label={`${opt.emoji} ${zh ? opt.zh : opt.en}`}
                  active={proximityMode === opt.mode}
                  onClick={() => changeProximityMode(opt.mode)}
                  extraClassName={opt.mode === 'current' ? 'animate-demo-glow' : ''}
                />
              ))}
            </div>
          </div>
          <div>
            <div className="text-[8px] text-brand-mu uppercase tracking-wider font-mono mb-1">
              {zh ? '地區' : 'Region'}
            </div>
            <div className="flex gap-1 flex-wrap">
              <FilterChip
                label={zh ? '全部' : 'All'}
                active={region === 'all'}
                onClick={() => {
                  setRegion('all')
                  setDistrict('all')
                }}
              />
              {REGIONS.map((r) => (
                <FilterChip
                  key={r}
                  label={localizeRegion(r)}
                  active={region === r}
                  onClick={() => {
                    setRegion(r)
                    setDistrict('all')
                  }}
                />
              ))}
            </div>
          </div>
          <div>
            <div className="text-[8px] text-brand-mu uppercase tracking-wider font-mono mb-1">
              {zh ? '分區' : 'District'}
            </div>
            <div className="flex gap-1 flex-wrap">
              <FilterChip
                label={zh ? '全部' : 'All'}
                active={district === 'all'}
                onClick={() => setDistrict('all')}
              />
              {districts.map((d) => (
                <FilterChip
                  key={d}
                  label={localizeDistrict(d)}
                  active={district === d}
                  onClick={() => setDistrict(d)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Store list */}
        <div className="overflow-y-auto flex-1 px-3 py-2">
          {filtered.length === 0 && (
            <div className="text-center text-[10px] text-brand-mu py-6">
              {zh ? '此分區暫無門市' : 'No stores in this district'}
            </div>
          )}
          {filtered.map((s) => {
            const sel = pickupStore?.id === s.id
            const isClosest = s.id === closestId
            const km = PROXIMITY_DISTANCE_MAP[proximityMode][s.district]
            const distanceLabel =
              km != null
                ? zh
                  ? `約 ${km}公里`
                  : `~${km} km`
                : null
            const missingHere = getMissingItemsAtStore(s.id, cartKeys)
            const hasMissing = missingHere.length > 0
            return (
              <button
                key={s.id}
                onClick={() => handleSelect(s)}
                className={`w-full text-left flex items-start gap-2.5 px-2.5 py-2 mb-1.5 rounded-[10px] border-[1.5px] transition-colors cursor-pointer ${
                  sel
                    ? 'border-brand-red bg-[#FEF6F8]'
                    : hasMissing
                      ? 'border-brand-amb bg-[#FFF8EB] hover:border-brand-red'
                      : isClosest
                        ? 'border-brand-grn bg-[#F0FBF4] hover:border-brand-red'
                        : 'border-brand-brd bg-white hover:border-brand-red'
                }`}
              >
                <div className="text-lg shrink-0 mt-px">🏬</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-semibold text-brand-char leading-tight">
                      {s.name}
                    </span>
                    {isClosest && !hasMissing && (
                      <span className="text-[7.5px] font-bold font-mono bg-brand-grn text-white rounded px-1.5 py-px tracking-wide whitespace-nowrap">
                        {zh ? '✨ 最近你' : '✨ Closest'}
                      </span>
                    )}
                    {hasMissing && (
                      <span className="text-[7.5px] font-bold font-mono bg-brand-amb text-white rounded px-1.5 py-px tracking-wide whitespace-nowrap">
                        {zh
                          ? `⚠️ 缺 ${missingHere.length} 件`
                          : `⚠️ ${missingHere.length} item${missingHere.length > 1 ? 's' : ''} unavailable`}
                      </span>
                    )}
                  </div>
                  <div className="text-[8.5px] text-brand-mu font-mono mt-0.5">
                    {localizeRegion(s.region)} · {localizeDistrict(s.district)}
                  </div>
                  <div className="text-[9.5px] text-brand-mid leading-snug mt-0.5">
                    {s.address}
                  </div>
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-0.5 font-mono">
                    <div className="flex items-center gap-1 text-[9px] text-brand-grn">
                      <Clock size={10} className="shrink-0" />
                      <span>{pickupReadySlot(s.hours, lang, demoNow)}</span>
                    </div>
                    {distanceLabel && (
                      <span className={`text-[9px] ${isClosest ? 'text-brand-grn font-semibold' : 'text-brand-mu'}`}>
                        📍 {distanceLabel}
                      </span>
                    )}
                  </div>
                </div>
                {sel && (
                  <div className="w-[18px] h-[18px] rounded-full bg-brand-red flex items-center justify-center shrink-0 mt-px">
                    <span className="text-[10px] text-white font-bold leading-none">✓</span>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Missing-items confirmation dialog */}
      {pendingStore && pendingMissing.length > 0 && (
        <>
          <div
            className="absolute inset-0 bg-black/55 z-[130] rounded-[34px] animate-fade-up"
            onClick={() => setPendingStore(null)}
          />
          <div
            className="absolute z-[140] left-3 right-3 top-1/2 -translate-y-1/2 bg-white rounded-2xl p-4 animate-fade-up"
            style={{ boxShadow: '0 12px 40px rgba(0,0,0,.22)' }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-[18px]">⚠️</span>
              <span className="text-[12.5px] font-bold text-brand-char">
                {zh ? '部分商品缺貨' : 'Some items unavailable'}
              </span>
            </div>
            <div className="text-[10px] text-brand-mid mb-2 leading-snug">
              {zh
                ? `「${pendingStore.name}」 暫無下列 ${pendingMissing.length} 件商品：`
                : `${pendingStore.nameEn} doesn't currently stock the following ${pendingMissing.length} item${pendingMissing.length > 1 ? 's' : ''}:`}
            </div>
            <div className="max-h-[150px] overflow-y-auto border border-brand-brd rounded-lg mb-3">
              {pendingMissing.map((k) => {
                const p = PRODUCTS[k]
                if (!p) return null
                const name = zh ? p.name.zh : p.name.en
                return (
                  <div
                    key={k}
                    className="flex items-center gap-2 px-2 py-1.5 border-b border-brand-brd last:border-b-0 text-[10px]"
                  >
                    <span className="text-base shrink-0">{p.emoji}</span>
                    <span className="flex-1 text-brand-char">{name}</span>
                  </div>
                )
              })}
            </div>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={handleFindSubstitutes}
                className="w-full bg-brand-red text-white border-none rounded-lg py-2 text-[11px] font-bold cursor-pointer hover:bg-brand-red-dark transition-colors"
              >
                🔄{' '}
                {zh ? '搵店內有貨嘅替代品' : 'Find substitutes available in store'}
              </button>
              <button
                onClick={handleProceedWithoutItems}
                className="w-full bg-white text-brand-mid border-[1.5px] border-brand-brd rounded-lg py-2 text-[11px] font-semibold cursor-pointer hover:border-brand-red hover:text-brand-red transition-colors"
              >
                →{' '}
                {zh
                  ? '不要呢啲商品，繼續落單'
                  : 'Proceed without these items'}
              </button>
              <button
                onClick={() => setPendingStore(null)}
                className="w-full text-brand-mu text-[10px] cursor-pointer hover:text-brand-char py-1"
              >
                {zh ? '取消，揀第二間門市' : 'Cancel — pick a different store'}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

function FilterChip({
  label,
  active,
  onClick,
  extraClassName = '',
}: {
  label: string
  active: boolean
  onClick: () => void
  extraClassName?: string
}) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded-full border text-[10px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
        active
          ? 'bg-brand-red border-brand-red text-white'
          : 'bg-white border-brand-brd text-brand-mid hover:border-brand-red hover:text-brand-red'
      } ${extraClassName}`}
    >
      {label}
    </button>
  )
}
