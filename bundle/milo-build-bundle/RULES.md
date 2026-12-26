# MILO — Non-Negotiable Engineering, Visual & Anti-Slop Rules (`RULES.md`)

**Enforcement:** Every rule in this file is a **hard merge gate**. A building agent MUST NOT improvise, "enhance", or deviate from these constraints. If a generated component violates any rule below, reject and rewrite it immediately.

---

## 1. Visual & Aesthetic Hard Prohibitions
1. **ZERO Deep Blue / Indigo / Navy / Purple Glows:** Call screens and dark mode MUST use **pure neutral graphite / obsidian** (`#262628` -> `#141416` / `#0D0D0F`). Never use navy, slate-blue, chocolate, caramel, yellow, neon, or cyberpunk palettes anywhere.
2. **ZERO Colored Status Pills or Status Dots:**
   - **NEVER** render green `Connected` pills, green `Watching branch` dots, red `Failed` pills, or pulsing online dots.
   - Connected state MUST be quiet monochrome text with a thin checkmark (`✓ Connected`).
   - Error/status metadata on call cards MUST be quiet muted neutral text (`Failed · 1m ago`), NEVER a red badge.
   - The **only** saturated chromatic elements allowed in the entire UI are:
     - iMessage-style user chat bubble (`#007AFF`)
     - Native iOS CallKit `Accept` button (`#34C759`)
     - Native iOS CallKit `Decline` / `End` button (`#FF3B30`)
     - Official third-party app icons inside `44px` squircles (Gmail, Calendar, Figma, Firecrawl).
3. **ZERO AI-Slop Layouts & Chrome:**
   - No bento card grids, no SaaS marketing sections, no boxy visible borders, no fake terminal logs, no fake static audio waveforms, no unaligned flex/grid divs, no cheap gradient buttons.
4. **ZERO Fake Glow on Liquid Glass:**
   - Glass surfaces MUST use **natural optical Apple / Raycast liquid glass** (`backdrop-filter: blur(28px) saturate(180%)` + `1px solid` specular top/outer hairline + subtle ambient elevation shadow). Never add neon outer glows or colored box-shadows.
5. **ZERO Jargon or Sugarcoated Copy:**
   - **NEVER** use words like *"Operating System"*, *"Control Panel"*, *"Command Center"*, *"Supercharge"*, *"Unleash"*, *"Revolutionize"*, *"AI-Powered Workspace"*, or multi-sentence subheadlines.
   - Copy MUST be short, calm, direct, and human (e.g., *"Ring me in 10 if I haven't pushed."*, *"Got it. Watching the branch and calling at 9:51."*, *"Catch urgent threads before they slip"*).
6. **ZERO Serifs or Monospace Brutalism:**
   - Pure Apple system sans stack (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif`) everywhere, with `font-variant-numeric: tabular-nums` on all timers (`01:24`, `9:41`).

---

## 2. Mascot Rules (Milo)
- **Standalone Only:** Milo (the cute cartoonish white blob wearing a minimal dark cap, glossy sparkle eyes, soft peach blush) MUST ALWAYS float standalone on the canvas or header.
- **NEVER** wrap Milo inside a circular avatar frame, pill border, or background badge.
- **Consistency:** Derive all sizes (`28px` header, `32px` connectors top-right, `72px` incoming call hero, `36px` active call header) from the exact same canonical asset matching `mockups/mascot_reference.jpg` and `mockups/01_home_chat_light.png`–`06_connectors_dark.png`.

---

## 3. Navigation & Theme Rules
- **Both Light and Dark Themes Mandatory:** Every non-call screen (Home/Chat, Connectors, Settings Sheet) MUST support both Light (`01`, `05`) and Dark (`02`, `06`) themes seamlessly via CSS custom properties.
- **Call Screens Always Obsidian/Graphite:** Incoming Call (`03`) and Active Call (`04`) ALWAYS render on the pure neutral graphite/obsidian surface regardless of system Light/Dark mode (matching native iOS CallKit).
- **Exact 3-Tab Floating Bottom Dock:** Left = Home/Chat (house icon), Center = Call (phone icon), Right = Connectors (2×2 grid icon). Never add a 4th tab.
- **Exact Top-Left Control:** Single `40px × 40px` frosted-glass circle with a 2-line minimal hamburger icon.

---

## 4. Architecture, Budget & Security Rules
- **Zero Cellular Cost:** Proactive outbound calls MUST work at ₹0 cellular cost via PWA + Web Push + Service Worker + Full-Screen Incoming Call Overlay + WebSockets.
- **Sarvam Credit Protection:** Client-side C/WASM Silero VAD MUST gate audio uplink so silence is never billed to Sarvam speech-to-text. Live credit meter MUST track estimated ₹ spend against the 1,000-credit budget.
- **BYO Credentials Security:** All user-supplied API keys (Sarvam, OpenAI, Anthropic, Gemini, Groq, Composio, Firecrawl) MUST be encrypted at rest (AES-256-GCM), never logged, never committed to git, and never sent back to the browser.
- **Deterministic Mutation Gate:** Read-only connector calls run autonomously; external state mutations (send email, rollback deploy, delete event) require verbal confirmation or 1-tap card button approval (`Rollback`, `Connect`, etc.).
