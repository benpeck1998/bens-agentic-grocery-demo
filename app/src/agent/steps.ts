import type { AgentEnv } from './engine'
import { z, bi } from './engine'
import { PRODUCTS } from '../data/products'

type Step = (env: AgentEnv) => Promise<void>

/** Registry of all named agent steps. The string key is what option `action`s reference. */
export const STEPS: Record<string, Step> = {
  postOrder: async (env) => {
    await env.wait(350)
    env.push({
      kind: 'sep',
      text: bi('今日 · 5月18日（日）上午 11:08', 'Today · Sun 18 May, 11:08 AM'),
    })
    await env.typing(900)
    env.push({
      kind: 'agent',
      html: bi(
        'Sandy，你嘅訂單已確認送出 🛍️ 今次想搵咩幫手？',
        "Sandy, your order is confirmed! 🛍️ What can I help you with next?"
      ),
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('🎉 派對食物推薦', '🎉 Recommend party food'), primary: true, action: 'partyFood' },
        { label: bi('🍳 發現新食譜', '🍳 Discover a new recipe'), action: 'claypot' },
      ],
    })
  },

  partyFood: async (env) => {
    const L = env.lang
    env.echo(z(L(), '派對食物推薦 🎉', 'Recommend party food 🎉'))
    await env.typing(1000)
    env.push({
      kind: 'agent',
      html: bi(
        '🎉 以下係幾款適合派對嘅推薦食品，全部無花生成分 ✅ 輕觸任何商品查看詳情：',
        "🎉 Here are some crowd-pleasing party picks — all peanut-free ✅ Tap any item for details:"
      ),
    })
    env.push({
      kind: 'cards',
      keys: ['salmon', 'hokkaido_cake', 'mushroom'],
      label: bi('🎉 派對食品精選（無花生）', '🎉 Party food picks (peanut-free)'),
      layout: 'list',
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('➕ 繼續搵更多', '➕ Find more items'), primary: true, action: 'openInput' },
        { label: bi('🍳 發現新食譜', '🍳 Discover a new recipe'), action: 'claypot' },
      ],
    })
  },

  start: async (env) => {
    await env.wait(350)
    env.push({
      kind: 'sep',
      text: bi('今日 · 5月18日（日）上午 10:22', 'Today · Sun 18 May, 10:22 AM'),
    })
    await env.wait(150)
    await env.typing(950)
    env.push({
      kind: 'agent',
      html: bi(
        'Sandy，早晨 ☀️ 歡迎返嚟！<br><br>記得上次你話想慳時間買家用——我已經幫你備好今週建議清單，<strong>花生成分已過濾</strong>，並因為仔仔鍾意魚優先加咗魚類選擇 🐟',
        "Good morning Sandy ☀️ Welcome back!<br><br>I've prepared your weekly list — <strong>peanut-free</strong>, with fish options prioritised for your son 🐟"
      ),
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('✅ 係，開始吧！', "✅ Yes, let's go!"), primary: true, action: 'confirm' },
        { label: bi('✏️ 調整喜好設定', '✏️ Adjust my preferences'), action: 'showHousehold' },
      ],
    })
  },

  showHousehold: async (env) => {
    const L = env.lang
    env.echo(z(L(), '調整喜好設定 ✏️', 'Adjust my preferences ✏️'))
    await env.typing(900)
    env.push({
      kind: 'agent',
      html: bi(
        '好呀！以下係我目前記住嘅家庭資料：<br><br>Sandy，你係4人家庭，包括丈夫、一個仔同一個女。細女有<strong>花生過敏</strong>，所有含花生成分嘅商品我都會自動過濾。你地通常每週買一次家用，慣常送去<strong>九龍灣興業街8號</strong>，用AlipayHK付款。',
        "Sure! Here's what I currently have on file:<br><br>Sandy, you're a family of 4 — your husband, a son, and a daughter. Your daughter has a <strong>peanut allergy</strong>, so I automatically filter out peanut-containing products. You usually do a weekly grocery run delivered to <strong>8 Hing Yip St, Kowloon Bay</strong>, paid by AlipayHK."
      ),
    })
    await env.typing(600)
    env.push({
      kind: 'agent',
      html: bi(
        '有冇其他需要特別留意嘅細節？定係直接繼續？',
        'Is there anything else I should know, or shall we proceed?'
      ),
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('✅ 直接繼續', '✅ Proceed'), primary: true, action: 'confirm' },
      ],
    })
  },

  addFishPreference: async (env) => {
    const L = env.lang
    env.echo(z(L(), '仔仔鍾意食魚 🐟', 'My son loves fish 🐟'))
    await env.typing(850)
    env.push({
      kind: 'agent',
      html: bi(
        '明白！已更新記錄：<strong>仔仔鍾意魚類</strong> 🐟<br>我會確保食譜建議同每週清單都優先考慮魚類選擇。',
        'Got it! Updated: <strong>son loves fish</strong> 🐟<br>I\'ll make sure recipe suggestions and weekly lists always prioritise fish options for him.'
      ),
    })
    await env.typing(550)
    env.push({
      kind: 'agent',
      html: bi(
        '仲有冇其他需要補充？定係繼續？',
        'Anything else to add, or shall we proceed?'
      ),
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('✅ 繼續', '✅ Proceed'), primary: true, action: 'confirm' },
      ],
    })
  },

  confirm: async (env) => {
    const L = env.lang
    env.echo(z(L(), '係，開始吧！✅', "Yes, let's go! ✅"))
    await env.typing(1050)
    env.push({
      kind: 'agent',
      html: bi(
        '好！以下係你上週嘅購物籃，共14件。<br><br>⚠️ <strong>嘉美走地蛋今日缺貨</strong>，牛腩價格升了 $12，現為 <strong>$68</strong>。<br><br>輕觸任何商品可查看詳情 👇',
        "Here's your basket — 14 items.<br><br>⚠️ <strong>Kaame eggs are out of stock</strong>, beef is up $12 to <strong>$68</strong>.<br><br>Tap any item for details 👇"
      ),
    })
    env.push({
      kind: 'cards',
      source: 'cart',
      label: bi('本週建議訂單（花生成分已過濾）', "This week's order (peanut-free)"),
      layout: 'list',
      checkout: true,
    })
  },

  editSettings: async (env) => {
    const L = env.lang
    env.echo(z(L(), '我想修改設定 ✏️', 'Edit settings ✏️'))
    await env.typing(650)
    env.push({
      kind: 'agent',
      html: bi(
        '明白！（設定修改功能喺正式版本提供 😊）<br>先繼續示範？',
        'Got it! (Settings editing in full version 😊)<br>Continue demo?'
      ),
    })
    env.push({
      kind: 'options',
      options: [{ label: bi('✅ 係，繼續', '✅ Yes, continue'), primary: true, action: 'confirm' }],
    })
  },

  sortIssues: async (env) => {
    await env.typing(950)
    env.push({
      kind: 'agent',
      html: bi(
        '搵到4款相似嘅雞蛋。如果都唔啱，可以喺下面打字話我知你想要嘅特性（例如「日本」、「最便宜」、「有機」）：',
        'Found 4 similar eggs. If none fit, type what you\'re looking for (e.g. "Japan", "cheapest", "organic"):'
      ),
    })
    await env.wait(180)
    env.push({
      kind: 'cards',
      keys: ['egg_freds', 'egg_farmtown', 'egg_momoko', 'egg_meadows'],
      layout: 'grid',
      recommended: {
        egg_freds: bi(
          '特價優惠（原價 $36）· 日本九州放養雞蛋 · 評分最高（4.6★）',
          'On sale (was $36) · Kyushu free-range · Highest rated (4.6★)'
        ),
      },
    })
    env.setMode('egg-search')
    env.setTypingHint?.(env.lang() === 'zh' ? "💬 試試輸入：「我仔仔鍾意食魚」" : "💬 Try typing: 'My son loves fish'")
  },

  // Legacy aliases mapped to new SKUs (kept in case anything still dispatches to them)
  pickEggFarm: (env) => pickEgg(env, 'egg_farmtown'),
  pickEggOrg: (env) => pickEgg(env, 'egg_meadows'),

  eggCustom: async (env) => {
    const L = env.lang
    env.echo(z(L(), '我想要本地雞場嘅蛋 ✏️', 'I want eggs from a local farm ✏️'))
    await env.typing(950)
    env.push({
      kind: 'cards',
      keys: ['egg_farm'],
      label: bi('🥚 本地雞場選擇', '🥚 Local farm option'),
      layout: 'list',
    })
    env.push({
      kind: 'agent',
      html: bi('搵到喇！輕觸查看詳情，或直接確認？', 'Found it! Tap to view or confirm?'),
    })
    env.push({
      kind: 'options',
      options: [
        {
          label: bi('✅ 換這個！', '✅ Switch to this!'),
          primary: true,
          action: 'pickEggFarm',
        },
      ],
    })
  },

  eggSkip: async (env) => {
    const L = env.lang
    env.echo(z(L(), '唔買雞蛋，跳過 ❌', 'Skip eggs ❌'))
    await env.typing(450)
    env.push({
      kind: 'agent',
      html: bi('明白，雞蛋已移除。', 'Got it, eggs removed.'),
    })
    env.setCart((c) =>
      c.filter(
        (ci) =>
          ci.key !== 'egg_bad' &&
          ci.key !== 'egg_freds' &&
          ci.key !== 'egg_farmtown' &&
          ci.key !== 'egg_momoko' &&
          ci.key !== 'egg_meadows'
      )
    )
    await beefStep(env)
  },

  swapBeef: async (env) => {
    const L = env.lang
    env.echo(z(L(), '換！✅', 'Swap! ✅'))
    await env.typing(650)
    env.setCart((c) => {
      // If beef2 was already added via the swap-card stepper, just remove the original beef
      if (c.some((ci) => ci.key === 'beef2')) {
        return c.filter((ci) => ci.key !== 'beef')
      }
      // Otherwise replace beef → beef2 in-place
      return c.map((ci) => (ci.key === 'beef' ? { ...ci, key: 'beef2' } : ci))
    })
    env.push({
      kind: 'agent',
      html: bi(
        '✅ 已換成新界草飼牛肉，慳了 $12！以下係更新後嘅購物清單：',
        "✅ Switched to NT grassfed beef — saved $12! Here's your updated basket:"
      ),
    })
    env.push({
      kind: 'cards',
      source: 'cart',
      label: bi('本週建議訂單 · 已更新', "This week's order · updated"),
      layout: 'list',
      checkout: true,
    })
  },

  moreBeefOptions: async (env) => {
    const L = env.lang
    env.echo(z(L(), '建議更多選擇 🔍', 'Suggest more options 🔍'))
    await env.typing(900)
    env.push({
      kind: 'agent',
      html: bi(
        '搵到4款牛肉選擇 🥩 新界草飼牛最抵，平 $12 兼本地農場出品！',
        'Found 4 beef options 🥩 NT grassfed is top value — $12 less and locally farmed!'
      ),
    })
    await env.wait(150)
    env.push({
      kind: 'cards',
      keys: ['beef2', 'beef_wagyu', 'beef_topside', 'beef_mince'],
      layout: 'grid',
      recommended: {
        beef2: bi(
          '新界本地農場出品 · 比原牛腩平 $12 · 蛋白質含量相同 · 無激素',
          'New Territories farm · $12 less than brisket · same protein · hormone-free'
        ),
      },
    })
    env.setMode('beef-search')
  },

  keepBeef: async (env) => {
    const L = env.lang
    env.echo(z(L(), '保留牛腩', 'Keep brisket'))
    await env.typing(650)
    await postSwapsCommon(env)
  },

  keepAll: async (env) => {
    const L = env.lang
    env.echo(z(L(), '全部保留 ✅', 'Keep everything ✅'))
    await env.typing(650)
    env.push({
      kind: 'agent',
      html: bi(
        '好的！訂單不變。你想點？另外留意今週特價優惠 👇',
        "Got it! Order unchanged. What next? Check out this week's deals 👇"
      ),
    })
    env.push({ kind: 'deal-row' })
    env.push({
      kind: 'options',
      options: [
        { label: bi('➕ 繼續加購', '➕ Add more items'), primary: true, action: 'openInput' },
        { label: bi('🛒 查看購物車', '🛒 Review cart'), action: 'reviewCart' },
        { label: bi('💳 即時結帳', '💳 Checkout now'), action: 'checkout' },
      ],
    })
  },

  instantPay: async (env) => {
    const L = env.lang
    env.echo(z(L(), '確認並即時付款 ⚡', 'Accept & pay now ⚡'))
    await env.typing(750)
    env.setCart((c) => {
      // egg_freds and beef2 are already pre-loaded; just remove the original problem items
      let next = c.filter((ci) => ci.key !== 'egg_bad' && ci.key !== 'beef')
      if (!next.find((ci) => ci.key === 'egg_freds')) next = [...next, { key: 'egg_freds', qty: 1 }]
      if (!next.find((ci) => ci.key === 'beef2')) next = [...next, { key: 'beef2', qty: 1 }]
      return next
    })
    env.push({
      kind: 'summary',
      rows: [
        [bi('✅ 農場A級雞蛋（替代缺貨嘉美）', '✅ Farm Grade A eggs (replaces OOS Kaame)'), '$26'],
        [bi('✅ 本地草飼牛肉（慳$12）', '✅ Local grassfed beef (saves $12)'), '$56'],
        [bi('積分優惠 🎉', 'Loyalty discount 🎉'), '-$23', 'green'],
      ],
      total: '$415 HKD',
    })
    env.push({
      kind: 'agent',
      html: bi(
        '✅ 已套用最佳替代選擇！直接安排付款… ⚡',
        '✅ Best substitutions applied! Going straight to payment… ⚡'
      ),
    })
    await env.wait(600)
    env.goto('pay')
  },

  reviewCart: async (env) => {
    env.goto('cart')
  },

  checkout: async (env) => {
    env.goto('pay')
  },

  openInput: async (env) => {
    env.push({
      kind: 'agent',
      html: bi(
        '好！有咩想加？可以直接打字搵食材或商品。',
        'Sure! Type what you would like to add or search for.'
      ),
    })
  },

  // Triggered by free-text "claypot/砂鍋/魚/fish"
  claypot: async (env) => {
    const L = env.lang
    env.echo(z(L(), '幫我搵砂鍋飯食材 🍲', 'Find me claypot rice ingredients 🍲'))
    await env.typing(850)
    env.push({
      kind: 'agent',
      html: bi(
        '搜緊食譜並配對商品… 🔍<br><small style="color:var(--color-brand-mu)">留意到仔仔鍾意魚，已自動調整為魚片版本 🐟</small>',
        'Searching recipes and matching products… 🔍<br><small style="color:#8A8A8A">Noticed your son loves fish — switching to fish fillet version 🐟</small>'
      ),
    })
    await env.typing(1300)
    env.push({
      kind: 'cards',
      keys: ['carp', 'mushroom', 'garlic', 'soy', 'rice'],
      label: bi(
        '🍲 魚片砂鍋飯食材（無花生 · 含魚）',
        '🍲 Fish claypot rice ingredients (peanut-free · fish)'
      ),
      layout: 'list',
    })
    env.push({
      kind: 'note-good',
      text: bi('✓ 全部食材已確認無花生成分', '✓ All ingredients confirmed peanut-free'),
    })
    env.push({
      kind: 'note-warn',
      text: bi('⚠️ 蔬菜份量比你家平時少 — 要加西蘭花？', '⚠️ Fewer veg than usual — add broccoli?'),
    })
    env.push({
      kind: 'agent',
      html: bi(
        '搵到喇！已根據仔仔嘅口味用咗鯇魚片 🐟 全部食材無花生 ✅<br>蔬菜份量比你家平時少，加啲菜嗎？',
        'Found it! Switched to grass carp for your son 🐟 All peanut-free ✅<br>Fewer veg than usual — want to add some?'
      ),
    })
    env.push({
      kind: 'options',
      options: [
        {
          label: bi('🥦 加西蘭花，然後加入購物車', '🥦 Add broccoli, then add to cart'),
          primary: true,
          action: 'addClaypotVeg',
        },
        { label: bi('✅ 直接加入購物車', '✅ Add to cart as-is'), action: 'addClaypot' },
      ],
    })
  },

  addClaypotVeg: (env) => addClaypot(env, true),
  addClaypot: (env) => addClaypot(env, false),

  birthday: async (env) => {
    const L = env.lang
    env.echo(z(L(), '加！聽起來好special 😄🎂', 'Add it — sounds special 😄🎂'))
    await env.typing(750)
    env.push({ kind: 'celebrate' })
    env.setCart((c) =>
      c.find((ci) => ci.key === 'hokkaido_cake')
        ? c
        : [...c, { key: 'hokkaido_cake', qty: 1 }]
    )
    env.push({
      kind: 'agent',
      html: bi(
        '🎂 已加入！最終合計 <strong>$468 HKD</strong>，積分優惠後實付 <strong>$445</strong>。<br>送貨地址：<strong>九龍灣興業街8號</strong> ✅',
        '🎂 Added! Final <strong>$468 HKD</strong>, with loyalty discount <strong>$445</strong>.<br>Delivery to: <strong>8 Hing Yip St, Kowloon Bay</strong> ✅'
      ),
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('🛒 查看購物車', '🛒 Review cart'), primary: true, action: 'reviewCart' },
        { label: bi('💳 確認並結帳', '💳 Confirm & pay'), action: 'checkout' },
      ],
    })
  },

  seeSimilarBeef: async (env) => {
    await env.typing(900)
    env.push({
      kind: 'agent',
      html: bi(
        '搵到4款牛肉選擇 🥩 新界草飼牛最抵，平 $12 兼本地農場出品！',
        'Found 4 beef options 🥩 NT grassfed is top value — $12 less and locally farmed!'
      ),
    })
    await env.wait(150)
    env.push({
      kind: 'cards',
      keys: ['beef2', 'beef_wagyu', 'beef_topside', 'beef_mince'],
      layout: 'grid',
      recommended: {
        beef2: bi(
          '新界本地農場出品 · 比原牛腩平 $12 · 蛋白質含量相同 · 無激素',
          'New Territories farm · $12 less than brisket · same protein · hormone-free'
        ),
      },
    })
    env.setMode('beef-search')
  },

  exploreMore: async (env) => {
    const L = env.lang
    env.echo(z(L(), '繼續購物 🛍️', 'Continue shopping 🛍️'))
    await env.typing(600)
    const hasIssues = env.cart().some((ci) => {
      const p = PRODUCTS[ci.key]
      return p && (p.oos || p.priceUp)
    })
    env.push({
      kind: 'agent',
      html: bi(
        hasIssues
          ? '你想點？我可以幫你處理購物籃問題，或者一起搵食譜靈感 😊'
          : '你想點？一起搵食譜靈感，或者繼續加購？😊',
        hasIssues
          ? "What would you like to do? I can help sort out your basket, or explore some recipe ideas 😊"
          : "What would you like to do? Explore a recipe, or keep shopping? 😊"
      ),
    })
    const options = []
    if (hasIssues) {
      options.push({
        label: bi('⚠️ 處理購物籃問題（缺貨 & 加價）', '⚠️ Resolve basket issues (OOS & price rise)'),
        primary: true,
        action: 'sortIssues',
      })
    }
    options.push({
      label: bi('🍳 探索食譜靈感', '🍳 Explore a recipe'),
      primary: !hasIssues,
      action: 'claypot',
    })
    options.push({
      label: bi('➕ 繼續加購', '➕ Keep shopping'),
      action: 'openInput',
    })
    env.push({ kind: 'options', options })
  },

  moreItems: async (env) => {
    const L = env.lang
    env.echo(z(L(), '繼續加購商品 ➕', 'Keep shopping ➕'))
    await env.typing(650)
    env.push({
      kind: 'agent',
      html: bi(
        '好！對了 Sandy，你快生日喇！🎂 今個月新到一款<strong>日本北海道限定牛奶蛋糕卷</strong>，獨家商品，唔係一般超市有得賣，仲無花生 ✅',
        'Sure! Also Sandy — birthday coming up 🎂 This month we have a <strong>Hokkaido exclusive milk roll cake</strong>, not available elsewhere, peanut-free ✅'
      ),
    })
    env.push({
      kind: 'cards',
      keys: ['hokkaido_cake'],
      label: bi('✨ 本月限定新品', '✨ Monthly exclusive'),
      layout: 'list',
    })
    env.push({
      kind: 'options',
      options: [
        {
          label: bi('🎂 加！聽起來好special！', '🎂 Add it — sounds special!'),
          primary: true,
          action: 'birthday',
        },
        { label: bi('🛒 查看購物車', '🛒 Review cart'), action: 'reviewCart' },
        { label: bi('💳 即時結帳', '💳 Checkout now'), action: 'checkout' },
      ],
    })
  },
}

