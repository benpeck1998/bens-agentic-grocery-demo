import { useState, useEffect } from 'react'
import { ALL_PRODUCTS as PRODUCTS } from '../data/all-products'
import { tr } from '../data/i18n'
import { useApp } from '../state/AppState'
import { Stars } from './Stars'

type Props = {
  productKey: string
  onClose: () => void
  onAdd: (qty: number) => void
  manning?: boolean
}

export function ProductDrawer({ productKey, onClose, onAdd, manning = false }: Props) {
  const { lang } = useApp()
  const v = tr(lang)
  const p = PRODUCTS[productKey]
  const [qty, setQty] = useState(1)
  const [open, setOpen] = useState(false)
  const [photoIdx, setPhotoIdx] = useState(0)
  const [touchStart, setTouchStart] = useState<number | null>(null)

  useEffect(() => {
    setOpen(true)
    setQty(1)
    setPhotoIdx(0)
  }, [productKey])

  if (!p) return null
  const brand = lang === 'zh' ? p.brand.zh : p.brand.en
  const name = lang === 'zh' ? p.name.zh : p.name.en
  const desc = lang === 'zh' ? p.desc.zh : p.desc.en

  const close = () => {
    setOpen(false)
    setTimeout(onClose, 280)
  }

  return (
    <>
      <div
        className={`absolute inset-0 bg-black/30 z-[99] rounded-[34px] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={close}
      />
      <div
        className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl z-[100] max-h-[88%] flex flex-col transition-transform duration-300 ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{ boxShadow: '0 -6px 32px rgba(0,0,0,.16)' }}
      >
        <div className="w-9 h-1 bg-brand-brd rounded-full mx-auto mt-2" />
        <div className="overflow-y-auto flex-1">
          {/* Photo carousel */}
          <div
            className="relative w-full aspect-square bg-brand-cream overflow-hidden"
            onTouchStart={(e) => setTouchStart(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStart === null) return
              const dx = e.changedTouches[0].clientX - touchStart
              if (Math.abs(dx) > 30) {
                if (dx < 0) setPhotoIdx((i) => Math.min(i + 1, p.photos.length - 1))
                else setPhotoIdx((i) => Math.max(i - 1, 0))
              }
              setTouchStart(null)
            }}
          >
            <div
              className="flex h-full transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${photoIdx * 100}%)` }}
            >
              {p.photos.map((ph, i) => (
                <div
                  key={i}
                  className="w-full h-full flex-shrink-0 flex items-center justify-center bg-brand-cream"
                >
                  {ph.startsWith('http') ? (
                    <img src={ph} alt="" loading="lazy" className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-7xl">{ph}</span>
                  )}
                </div>
              ))}
            </div>

            {/* Click zones: left half = prev, right half = next */}
            {p.photos.length > 1 && (
              <>
                <button
                  onClick={() => setPhotoIdx((i) => Math.max(i - 1, 0))}
                  className="absolute left-0 top-0 w-1/2 h-full cursor-pointer"
                  aria-label="previous photo"
                />
                <button
                  onClick={() => setPhotoIdx((i) => Math.min(i + 1, p.photos.length - 1))}
                  className="absolute right-0 top-0 w-1/2 h-full cursor-pointer"
                  aria-label="next photo"
                />
              </>
            )}

            {p.photos.length > 1 && (
              <div className="absolute bottom-2.5 left-0 right-0 flex items-center justify-center gap-1.5 pointer-events-none">
                {p.photos.map((_, i) => (
                  <div
                    key={i}
                    className={`rounded-full transition-all duration-200 ${
                      i === photoIdx ? 'w-2 h-2 bg-brand-red' : 'w-1.5 h-1.5 bg-black/25'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="p-3">
            <div className="text-[8.5px] text-brand-mu tracking-wider uppercase font-mono mb-0.5">
              {brand}
            </div>
            <div className="text-[15px] font-bold text-brand-char leading-tight mb-1">{name}</div>
            <div className="flex items-center gap-px mb-1.5">
              <Stars rating={p.rating} big />
              <span className="text-xs text-brand-mid font-mono ml-1"> {p.rating}</span>
            </div>
            <div className="text-[10.5px] text-brand-mid leading-relaxed mb-2.5">{desc}</div>
            {p.allergens.length > 0 ? (
              <div className="text-[9px] text-brand-amb mb-1.5">
                ⚠️ {v.contains}: {p.allergens.join(', ')}
              </div>
            ) : (
              <div className="text-[9px] text-brand-grn mb-1.5">✓ {v.peanutFree}</div>
            )}
            <div className="flex items-center justify-between mb-3">
              <div>
                {p.origPrice ? (
                  <div className="flex items-baseline gap-1.5">
                    <div className="text-lg font-bold text-brand-grn">${p.price}</div>
                    <div className="text-[13px] line-through text-brand-mu">${p.origPrice}</div>
                  </div>
                ) : (
                  <div className={`text-lg font-bold ${p.priceUp ? 'text-brand-red' : 'text-brand-char'}`}>
                    ${p.price}
                  </div>
                )}
                <div className="text-[9px] text-brand-mu mt-0.5">{p.size}</div>
              </div>
              {!manning && (
                <div className="flex items-center bg-brand-cbg rounded-md overflow-hidden border-[1.5px] border-brand-brd">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 flex items-center justify-center text-base text-brand-red font-bold cursor-pointer hover:bg-[#FEF0F3]"
                  >
                    −
                  </button>
                  <div className="w-7 text-center text-xs font-semibold">{qty}</div>
                  <button
                    onClick={() => setQty((q) => q + 1)}
                    className="w-7 h-7 flex items-center justify-center text-base text-brand-red font-bold cursor-pointer hover:bg-[#FEF0F3]"
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="px-3 pb-3.5 flex flex-col gap-1.5">
          {manning ? (
            <>
              <button
                onClick={close}
                className="border-none rounded-[9px] py-2.5 text-[11.5px] font-bold cursor-pointer transition-colors text-white bg-neutral-600 hover:bg-neutral-700"
              >
                {lang === 'zh' ? '查看詳情' : 'View details'}
              </button>
              <button
                onClick={close}
                className="bg-white border-[1.5px] border-brand-brd rounded-[9px] py-2 text-[11px] cursor-pointer transition-colors text-brand-mid hover:border-neutral-400"
              >
                {lang === 'zh' ? '關閉' : 'Close'}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onAdd(qty)}
                className="bg-brand-red text-white border-none rounded-[9px] py-2.5 text-[11.5px] font-bold cursor-pointer hover:bg-brand-red-dark transition-colors animate-demo-glow"
              >
                {v.addCart} · ${p.price}
              </button>
              <button
                onClick={close}
                className="bg-white text-brand-mid border-[1.5px] border-brand-brd rounded-[9px] py-2 text-[11px] cursor-pointer hover:border-brand-red hover:text-brand-red transition-colors"
              >
                {v.simItems}
              </button>
            </>
          )}
        </div>
      </div>
    </>
  )
}
