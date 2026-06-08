import { useState } from 'react'
import { useApp } from '../state/AppState'
import { ProductDrawer } from '../components/ProductDrawer'
import {
  Search,
  Maximize,
  Sparkles,
  Truck,
  Store,
  ShoppingCart,
  ChevronRight,
  Home,
  Grid,
  Heart,
  User,
} from '../components/Icon'

const CDN = 'https://img.rtacdn-os.com'
const PRODUCTS = [
  { id: 'p1', productKey: 'home_egg',       name: '首爾農場新鮮雞蛋 10PC',    price: 22, emoji: '🥚', desc: '買3件1新人價',  image: `${CDN}/20230411/ee0c3f06-240b-431f-a035-116ee9152565_480x480H` },
  { id: 'p2', productKey: 'home_shrimp',    name: '阿根廷紅蝦仁 200GM',       price: 40, emoji: '🦐', desc: '買10件1新人價', image: `${CDN}/20251028/643811b8-e06e-3279-8ad0-53ee900055a5_480x480H` },
  { id: 'p3', productKey: 'home_detergent', name: 'Meadows 6合1洗衣珠 55PCS', price: 45, emoji: '🧺', desc: '買3件1新人價',  image: `${CDN}/20260512/2d49bf36-c2c0-36f1-8bd1-5cd952cf1628_480x480H` },
  { id: 'p4', productKey: 'home_milk',      name: '有機牛奶 1L',              price: 32, emoji: '🥛', desc: '新鮮直送',      image: `${CDN}/20250905/aa7156da-8cd0-30af-92e9-861c25fbf498_480x480H` },
  { id: 'p5', productKey: 'home_rice',      name: '日本大米 5KG',             price: 68, emoji: '🍚', desc: '優質日本米',    image: `${CDN}/20260108/ebee723a-4b46-356f-82d9-e535cc245fc4_480x480H` },
  { id: 'p6', productKey: 'home_veg',       name: '新鮮蔬菜組合包',           price: 28, emoji: '🥬', desc: '當日新鮮採摘',  image: `${CDN}/20240916/9d0f2137-1b90-3874-8a37-84542dae51c7_480x480H` },
  { id: 'p7', productKey: 'home_dumpling',  name: '冷凍水餃 500G',            price: 35, emoji: '🥟', desc: '方便快捷',      image: `${CDN}/20260108/8b993c6b-a330-390b-b469-fb95ac11a674_480x480H` },
  { id: 'p8', productKey: 'home_fruit',     name: '新鮮水果禮盒',             price: 88, emoji: '🍎', desc: '送禮首選',      image: `${CDN}/20210226/8d01d4bd-5f39-45cb-b102-512a50bbc0ad_480x480H` },
]

