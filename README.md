# Grocery AI Shopping Agent (Demo)

What does an agentic grocery experience look like? What does it look like, in and outside the chat? What capabilities does it have that it does better than traditional digital platforms, ML-based personalization and GenAI tools? I built an interactive phone-frame demo to paint the art of the possible for what an agentic AI layer would look like in a grocery app.

---

## The two demo flows

### 1. Weekly Restock

**Scenario:** It is Sunday morning. The agent has already prepared a suggested basket based on last week's order, filtered for the daughter's peanut allergy and with fish prioritised because the son prefers it. The customer opens the app and the basket is already waiting.

**What it demonstrates:**

**Persistent personalisation** is the foundation of the whole flow. The agent carries household preferences into every recommendation without the customer having to re-enter them or even think about them. The allergy filter is just applied. The fish prioritisation is just there. The goal is to make it feel like the agent genuinely knows the family rather than having been given a set of rules to follow.

**Proactive basket building** means the agent arrives with a prepared list and explains its reasoning, rather than waiting to be told what to search for. This is a significant shift in the relationship between the customer and the app, and it is worth taking a moment in the demo to let that land.

**Out-of-stock recovery** is where a lot of existing grocery apps fall down badly. When an item is unavailable here, the agent surfaces ranked alternatives and explains why each one was chosen: allergy-safe, same price tier, high rating, familiar brand. The customer can make a real decision rather than just picking something and hoping for the best.

**Preference updates via natural language** let the customer type something like "my son wants fish" mid-session and have the agent update its model of the household on the spot, adjusting the basket immediately and confirming what it changed. This is one of the moments in the demo that tends to land well with audiences, because it is the kind of thing that feels simple but is actually quite hard to do gracefully.

**Fulfilment guidance** means the agent explains the tradeoff between delivery and pickup in plain terms, asks the customer to confirm, and does not silently default to whichever option is cheaper or easier for the business.

---

### 2. Last-minute Dinner Prep

**Scenario:** It is 3:30 PM on a weekday. The customer gets a push notification because the agent has noticed it is a weekday evening and dinner has not been planned. The session goal is to get a complete meal for four on the table tonight.

**What it demonstrates:**

**Time-aware fulfilment decisions** are central to this whole flow. Home delivery is not going to arrive in time, so the agent works that out, computes the nearest available pickup window, routes the order to Click and Collect, and tells the customer when to expect it on the way home. None of that required the customer to figure out the timing themselves, which is usually where this kind of last-minute situation falls apart.

**Family context applied to meal planning** means that when the agent builds a hot pot basket, every ingredient has already been vetted against the household constraints. The daughter's allergy is filtered out before anything surfaces. The fish preference shapes which proteins get recommended. The agent is not just building a generic hot pot basket and hoping it works.

**Free-text intent recognition** lets the customer type "my son wants hotpot" instead of tapping through option menus. The agent classifies the intent, surfaces the appropriate recipe flow, and continues the conversation naturally. This is a small thing in terms of UX surface area but it represents a meaningful shift in how the interaction feels.

**Upsell that earns its place** is something worth paying attention to in this flow. After the basket is built, the agent suggests a vegetable addition it knows the family buys regularly, framed as a useful reminder rather than a revenue push. The distinction matters because customers are quite good at sensing the difference, and getting it wrong erodes the trust the rest of the experience has built up.

---

## The agentic capabilities on display

| Capability | Where you see it |
|---|---|
| Household memory | Peanut filter applied automatically, son's fish preference surfaces without prompting |
| Proactive basket preparation | Weekly restock basket ready before the customer opens chat |
| Tool calls (simulated) | Store inventory checks, product ranking, recipe building and pickup slot computation running visibly behind the conversation |
| Free-text intent classification | Typing "my son wants hotpot" routes into the dinner prep flow |
| Out-of-stock handling | Substitutions ranked by safety, price parity and rating rather than randomly |
| Fulfilment reasoning | Agent picks home vs. pickup based on timing and communicates the tradeoff clearly |
| Contextual voucher surfacing | Loyalty discount applied at the right moment in the basket summary rather than buried in settings |
| Recipe-driven basket assembly | Complete ingredient list built from a single meal decision |
| Guided intent refinement | Suggested options at each step nudge the customer toward clarifying what they want while keeping them in control of every choice |

---

## Demo UX design choices

**Suggested options as a refinement layer.** At each stage of the conversation, the agent offers a small set of pre-built options alongside the open text input. These are not a menu to navigate so much as a set of starting points that cover the most likely things a customer might want to say next. The intention is to lower the effort of expressing intent without removing the customer's sense of agency. Tapping an option feels like choosing, not being funnelled, and the free-text input is always available for anything that does not fit the suggestions.

**Glow animations** pulse on the next expected interaction at each step. The practical purpose is to let a presenter run the demo for an audience without having to point at the screen or pause mid-sentence to describe where to tap. Glows appear on the lock-screen notification, primary chat options, "See Similar" buttons, "Add to cart", "Pay now" and the store picker.

**Typing hint cards** appear below the phone frame at the moments where the demo expects free-text input. They show the exact phrase to type, so a presenter can hand the device to someone in the audience without needing to brief them first. The card disappears automatically once the message is sent.

**Bilingual throughout.** The whole interface is available in Traditional Chinese and English, and every string is fully translated including agent messages, product names and button labels. The language toggle is live, so switching mid-flow rerenders the entire conversation immediately. This mattered because the primary audience for the demo is Hong Kong-based and the Chinese-language experience needed to feel native rather than translated.