const EGG_KEYS = [
  'egg_bad',
  'egg_freds',
  'egg_farmtown',
  'egg_momoko',
  'egg_meadows',
  'egg_kewpie',
  'egg_dailyfarm',
  'egg_organic_eu',
  'egg_quail',
]
const ALL_EGG_ALTERNATIVES = [
  'egg_freds',
  'egg_farmtown',
  'egg_momoko',
  'egg_meadows',
  'egg_kewpie',
  'egg_dailyfarm',
  'egg_organic_eu',
  'egg_quail',
]

async function pickEgg(env: AgentEnv, key: string) {
  const L = env.lang
  const labelZh =
    key === 'egg_freds' ? 'Freds 雞蛋'
    : key === 'egg_farmtown' ? 'Farm Town 雞蛋'
    : key === 'egg_momoko' ? 'Momoko 雞蛋'
    : key === 'egg_meadows' ? 'Meadows 雞蛋'
    : '雞蛋'
  const labelEn =
    key === 'egg_freds' ? 'Freds Eggs'
    : key === 'egg_farmtown' ? 'Farm Town Eggs'
    : key === 'egg_momoko' ? 'Momoko Eggs'
    : key === 'egg_meadows' ? 'Meadows Eggs'
    : 'Eggs'
  env.openProduct(key, async (qty) => {
    env.echo(`${z(L(), '換', 'Switch to ')}${z(L(), labelZh, labelEn)} × ${qty}`)
    env.setCart((c) => {
      const eggIdx = c.findIndex((ci) => EGG_KEYS.includes(ci.key))
      if (eggIdx >= 0) return c.map((ci, i) => (i === eggIdx ? { key, qty } : ci))
      return [...c, { key, qty }]
    })
    await env.typing(550)
    env.push({
      kind: 'agent',
      html: bi(`${labelZh}已換好！`, `${labelEn} swapped in!`),
    })
  })
}

