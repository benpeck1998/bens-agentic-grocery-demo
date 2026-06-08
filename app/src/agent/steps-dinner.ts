/**
 * Dinner / hotpot demo flow — agent steps and free-text classifier.
 *
 * Kept entirely separate from steps.ts so that the weekly restock flow is
 * unaffected. ChatScreen merges both registries at runtime.
 */
import type { AgentEnv } from './engine'
import { z, bi } from './engine'
import { computePickupSlot, formatPickupSlot } from '../utils/pickupSlot'
import { getDemoNow } from '../utils/demoTime'
import { HOTPOT_BG_DATA_URL } from '../utils/hotpotBg'

type Step = (env: AgentEnv) => Promise<void>

/** Kowloon Bay Laguna City pickup store hours — used to compute the soonest slot. */
const PICKUP_HOURS = '07:00 - 22:00'

/**
 * Build both-language pickup-window descriptors for chat messages and option labels.
 * Anchored to the dinner scenario's fixed demo time (3:30 PM) so the slot reads
 * deterministically as "4:00 PM – 4:30 PM" regardless of real wall-clock time.
 */
function pickupSlotBi() {
  const demoNow = getDemoNow('dinner')
  const slot = computePickupSlot(PICKUP_HOURS, demoNow)
  const zh = formatPickupSlot(slot, 'zh')
  const en = formatPickupSlot(slot, 'en')
  const dayZh = slot.isTomorrow ? '明日' : '今日'
  const dayEn = slot.isTomorrow ? 'tomorrow' : 'today'
  return { zh, en, dayZh, dayEn }
}

/* ─────────────────────────────────────────────────────────────────────────────
 * Hot pot recipe card — generated inline as an SVG so the long-press download
 * captures the actual ingredient list + steps (rather than a generic photo).
 * Returned as a data: URL ready to drop into a ChatMsg of kind 'image'.
 * ──────────────────────────────────────────────────────────────────────────── */

type RecipeLine = { name: string; qty: string }

const HOTPOT_RECIPE_ZH: { title: string; subtitle: string; ingredients: RecipeLine[]; steps: string[] } = {
  title: '🍲 家庭火鍋食譜',
  subtitle: '4人份 · 無花生 · 約30分鐘',
  ingredients: [
    { name: '廚師寶 原味豬骨湯底 1.5L', qty: '× 1' },
    { name: '急凍鯇魚片 300克', qty: '× 1' },
    { name: '美珍 手打魚球 300克', qty: '× 1' },
    { name: '急凍牛肉片 250克', qty: '× 1' },
    { name: '誠記 日本滑嫩豆腐 300克', qty: '× 1' },
    { name: '冬菇（乾）50克', qty: '× 1' },
    { name: '本地白菜 約400克', qty: '× 1' },
    { name: '龍口 粉絲 200克', qty: '× 1' },
    { name: '太太樂 芝麻醬蘸料 280克', qty: '× 1' },
    { name: '萬字 丸大豆醬油 500毫升', qty: '× 1' },
  ],
  steps: [
    '將豬骨湯底倒入火鍋，中火煮至微滾',
    '粉絲用溫水浸軟；白菜同冬菇洗淨切段',
    '魚片、魚球、牛肉片解凍，分別擺好上碟',
    '豆腐切細件，與蔬菜分開放置',
    '火鍋放置餐桌中央，調至中火保持微滾',
    '食材逐少落鍋：蛋白質約30秒，蔬菜1–2分鐘',
    '個人小碗加入芝麻醬同萬字醬油作蘸料',
    '一齊享用！4人份份量剛好',
  ],
}

