import type { ReactNode } from 'react'

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative w-[393px] h-[876px] rounded-[48px] p-3 bg-[#1a1a1a] flex-shrink-0 flex items-center justify-center"
      style={{ boxShadow: '0 50px 120px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.06)' }}
    >
      <div className="absolute top-[11px] left-1/2 -translate-x-1/2 w-[88px] h-6 bg-[#1a1a1a] rounded-b-[14px] z-30" />
      <div className="rounded-[34px] overflow-hidden w-full h-full relative bg-white">
        {children}
      </div>
    </div>
  )
}