export function HomeScreen() {
  const { setScreen, setCart } = useApp()
  const cartCount = 0
  const [drawerKey, setDrawerKey] = useState<string | null>(null)

  return (
    <div className="absolute inset-0 rounded-[34px] flex flex-col bg-neutral-50 overflow-hidden">
      {drawerKey && (
        <ProductDrawer
          productKey={drawerKey}
          onClose={() => setDrawerKey(null)}
          onAdd={(qty) => {
            setCart((prev) => {
              const idx = prev.findIndex((ci) => ci.key === drawerKey)
              if (idx >= 0) {
                return prev.map((ci, i) => i === idx ? { ...ci, qty: ci.qty + qty } : ci)
              }
              return [...prev, { key: drawerKey!, qty }]
            })
            setDrawerKey(null)
          }}
        />
      )}
      {/* Header */}
      <header className="bg-gradient-to-r from-brand-red to-brand-red-light px-3 pt-9 pb-2 z-20">
        <div className="flex items-center gap-1.5 mb-2">
          <div className="flex-1 flex items-center gap-1.5 bg-white rounded-lg px-2 py-1.5">
            <Search size={14} className="text-neutral-400 shrink-0" />
            <input
              type="text"
              placeholder="美酒開倉價低至4折！"
              className="flex-1 outline-none text-neutral-900 placeholder:text-neutral-500 text-[11px]"
            />
            <Maximize size={14} className="text-neutral-600 shrink-0" />
          </div>
          <button className="px-2 py-1.5 bg-white/20 text-white rounded-lg text-[11px] shrink-0">
            搜尋
          </button>

          {/* AI 購物助手 entrypoint */}
          <div className="relative shrink-0 flex items-center justify-center">
            <button
              onClick={() => setScreen('chat')}
              className="w-9 h-9 bg-gradient-to-br from-indigo-100 to-purple-100 border border-purple-200 rounded-full flex items-center justify-center text-purple-600 shadow-sm relative animate-demo-glow"
              aria-label="AI 購物助手"
            >
              <Sparkles size={16} />
            </button>
            <button
              onClick={() => setScreen('chat')}
              className="absolute top-10 right-0 bg-purple-600 text-white text-[9px] px-1.5 py-0.5 rounded-full whitespace-nowrap shadow-sm cursor-pointer hover:bg-purple-700 transition-colors"
            >
              <span className="absolute -top-1 right-3 w-2 h-2 bg-purple-600 rotate-45" />
              AI 購物助手
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3">
          <button className="flex-1 flex items-center justify-center gap-1.5 bg-pink-100 text-brand-red rounded-full py-2 text-[11px] hover:bg-pink-200 transition-colors">
            <Truck size={14} />
            <span>送货上門</span>
          </button>
          <button className="flex-1 flex items-center justify-center gap-1.5 bg-brand-red-dark text-white rounded-full py-2 text-[11px] hover:opacity-90 transition-opacity">
            <Store size={14} />
            <span>網購店取</span>
          </button>
          <button className="relative bg-white/20 text-white rounded-full p-1.5 hover:bg-white/30 transition-colors">
            <ShoppingCart size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-yellow-400 text-brand-red text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Delivery address */}
      <div className="bg-white px-3 py-1.5 flex items-center justify-between border-b border-neutral-200">
        <div className="flex items-center gap-1.5 text-neutral-700 text-[11px]">
          <span>送到</span>
          <span className="text-brand-red">○</span>
          <span className="text-neutral-500">請提供送貨地址</span>
        </div>
        <ChevronRight size={14} className="text-neutral-400" />
      </div>

      {/* Main scroll */}
      <main className="flex-1 overflow-y-auto pb-20">
        {/* Promo banner */}
        <div className="px-2 pt-2 pb-1.5">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-100 via-red-100 to-red-200 p-3 shadow-md">
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-neutral-800 text-[11px]">首單滿$360</span>
              <span className="text-brand-red bg-white px-1.5 py-0.5 rounded-full text-[9px]">
                兼免運費
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl text-brand-red font-bold">85</span>
              <span className="text-2xl text-brand-red font-semibold">折</span>
            </div>
            <div className="mt-0.5 text-neutral-700 text-[10px]">
              <span className="bg-brand-red text-white px-1.5 py-0.5 rounded text-[9px]">
                新人專享
              </span>
              <span className="ml-1.5">低至半價</span>
            </div>
          </div>
        </div>

        {/* Product grid */}
        <div className="px-2 py-1.5">
          <div className="grid grid-cols-3 gap-1.5">
            {PRODUCTS.map((p) => {
              const orig = Math.floor(p.price * 1.6)
              return (
                <button
                  key={p.id}
                  onClick={() => setDrawerKey(p.productKey)}
                  className="bg-white rounded-lg overflow-hidden shadow-sm flex flex-col text-left cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="aspect-square bg-neutral-100 flex items-center justify-center text-4xl overflow-hidden w-full">
                    {p.image
                      ? <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-contain" />
                      : p.emoji}
                  </div>
                  <div className="p-1.5 flex-1 flex flex-col">
                    <h3 className="text-[10px] text-neutral-900 leading-tight line-clamp-2 min-h-[2.4rem]">
                      {p.name}
                    </h3>
                    <div className="text-[9px] text-neutral-400 line-through mt-0.5">${orig}.00</div>
                    <div className="flex items-center justify-between mt-0.5">
                      <div className="text-brand-red">
                        <span className="text-base font-bold">${p.price}</span>
                        <span className="text-[9px]">.00</span>
                      </div>
                      <div className="bg-brand-red text-white rounded-full w-5 h-5 flex items-center justify-center shrink-0 leading-none text-base">
                        +
                      </div>
                    </div>
                    <div className="text-[9px] text-brand-red mt-0.5">{p.desc}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Secondary banner */}
        <div className="px-2 py-1.5">
          <div className="bg-gradient-to-r from-yellow-400 to-yellow-300 rounded-xl p-2.5 flex items-center justify-between shadow-md">
            <div>
              <div className="text-brand-red text-[11px]">今日</div>
              <div className="text-brand-red text-[10px]">
                <span>網購店取滿</span>
                <span className="text-base mx-1 font-bold">$100</span>
              </div>
            </div>
            <div className="flex items-baseline">
              <span className="text-4xl text-brand-red font-bold">88</span>
              <span className="text-xl text-brand-red font-semibold">折</span>
            </div>
            <button className="bg-brand-red text-white px-3 py-1.5 rounded-lg text-[11px] hover:opacity-90">
              立即領券 ▸
            </button>
          </div>
        </div>
      </main>

      {/* Bottom nav */}
      <nav className="absolute bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-3 py-1.5 z-30">
        <div className="flex items-center justify-around">
          <button className="flex flex-col items-center gap-0.5 text-brand-red">
            <div className="w-9 h-9 rounded-full bg-brand-red flex items-center justify-center">
              <Home size={16} className="text-white" />
            </div>
            <span className="text-[10px]">首頁</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 text-neutral-500">
            <Grid size={18} />
            <span className="text-[10px]">分類</span>
          </button>
          <button className="flex flex-col items-center gap-0.5">
            <div className="w-11 h-11 rounded-full bg-blue-600 flex items-center justify-center -mt-4 border-4 border-white shadow-lg">
              <span className="text-white text-[9px] font-bold leading-none">積分</span>
            </div>
          </button>
          <button className="flex flex-col items-center gap-0.5 text-neutral-500">
            <Heart size={18} />
            <span className="text-[10px]">喜愛清單</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 text-neutral-500">
            <User size={18} />
            <span className="text-[10px]">我的帳號</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