const HOTPOT_RECIPE_EN: { title: string; subtitle: string; ingredients: RecipeLine[]; steps: string[] } = {
  title: '🍲 Family Hot Pot Recipe',
  subtitle: 'Serves 4 · Peanut-free · ~30 min',
  ingredients: [
    { name: 'Master Chef Pork Bone Broth 1.5L', qty: '× 1' },
    { name: 'Frozen Grass Carp Fillet 300G', qty: '× 1' },
    { name: 'Mei Zhen Handmade Fish Balls 300G', qty: '× 1' },
    { name: 'Frozen Beef Slices 250G', qty: '× 1' },
    { name: 'Shing Kee Japanese Silken Tofu 300G', qty: '× 1' },
    { name: 'Dried Shiitake Mushrooms 50G', qty: '× 1' },
    { name: 'Local Napa Cabbage ~400G', qty: '× 1' },
    { name: 'Lung Kow Glass Noodles 200G', qty: '× 1' },
    { name: 'Totole Sesame Sauce 280G', qty: '× 1' },
    { name: 'Kikkoman Soy Sauce 500ML', qty: '× 1' },
  ],
  steps: [
    'Bring the pork-bone broth to a simmer in the hot pot',
    'Soak glass noodles in warm water; wash and cut cabbage & shiitake',
    'Thaw fish, fish balls and beef; arrange on serving plates',
    'Cut tofu into bite-size pieces; keep separate from vegetables',
    'Place the pot at the centre of the table on medium heat',
    'Cook in small batches — proteins ~30s, vegetables 1–2 min',
    'Mix sesame sauce and Kikkoman in individual dipping bowls',
    'Enjoy together — perfect for 4 people!',
  ],
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildRecipeSvg(recipe: typeof HOTPOT_RECIPE_EN): string {
  const W = 560
  const PAD = 28
  // Calculate height dynamically from content
  const TITLE_H = 80
  const ING_HEADER_H = 40
  const ING_ROW_H = 28
  const STEP_HEADER_H = 50
  const STEP_ROW_H = 30
  const FOOTER_H = 50
  const H =
    TITLE_H +
    ING_HEADER_H +
    recipe.ingredients.length * ING_ROW_H +
    STEP_HEADER_H +
    recipe.steps.length * STEP_ROW_H +
    FOOTER_H

  // Decorative hot-pot photo behind the text, softened by a near-opaque cream
  // overlay so the ingredient list + steps remain readable. Image is embedded
  // as a base64 JPEG (see utils/hotpotBg.ts) so the SVG works portably even
  // when served via a data: URL — external <image href=…> would be blocked.

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" font-family="-apple-system,BlinkMacSystemFont,'PingFang HK','PingFang SC',system-ui,sans-serif">`
  // 1. Solid fallback so the SVG never renders white if the image fails
  svg += `<rect width="${W}" height="${H}" fill="#FFFBF5"/>`
  // 2. Hot-pot photo (embedded base64) — fills the SVG, cropped centred
  svg += `<image href="${HOTPOT_BG_DATA_URL}" xlink:href="${HOTPOT_BG_DATA_URL}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`
  // 3. Cream wash on top — high opacity for legibility, hint of the photo shows through
  svg += `<rect width="${W}" height="${H}" fill="#FFFBF5" opacity="0.82"/>`
  // 4. Red brand bar at the very top
  svg += `<rect x="0" y="0" width="${W}" height="6" fill="#C0382B"/>`

  // Title block
  let y = 44
  svg += `<text x="${PAD}" y="${y}" font-size="22" font-weight="700" fill="#1F1F1F">${escapeXml(recipe.title)}</text>`
  y += 24
  svg += `<text x="${PAD}" y="${y}" font-size="13" fill="#8A6E4F">${escapeXml(recipe.subtitle)}</text>`
  y += 18
  svg += `<line x1="${PAD}" y1="${y}" x2="${W - PAD}" y2="${y}" stroke="#E5DBC5" stroke-width="1.5"/>`

  // Ingredients header + rows
  y += 28
  svg += `<text x="${PAD}" y="${y}" font-size="13" font-weight="700" fill="#C0382B" letter-spacing="2">${escapeXml(
    recipe === HOTPOT_RECIPE_ZH ? '🛒 食材清單' : '🛒 INGREDIENTS'
  )}</text>`
  y += 12
  for (let i = 0; i < recipe.ingredients.length; i++) {
    y += ING_ROW_H
    const num = `${i + 1}.`
    svg += `<text x="${PAD}" y="${y}" font-size="13" fill="#9CA3AF" font-weight="600">${num}</text>`
    svg += `<text x="${PAD + 24}" y="${y}" font-size="13" fill="#374151">${escapeXml(recipe.ingredients[i].name)}</text>`
    svg += `<text x="${W - PAD}" y="${y}" font-size="13" fill="#6B7280" text-anchor="end" font-weight="600">${escapeXml(recipe.ingredients[i].qty)}</text>`
  }

  // Steps header + rows
  y += 32
  svg += `<line x1="${PAD}" y1="${y}" x2="${W - PAD}" y2="${y}" stroke="#E5DBC5" stroke-width="1.5"/>`
  y += 28
  svg += `<text x="${PAD}" y="${y}" font-size="13" font-weight="700" fill="#C0382B" letter-spacing="2">${escapeXml(
    recipe === HOTPOT_RECIPE_ZH ? '👨‍🍳 烹調步驟' : '👨‍🍳 STEPS'
  )}</text>`
  y += 8
  for (let i = 0; i < recipe.steps.length; i++) {
    y += STEP_ROW_H
    svg += `<text x="${PAD}" y="${y}" font-size="13" font-weight="700" fill="#C0382B">${i + 1}.</text>`
    svg += `<text x="${PAD + 22}" y="${y}" font-size="13" fill="#374151">${escapeXml(recipe.steps[i])}</text>`
  }

  // Footer
  y += 32
  svg += `<line x1="${PAD}" y1="${y}" x2="${W - PAD}" y2="${y}" stroke="#E5DBC5" stroke-width="1"/>`
  y += 20
  svg += `<text x="${W / 2}" y="${y}" font-size="10" fill="#9CA3AF" text-anchor="middle" font-style="italic">${escapeXml(
    recipe === HOTPOT_RECIPE_ZH ? '由 AI 為你準備' : 'Curated by AI'
  )}</text>`

  svg += `</svg>`
  return svg
}

function svgToDataUrl(svg: string): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

const HOTPOT_RECIPE_IMAGE_SRC = {
  zh: svgToDataUrl(buildRecipeSvg(HOTPOT_RECIPE_ZH)),
  en: svgToDataUrl(buildRecipeSvg(HOTPOT_RECIPE_EN)),
}

/** Hot pot recipe — the canonical ingredient list for the family-of-4 hot pot. */
const HOTPOT_INGREDIENTS = [
  'hp_broth',
  'hp_hotpot_base_ws',
  'hp_fish_slice',
  'hp_fishball',
  'hp_beef_slice',
  'hp_tofu',
  'mushroom',
  'hp_napa',
  'hp_glass_noodle',
  'hp_sesame_sauce',
  'hp_soy_kikkoman',
]

export const DINNER_STEPS: Record<string, Step> = {
  dinnerGreeting: async (env) => {
    // Clear the weekly cart — this is a fresh dinner basket. The lock screen
    // already emitted the "why now" timing thought; once Sandy taps the
    // notification, surface the rest of the early trace (fulfilment decision,
    // household profile, push_notification dispatch) so it's clear what the
    // agent did between the nudge firing and the greeting message.
    env.setCart(() => [])
    await env.wait(350)
    env.pushThought?.({
      kind: 'reason',
      text: 'Same-day window is tight (home by 5:30 PM, eating by 7 PM). Home delivery in this region books for next-day slots minimum, which would miss tonight\'s dinner. Defaulting fulfilment to Click & Collect at the closest store — Sandy can grab the basket en route home.',
    })
    await env.wait(450)
    env.pushThought?.({
      kind: 'memory',
      label: 'household_profile',
      text: 'Household of 4 — Sandy, husband, son (~8), daughter (~5). Daughter has a peanut allergy. Son strongly prefers fish. Family eats together on weekday evenings.',
    })
    await env.wait(400)
    env.pushThought?.({
      kind: 'tool',
      label: 'push_notification',
      text: 'channel="lock_screen" · template="dinner_assist" · scenario="weekday_evening"',
    })
    await env.wait(300)
    env.push({
      kind: 'sep',
      text: bi('今日 · 週三 下午 3:45', 'Today · Wed, 3:45 PM'),
    })
    await env.wait(150)
    await env.typing(950)
    env.push({
      kind: 'agent',
      html: bi(
        'Sandy，下午好 ☀️ 今晚想準備家庭晚餐？我可以根據你屋企嘅喜好幫你組合4人份餐單 🍲<br><br>如果你喺接下來15分鐘落單，返屋企途中就可以取貨喇。',
        "Good afternoon Sandy ☀️ Ready to plan tonight's family dinner? I can put together a meal for 4 based on your family's preferences 🍲<br><br>If you order in the next 15 minutes, it will be ready to pick up on the way home."
      ),
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('✅ 係，幫我準備家庭晚餐！', '✅ Yes, plan family dinner!'), primary: true, action: 'dinnerFamilyYes' },
        { label: bi('✏️ 調整喜好設定', '✏️ Adjust preferences'), action: 'showHousehold' },
      ],
    })
  },

  dinnerFamilyYes: async (env) => {
    const L = env.lang
    env.echo(z(L(), '係，幫我準備家庭晚餐！✅', 'Yes, plan family dinner! ✅'))
    env.pushThought?.({
      kind: 'memory',
      label: 'dietary_constraints',
      text: 'Daughter (5) — peanut allergy (severe, EpiPen). Son (8) — strong preference for fish and seafood. Household prefers balanced macro split per meal.',
    })
    env.pushThought?.({
      kind: 'reason',
      text: 'Narrowing menu down to two cuisines. Both will be peanut-safe; one will lean into the son\'s fish preference.',
    })
    await env.typing(850)
    env.push({
      kind: 'agent',
      html: bi(
        '好！根據你嘅家庭資料：<strong>細女有花生過敏</strong> · <strong>仔仔鍾意食魚</strong> 🐟 · 注重營養均衡。你今晚對以下邊款晚餐有興趣？',
        "Great! Based on your family profile: <strong>daughter has peanut allergy</strong> · <strong>son loves fish</strong> 🐟 · balanced nutrition. Which of these sounds good for tonight?"
      ),
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('🥩 西式晚餐', '🥩 Western dinner'), action: 'dinnerWesternTease' },
        { label: bi('🍲 中式傳統晚餐', '🍲 Traditional Chinese'), primary: true, action: 'hotpotAssemble' },
      ],
    })
    env.setTypingHint?.(env.lang() === 'zh' ? "💬 試試輸入：「我仔仔想食火鍋」" : "💬 Try typing: 'My son wants hotpot'")
  },

  dinnerWesternTease: async (env) => {
    const L = env.lang
    env.echo(z(L(), '西式晚餐 🥩', 'Western dinner 🥩'))
    env.pushThought?.({
      kind: 'memory',
      label: 'recent_signal',
      text: 'Son mentioned hot pot twice this week in family chat (per parental-share log). Last hot pot dinner was 19 days ago.',
    })
    env.pushThought?.({
      kind: 'reason',
      text: 'Sandy picked Western, but a recent strong signal from the son suggests hot pot would land better tonight. Surfacing it as a gentle counter-suggestion rather than overriding.',
    })
    await env.typing(700)
    env.push({
      kind: 'agent',
      html: bi(
        '好選擇！不過你嘅仔仔今日特別想食火鍋 😊 試試傳統中式？',
        "Great choice! Though your son has been craving hot pot today 😊 Fancy trying traditional Chinese?"
      ),
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('🍲 好，食火鍋！', "🍲 OK, let's do hot pot!"), primary: true, action: 'hotpotAssemble' },
        { label: bi('🥩 繼續西式', '🥩 Stick with western'), action: 'openInput' },
      ],
    })
  },

  // One comprehensive view:
  //   1. Search + family-rules rationale (peanut allergy · son's fish preference · balanced nutrition)
  //   2. Commit ingredients to cart (so the basket shows real cart prices + sponsored badge)
  //   3. Considerations bubbles — why each pick was made
  //   4. Hot pot basket card with prices, sponsored Kikkoman strikethrough, AND checkout button
  //   5. Fulfilment options (pickup vs delivery) — same destination as the basket's fulfilment toggle
  hotpotAssemble: async (env) => {
    const L = env.lang
    env.echo(z(L(), '仔仔想食火鍋 🍲', 'My son is craving hot pot 🍲'))

    // 1. Parse the user's message into an actionable intent.
    env.pushThought?.({
      kind: 'reason',
      text: 'Sandy said "my son is craving hot pot." Intent = build tonight\'s dinner basket. Cuisine = hot pot. The driver is the son\'s preference, so the recipe should lean fish-forward.',
    })
    await env.wait(450)

    // 2. Pull the family's stored preferences + hard constraints from memory.
    env.pushThought?.({
      kind: 'memory',
      label: 'household_profile',
      text: 'Son (8) — strong fish preference; rates grass carp + fish balls 5/5. Daughter (5) — severe peanut allergy (EpiPen on hand). Household targets balanced protein + veg + carbs per meal.',
    })
    await env.wait(400)
    env.pushThought?.({
      kind: 'memory',
      label: 'dietary_constraints',
      text: 'Hard constraint: every SKU must be peanut-free (incl. shared-line contamination). Soft preference: silken tofu over firm.',
    })
    await env.wait(350)

    await env.typing(1100)
    env.push({
      kind: 'agent',
      html: bi(
        '搜緊火鍋食材… 🔍<br><small style="color:#8A8A8A">根據你嘅家庭喜好：細女有花生過敏 · 仔仔鍾意魚 🐟 · 注重營養均衡</small>',
        'Searching hot pot ingredients… 🔍<br><small style="color:#8A8A8A">Based on family: daughter has peanut allergy · son loves fish 🐟 · balanced nutrition</small>'
      ),
    })

    // 3. Web search for fish-forward hot pot recipes.
    env.pushThought?.({
      kind: 'tool',
      label: 'web_search',
      text: 'query="fish-based hot pot recipe family of 4 cantonese" · top_k=8 → top result: HK-style grass-carp + fish-ball hot pot with napa & shiitake (4.7★, 1.2k reviews).',
    })
    await env.wait(400)
    env.pushThought?.({
      kind: 'reason',
      text: 'Top-ranked recipe matches the constraints: fish-forward (son\'s preference), no peanuts, ~30 min prep — fits Sandy\'s 5:30–7:00 PM window. Adopting it as the base.',
    })
    await env.wait(350)

    // 4. Generate the recipe card image.
    env.pushThought?.({
      kind: 'tool',
      label: 'generate_image',
      text: 'prompt="Cantonese family hot pot recipe card, ingredient grid + step list, warm cream background, soft top-down lighting" · format=svg → recipe-card.svg rendered.',
    })
    await env.wait(400)

    // 5. Cross-reference recipe ingredients with live SKU inventory.
    env.pushThought?.({
      kind: 'tool',
      label: 'check_sku_inventory',
      text: 'region="Kowloon Bay" · skus=[broth, hotpot_base, grass_carp, fish_balls, beef_slice, silken_tofu, shiitake, napa, glass_noodle, sesame_sauce, soy] → 11/11 in stock.',
    })
    await env.wait(350)
    env.pushThought?.({
      kind: 'tool',
      label: 'allergen_check',
      text: 'Cross-checking each SKU against allergen="peanut" (incl. shared-line contamination flags). Sesame sauce sub-verified — Totole 280G clean. 11/11 peanut-safe ✓',
    })
    await env.wait(350)

    // 6. Sponsored placement check — surface only if genuinely the best pick.
    env.pushThought?.({
      kind: 'tool',
      label: 'get_sponsored_placements',
      text: 'category="soy_sauce" → Kikkoman 500ml ($42, was $55). Lowest price across all peanut-safe soy alternatives ($47–$58). Top-rated 4.8★.',
    })
    await env.wait(300)
    env.pushThought?.({
      kind: 'reason',
      text: 'Sponsored Kikkoman is genuinely the best-value pick (cheapest + highest-rated peanut-safe option). Surfacing it transparently as "sponsored" rather than hiding the disclosure.',
    })
    await env.wait(300)

    // 7. Commit the basket.
    env.pushThought?.({
      kind: 'tool',
      label: 'assemble_basket',
      text: 'servings=4 · ingredients=11 · est_prep=30min → cart populated.',
    })

    await env.typing(1200)
    env.setCart(() => HOTPOT_INGREDIENTS.map((key) => ({ key, qty: 1 })))
    // Consolidated rationale — explains every key decision (allergy guard,
    // son's preferences, nutrition balance, sponsored Kikkoman) in one bubble.
    env.push({
      kind: 'agent',
      html: bi(
        '✅ 已為你組合<strong>4人份家庭火鍋</strong>食譜，全部無花生成分 🎉<br><br>' +
          '✓ <strong>細女嘅花生過敏</strong>已確認 — 所有食材經核實無花生污染風險<br>' +
          '✓ <strong>仔仔最愛</strong>：揀咗鯇魚片 + 手打魚蛋，再配牛肉片同豆腐補充蛋白質<br>' +
          '✓ <strong>營養均衡</strong>：蛋白質 + 蔬菜 + 碳水化合物比例適合家庭餐<br><br>' +
          '💡 <strong>萬字醬油（贊助商）</strong>已加入：雖比同類品牌貴約 $8，但日本原裝進口 · 全場最高評分 4.8★ · 今日特價 $42（原 $55）',
        '✅ Assembled a <strong>family hot pot for 4</strong>, all peanut-free 🎉<br><br>' +
          "✓ <strong>Daughter's peanut allergy</strong> respected — every ingredient verified peanut-free<br>" +
          "✓ <strong>Son's favourites</strong>: fish slices + handmade fish balls picked first, with beef slices and tofu rounding out the protein<br>" +
          '✓ <strong>Balanced nutrition</strong>: protein + vegetables + carbs in proportions that suit a family dinner<br><br>' +
          "💡 <strong>Kikkoman soy sauce (Sponsored)</strong> added: ~$8 more than regular brands, but Japanese-imported · top-rated 4.8★ · today's special $42 (was $55)"
      ),
    })
    // Recipe card — an inline SVG listing ingredients + preparation steps.
    // Long-pressing the image prompts the user to save it.
    env.push({
      kind: 'image',
      src: HOTPOT_RECIPE_IMAGE_SRC,
      alt: bi('家庭火鍋食譜卡', 'Family hot pot recipe card'),
      caption: bi('📋 食譜卡（食材 + 步驟）· 長按可下載', '📋 Recipe card (ingredients + steps) · long-press to download'),
      downloadName: 'hot-pot-recipe.svg',
    })
    env.push({
      kind: 'cards',
      source: 'cart',
      label: bi('🍲 今晚火鍋食材 · 4人份（無花生）', "🍲 Tonight's hot pot basket · serves 4 (peanut-free)"),
      layout: 'list',
      checkout: true,
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('🥦 想加多啲蔬菜入火鍋', '🥦 I want more vegetables in my claypot'), primary: true, action: 'hotpotMoreVeg' },
        { label: bi('🍳 試另一個食譜', '🍳 Build me a different recipe'), action: 'friedRiceAssemble' },
      ],
    })
  },

  // Show 4 vegetable options the user can add to the existing hot pot cart.
  // Each card's "+" stepper adds the veg to the cart — the basket above auto-updates
  // because it was rendered with source: 'cart'.
  // After the picker we re-surface the "build a different recipe" option so the
  // user can keep iterating without scrolling back up to the original prompt.
  hotpotMoreVeg: async (env) => {
    const L = env.lang
    env.echo(z(L(), '想加多啲蔬菜 🥦', 'More vegetables please 🥦'))
    env.pushThought?.({
      kind: 'tool',
      label: 'search_products',
      text: 'category="vegetables" · hotpot_compatible=true · origin="local" · in_stock=true → 4 SKUs returned.',
    })
    env.pushThought?.({
      kind: 'memory',
      label: 'past_purchases',
      text: 'Sandy has bought bok choy 6 of the last 8 weekly orders. Surfacing it first in the picker.',
    })
    await env.typing(750)
    env.push({
      kind: 'agent',
      html: bi(
        '搵到4款可加入嘅蔬菜 🥦 全部新鮮本地出品，按 ＋ 即可加入購物車：',
        'Found 4 vegetables you can add 🥦 All fresh and local — tap ＋ to add to your basket:'
      ),
    })
    env.push({
      kind: 'cards',
      keys: ['broc', 'sim_bokchoy', 'sim_pakchoy_hd', 'home_veg'],
      layout: 'grid',
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi('🍳 試另一個食譜', '🍳 Build me a different recipe'), primary: true, action: 'friedRiceAssemble' },
      ],
    })
  },

  // Reset the cart with a classic egg-fried-rice recipe — keeps the family rules
  // (peanut-free, balanced) but offers a quick, lighter alternative to hot pot.
  friedRiceAssemble: async (env) => {
    const L = env.lang
    env.echo(z(L(), '試另一個食譜 🍳', 'Build me a different recipe 🍳'))
    env.pushThought?.({
      kind: 'reason',
      text: 'Pivoting to a lighter, faster recipe. Constraints stay the same (peanut-free, family of 4) but optimising for prep time under 20 min.',
    })
    env.pushThought?.({
      kind: 'tool',
      label: 'assemble_recipe',
      text: 'cuisine="cantonese" · dish="egg_fried_rice" · servings=4 · peanut_free=true · time_budget="15min"',
    })
    env.pushThought?.({
      kind: 'memory',
      label: 'household_profile',
      text: 'Both kids previously rated fried rice 5/5. Eggs are a Freds Shin Kigen pack — Sandy buys these weekly already.',
    })
    await env.typing(1100)
    env.push({
      kind: 'agent',
      html: bi(
        '搜緊另一個食譜… 🔍<br><small style="color:#8A8A8A">試試經典蛋炒飯：簡單快手 · 無花生 · 仔仔細女都鍾意</small>',
        'Searching another recipe… 🔍<br><small style="color:#8A8A8A">How about classic egg fried rice — simple, fast, peanut-free, kid-approved</small>'
      ),
    })
    await env.typing(1200)
    env.setCart(() => [
      { key: 'rice', qty: 1 },
      { key: 'egg_freds', qty: 1 },
      { key: 'garlic', qty: 1 },
      { key: 'soy', qty: 1 },
      { key: 'mushroom', qty: 1 },
    ])
    env.push({
      kind: 'agent',
      html: bi(
        '✅ 已為你組合<strong>經典蛋炒飯</strong>食譜 — 4人份，全部無花生 🍳',
        '✅ Built a <strong>classic egg fried rice</strong> recipe — serves 4, all peanut-free 🍳'
      ),
    })
    env.push({
      kind: 'agent',
      html: bi(
        '✓ 15分鐘搞掂 · 用屋企常備食材 · 細女有花生過敏都食得 ✅',
        "✓ Ready in 15 min · uses pantry staples · safe for your daughter's peanut allergy ✅"
      ),
    })
    env.push({
      kind: 'cards',
      source: 'cart',
      label: bi('🍳 蛋炒飯食材 · 4人份（無花生）', "🍳 Egg fried rice basket · serves 4 (peanut-free)"),
      layout: 'list',
      checkout: true,
    })
  },

  hotpotPickup: async (env) => {
    const L = env.lang
    env.echo(z(L(), '門市自取 🚗', 'Store pickup 🚗'))
    env.pushThought?.({
      kind: 'tool',
      label: 'find_nearest_store',
      text: 'origin="1 Wang Kwong Rd, Kowloon Bay" · service="click_and_collect" · radius_km=2 → 3 stores. Top match: Kowloon Bay Laguna City (0.9 km).',
    })
    env.pushThought?.({
      kind: 'tool',
      label: 'compute_pickup_slot',
      text: 'store_hours="07:00–22:00" · prep_time_min=30 · now=3:30 PM → soonest slot: 4:00–4:30 PM today.',
    })
    env.pushThought?.({
      kind: 'reason',
      text: 'Same district as delivery address (Kwun Tong), only 3 min drive — pickup beats home delivery on time and saves Sandy the $40 fee.',
    })
    await env.typing(900)
    const slot = pickupSlotBi()
    env.push({
      kind: 'agent',
      html: bi(
        `搜緊最近可自取門市… 📍<br><br>✅ 推薦門市：<strong>九龍灣 (麗晶花園)</strong><br>📍 麗晶花園21座地下C1號 · 觀塘區<br>🕕 ${slot.dayZh}可取：<strong>${slot.zh}</strong>（約3分鐘車程）<br>🕗 門市營業：${PICKUP_HOURS}`,
        `Finding nearest pickup store… 📍<br><br>✅ Recommended: <strong>Kowloon Bay (Laguna City)</strong><br>📍 Block 21, Laguna City G/F C1 · Kwun Tong<br>🕕 Ready ${slot.dayEn}: <strong>${slot.en}</strong> (approx. 3 min drive)<br>🕗 Store hours: ${PICKUP_HOURS}`
      ),
    })
    env.push({
      kind: 'options',
      options: [
        { label: bi(`✅ 確認：九龍灣麗晶 ${slot.zh}`, `✅ Confirm: Kowloon Bay Laguna ${slot.en}`), primary: true, action: 'hotpotPickupConfirm' },
        { label: bi('🏪 更改門市', '🏪 Change store'), action: 'hotpotChangeStore' },
      ],
    })
  },

  hotpotChangeStore: async (env) => {
    env.openStorePicker?.()
  },

  hotpotDelivery: async (env) => {
    const L = env.lang
    env.echo(z(L(), '送貨上門 🏠', 'Home delivery 🏠'))
    env.pushThought?.({
      kind: 'tool',
      label: 'schedule_delivery',
      text: 'address="1 Wang Kwong Rd, Kowloon Bay" · window="19:00–21:00" · cold_chain=true',
    })
    await env.typing(700)
    env.push({
      kind: 'agent',
      html: bi(
        '明白！送貨到 <strong>九龍灣宏光道1號</strong>，預計今晚 <strong>7–9時</strong> 送到 📦',
        'Got it! Delivering to <strong>1 Wang Kwong Rd, Kowloon Bay</strong>, estimated tonight <strong>7–9 PM</strong> 📦'
      ),
    })
    env.push({
      kind: 'cards',
      source: 'cart',
      label: bi('🍲 今晚火鍋食材', "🍲 Tonight's hot pot basket"),
      layout: 'list',
      checkout: true,
    })
  },

  hotpotPickupConfirm: async (env) => {
    const L = env.lang
    const slot = pickupSlotBi()
    env.pushThought?.({
      kind: 'tool',
      label: 'reserve_pickup_slot',
      text: `store_id="kln-kt-2" · slot="${slot.en}" · basket_size=11 · status=reserved`,
    })
    env.echo(z(L(), `確認：九龍灣麗晶 ${slot.zh} ✅`, `Confirm: Kowloon Bay Laguna ${slot.en} ✅`))
    env.setFulfilment?.('pickup')
    env.setPickupStore?.({
      id: 'kln-kt-2',
      name: '九龍灣 (麗晶花園)',
      nameEn: 'Kowloon Bay (Laguna City)',
      region: 'Kowloon',
      district: 'Kwun Tong',
      address: '九龍九龍灣麗晶花園21座地下C1號',
      hours: PICKUP_HOURS,
    })
    await env.typing(750)
    env.push({
      kind: 'agent',
      html: bi(
        `✅ 已確認！<strong>九龍灣麗晶</strong>自取，${slot.dayZh}<strong>${slot.zh}</strong> 🎉 以下係你嘅火鍋食材籃：`,
        `✅ Confirmed! Pickup at <strong>Kowloon Bay Laguna</strong>, ${slot.dayEn} <strong>${slot.en}</strong> 🎉 Here's your hot pot basket:`
      ),
    })
    env.push({
      kind: 'cards',
      source: 'cart',
      label: bi(`🍲 火鍋食材 · 九龍灣自取 ${slot.zh}`, `🍲 Hot pot basket · Kowloon Bay pickup ${slot.en}`),
      layout: 'list',
      checkout: true,
    })
  },
}

/** Free-text intent classifier for the dinner / hotpot flow. */
export function classifyTextDinner(input: string): string | null {
  const l = input.toLowerCase()
  if (/son.*fish|fish.*son|仔仔.*魚|魚.*仔仔|仔仔.*鍾意|仔仔.*食/.test(l)) return 'dinnerFamilyYes'
  if (/火鍋|hotpot|hot[\s-]?pot|涮/.test(l)) return 'hotpotAssemble'
  if (/砂鍋|claypot/.test(l)) return 'hotpotAssemble'
  if (/結帳|checkout|pay/.test(l)) return 'checkout'
  if (/購物車|cart/.test(l)) return 'reviewCart'
  return null
}