async function beefStep(env: AgentEnv) {
  await env.wait(250)
  // Auto-swap beef → beef2 in the cart immediately
  env.setCart((c) => {
    if (c.some((ci) => ci.key === 'beef2')) return c // already swapped
    return c.map((ci) => (ci.key === 'beef' ? { ...ci, key: 'beef2' } : ci))
  })
  env.push({
    kind: 'note-good',
    text: bi(
      '✓ 新界本地農場 · 比牛腩平 $12 · 蛋白質相同 · 已更新購物車',
      '✓ New Territories farm · $12 less than brisket · same protein · cart updated'
    ),
  })
  env.push({
    kind: 'swap-card',
    key: 'beef2',
    action: 'moreBeefOptions',
  })
}

async function postSwapsCommon(env: AgentEnv) {
  env.push({
    kind: 'agent',
    html: bi(
      '搞掂！你想點？另外留意今週有幾款特價優惠 👇',
      "Done! What would you like to do? Also check out this week's deals 👇"
    ),
  })
  env.push({ kind: 'deal-row' })
  env.push({
    kind: 'options',
    options: [
      { label: bi('➕ 繼續加購', '➕ Add more items'), primary: true, action: 'openInput' },
      { label: bi('🛒 查看購物車', '🛒 Review cart'), action: 'reviewCart' },
      { label: bi('💳 即時結帳', '💳 Checkout now'), action: 'checkout' },
    ],
  })
}

async function addClaypot(env: AgentEnv, withVeg: boolean) {
  const L = env.lang
  env.echo(
    withVeg
      ? z(L(), '加西蘭花！全部加入購物車 ✅', 'Add broccoli! Add all to cart ✅')
      : z(L(), '直接加入購物車 ✅', 'Add to cart ✅')
  )
  await env.typing(850)
  env.setCart((c) => {
    const keys = ['carp', 'mushroom', 'garlic', 'soy', 'rice']
    if (withVeg) keys.push('broc')
    let next = c
    for (const k of keys) {
      if (!next.find((ci) => ci.key === k)) next = [...next, { key: k, qty: 1 }]
    }
    return next
  })
  env.push({
    kind: 'agent',
    html: bi(
      '✅ 已加入購物車！以下係更新後嘅完整購物清單 👇',
      "✅ Added to cart! Here's your updated basket 👇"
    ),
  })
  env.push({
    kind: 'cards',
    source: 'cart',
    label: bi('購物清單 · 已更新', 'Basket · updated'),
    layout: 'list',
    checkout: true,
  })
}

/** Free-text intent classifier — same substring rules as the HTML demo. */
export function classifyText(input: string): string | null {
  const l = input.toLowerCase()
  if (/son.*fish|fish.*son|son.*love|son.*like|仔仔.*魚|魚.*仔仔|仔仔.*鍾意|仔仔.*食/.test(l)) return 'addFishPreference'
  // NOTE: weekly's claypot free-text trigger (claypot/砂鍋/魚/fish → 'claypot') is deprecated.
  // Those keywords now fall through to the dinner classifier (classifyTextDinner)
  // which routes them to the full hot pot basket (hotpotAssemble) with checkout.
  if (/結帳|checkout|pay/.test(l)) return 'checkout'
  if (/生日|birthday|蛋糕|cake/.test(l)) return 'birthday'
  if (/購物車|cart/.test(l)) return 'reviewCart'
  return null
}

/**
 * Filter the egg alternatives pool by a free-text query and emit up to 4 matching cards.
 * Returns true if it handled the query, false otherwise.
 */
export async function searchEggs(env: AgentEnv, query: string): Promise<boolean> {
  const q = query.toLowerCase()
  const all = ALL_EGG_ALTERNATIVES
    .map((k) => ({ key: k, p: PRODUCTS[k] }))
    .filter((x) => !!x.p)

  const wantCheap = /便宜|平價|平|抵|cheap|cheapest|lowest|budget/.test(q)
  const wantPremium = /高端|貴|高級|premium|expensive|best/.test(q)
  const wantJapan = /日本|japan|jp/.test(q)
  const wantHK = /本地|香港|hk|local/.test(q)
  const wantOrganic = /有機|organic|無基改|non-gmo/.test(q)
  const wantFreeRange = /放養|free.?range|cage.?free|無籠/.test(q)
  const wantFr = /法國|france|french|歐洲|europe|eu/.test(q)
  const wantCn = /中國|china|內地|大陸/.test(q)
  const wantQuail = /鵪鶉|quail/.test(q)

  let matches = all
  if (wantJapan) matches = matches.filter((x) => x.p.tags?.some((t) => /japan|日本/i.test(t)))
  if (wantHK) matches = matches.filter((x) => x.p.tags?.some((t) => /hk|本地|香港/i.test(t)))
  if (wantFr) matches = matches.filter((x) => x.p.tags?.some((t) => /france|法|eu|europe|歐/i.test(t)))
  if (wantCn) matches = matches.filter((x) => x.p.tags?.some((t) => /china|中國|貴州/i.test(t)))
  if (wantOrganic) matches = matches.filter((x) => x.p.tags?.some((t) => /organic|有機/i.test(t)))
  if (wantFreeRange) matches = matches.filter((x) => x.p.tags?.some((t) => /free-range|cage-free|放養/i.test(t)))
  if (wantQuail) matches = matches.filter((x) => x.p.tags?.some((t) => /quail|鵪鶉/i.test(t)))
  if (wantPremium) matches = matches.filter((x) => x.p.tags?.some((t) => /premium|高端/i.test(t)))

  const usedFilters = wantJapan || wantHK || wantFr || wantCn || wantOrganic || wantFreeRange || wantQuail || wantPremium
  if (!usedFilters && !wantCheap) return false

  if (wantCheap) {
    matches = (matches.length ? matches : all).slice().sort((a, b) => a.p.price - b.p.price)
  } else {
    matches = matches.slice().sort((a, b) => b.p.rating - a.p.rating)
  }

  if (matches.length === 0) {
    await env.typing(700)
    env.push({
      kind: 'agent',
      html: bi(
        '搵唔到符合條件嘅雞蛋。試下其他關鍵字，例如「日本」、「有機」或「最便宜」？',
        'No eggs match those filters. Try other keywords like "Japan", "organic", or "cheapest"?'
      ),
    })
    return true
  }

  const picks = matches.slice(0, 4).map((m) => m.key)
  await env.typing(900)

  type FilterLabel = { zh: string; en: string }
  const filterLabels: FilterLabel[] = []
  if (wantJapan) filterLabels.push({ zh: '日本', en: 'Japanese' })
  if (wantHK) filterLabels.push({ zh: '本地', en: 'local' })
  if (wantFr) filterLabels.push({ zh: '法國', en: 'French' })
  if (wantCn) filterLabels.push({ zh: '中國', en: 'Chinese' })
  if (wantOrganic) filterLabels.push({ zh: '有機', en: 'organic' })
  if (wantFreeRange) filterLabels.push({ zh: '放養', en: 'free-range' })
  if (wantQuail) filterLabels.push({ zh: '鵪鶉', en: 'quail' })
  if (wantPremium) filterLabels.push({ zh: '高端', en: 'premium' })
  if (wantCheap) filterLabels.push({ zh: '便宜', en: 'cheapest' })

  const filterStrZh = filterLabels.map((l) => l.zh).join('、')
  const filterStrEn = filterLabels.map((l) => l.en).join(', ')

  env.push({
    kind: 'agent',
    html: bi(
      `根據你嘅要求（${filterStrZh}），搵到 ${picks.length} 款雞蛋：`,
      `Based on your filters (${filterStrEn}), here are ${picks.length} match${picks.length === 1 ? '' : 'es'}:`
    ),
  })
  await env.wait(180)
  env.push({ kind: 'cards', keys: picks, layout: 'grid' })
  return true
}
