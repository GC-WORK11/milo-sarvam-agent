# MILO — Pixel-to-Pixel Frontend Specification (`FRONTEND.md`)

**Source of Truth:** Every screen MUST match the 6 finalized PNG mockups in `mockups/` pixel-for-pixel in proportion, spacing, typography, glass optics, and color. Read `RULES.md` before writing a single line of CSS or TSX.

---

## 1. Design Token System (Light, Dark & Obsidian CallKit)

```css
:root {
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif;

  /* Light Theme (01_home_chat_light.png, 05_connectors_light.png) */
  --bg-canvas: #FFFFFF;
  --bg-elevated: #FFFFFF;
  --bg-bubble-agent: #F2F2F7;
  --bg-bubble-user: #007AFF;
  --bg-input: #F5F5F7;
  --bg-glass-dock: rgba(246, 246, 248, 0.82);
  --bg-glass-pill-active: #FFFFFF;
  --border-hairline: rgba(0, 0, 0, 0.06);
  --border-card: rgba(0, 0, 0, 0.05);
  --ink-primary: #111111;
  --ink-secondary: #6E6E73;
  --ink-tertiary: #8E8E93;
  --cta-primary-bg: #111111;
  --cta-primary-ink: #FFFFFF;
  --shadow-card: 0 8px 28px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-dock: 0 10px 30px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

[data-theme="dark"] {
  /* Dark Theme (02_home_chat_dark.png, 06_connectors_dark.png) */
  --bg-canvas: #0D0D0F;
  --bg-elevated: #17171A;
  --bg-bubble-agent: #222225;
  --bg-bubble-user: #007AFF;
  --bg-input: #1C1C1F;
  --bg-glass-dock: rgba(28, 28, 31, 0.82);
  --bg-glass-pill-active: rgba(255, 255, 255, 0.12);
  --border-hairline: rgba(255, 255, 255, 0.08);
  --border-card: rgba(255, 255, 255, 0.09);
  --ink-primary: #F5F5F7;
  --ink-secondary: #98989D;
  --ink-tertiary: #6E6E73;
  --cta-primary-bg: #FFFFFF;
  --cta-primary-ink: #111111;
  --shadow-card: 0 12px 32px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  --shadow-dock: 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

/* Pure Neutral Graphite / Obsidian CallKit Surface (03 & 04 — ZERO blue) */
.call-surface {
  background: radial-gradient(120% 80% at 50% 10%, #2C2C2E 0%, #1C1C1E 48%, #111113 100%);
  --call-glass-bg: rgba(255, 255, 255, 0.09);
  --call-glass-bg-hover: rgba(255, 255, 255, 0.15);
  --call-glass-border: rgba(255, 255, 255, 0.14);
  --call-card-bg: rgba(44, 44, 46, 0.72);
  --call-card-border: rgba(255, 255, 255, 0.12);
  --call-accept: #34C759;
  --call-decline: #FF3B30;
}
```

---

## 2. Optical Liquid Glass & Spring Motion Spec
- **Optical Glass Utility:**
  ```css
  .liquid-glass {
    backdrop-filter: blur(28px) saturate(180%);
    -webkit-backdrop-filter: blur(28px) saturate(180%);
    border: 1px solid var(--border-hairline);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
  }
  ```
- **Spring Physics (Framer Motion):**
  - Tab pill slide (`layoutId="dock-active-pill"`): `{ type: "spring", stiffness: 420, damping: 34, mass: 0.85 }`
  - Call card entry / stack promotion: `{ type: "spring", stiffness: 360, damping: 32, mass: 0.9 }`
  - Button press tactility: `whileTap={{ scale: 0.95 }}` with `{ stiffness: 500, damping: 35 }`

---

## 3. Screen-by-Screen Pixel Blueprint

### Screen 1 & 2: Home / Chat (`mockups/01_home_chat_light.png`, `mockups/02_home_chat_dark.png`)
- **Top Bar (`height: 56px`, `px: 16px`):**
  - Left: `40px × 40px` frosted circle (`2-line hamburger`, `14px`/`10px` strokes).
  - Center: Standalone Milo mascot (`32px`, NO circle) + `8px` gap + `Milo` (`17px`, `font-weight: 600`).
  - Right: `40px × 40px` frosted circle with 5-bar monochrome voice icon (starts instant call).
- **Thread Canvas:**
  - Centered muted timestamp (`Today 9:41 AM`, `12px`, `var(--ink-tertiary)`).
  - Compact neutral call-log pill (`border-radius: 9999px`, `px: 14px`, `py: 6px`, `12.5px`): `📞 Voice call · 1m 42s · Moved 2 meetings`.
  - Agent bubbles: `max-width: 78%`, `border-radius: 20px`, `px: 16px`, `py: 12px`, `15px/1.4`, `var(--bg-bubble-agent)`.
  - User bubble: right-aligned, `border-radius: 20px`, `#007AFF`, white text, `Delivered` (`11px`, `var(--ink-tertiary)`) below right.
  - Inline Connector Card: `border-radius: 24px`, `padding: 18px`, `var(--bg-elevated)`, `var(--shadow-card)`. Top row: `44px` squircle icon (`border-radius: 12px`) + title (`15px`, semibold) + 1-line subtitle (`13.5px`, `var(--ink-secondary)`). Bottom: full-width `44px` pill CTA (`Connect`, `var(--cta-primary-bg)`).
- **Bottom Composer (`mb: 10px`, `px: 16px`):**
  - Left `42px` circular `+` button + flex-1 `42px` pill input (`Message Milo`) with right monochrome mic icon.
- **Floating 3-Tab Dock (`height: 58px`, `mx: 16px`, `border-radius: 9999px`):**
  - 3 equal slots: Home (active sliding pill), Phone, 2×2 Grid.

### Screen 3: Proactive Incoming Call (`mockups/03_incoming_call_dark.png`)
- **Surface:** `.call-surface` (pure neutral graphite/obsidian).
- **Top Center (`pt: 48px`):** Standalone Milo mascot (`72px`, NO circle) -> `Proactive Call` (`14px`, `rgba(255,255,255,0.6)`) -> `Milo` (`34px`, `font-weight: 600`, `#FFFFFF`).
- **Center Stacked Liquid Glass Card (`mx: 20px`, `border-radius: 26px`, `p: 20px`):**
  - Subtle background card peek (`scale: 0.94`, `-10px` top offset, `opacity: 0.45`).
  - Header row: `28px` rounded-square app glyph (`GitHub`) + `GitHub · auth-fix` (`14px`, medium) + right muted `Due 9:30` (`13px`).
  - Title: `Auth PR still hasn't been pushed` (`19px`, semibold, `#FFFFFF`).
  - Body: 2-line plain text (`14.5px`, `rgba(255,255,255,0.75)`).
  - Footer row: `2 commits behind main` (`13px`, muted) + thin `4px` monochrome progress track (`rgba(255,255,255,0.16)` track, `#FFFFFF` fill).
- **Quick-Action Row (`gap: 12px`):** Two neutral frosted pills (`height: 38px`, `px: 16px`): `Snooze 10m` and `Message`.
- **Native Call Action Row (`gap: 88px`, `pb: 36px`):**
  - Left: `72px` `#FF3B30` circle (`Decline` below).
  - Right: `72px` `#34C759` circle (`Accept` below).

### Screen 4: Active Call (`mockups/04_active_call_dark.png`)
- **Surface:** `.call-surface` (pure neutral graphite/obsidian).
- **Top Center (`pt: 28px`):** Live timer `01:24` (`15px`, `tabular-nums`, `rgba(255,255,255,0.65)`) above horizontal row: standalone Milo (`38px`) + `Milo` (`30px`, semibold).
- **Center Stacked Liquid Glass Action Card (`mx: 20px`, `border-radius: 26px`, `p: 20px`):**
  - Header: `28px` squircle app icon (`Vercel`) + `Vercel · Production` + right quiet neutral `Failed · 1m ago` (NO red pill!).
  - Title: `Build failed on auth-fix` (`19px`, semibold).
  - Body: `Missing env var STRIPE_WEBHOOK_SECRET in prod. Ready to roll back to #482.` (`14px`, `rgba(255,255,255,0.72)`).
  - Action Buttons (`grid-cols-2`, `gap: 10px`, `mt: 16px`): `Rollback` (solid `#FFFFFF`, `#111111` text, `height: 42px`, pill) + `View commit` (`rgba(255,255,255,0.12)`, `#FFFFFF` text, `height: 42px`, pill).
  - Stacked peek card below (`Calendar · 10:00 Design Review · Moved to 10:30`).
- **2×3 Native iOS Call Control Grid (`gap-x: 28px`, `gap-y: 20px`, `pb: 32px`):**
  - `66px` circles: `Audio` (solid white active), `Cards`, `Mute`, `More`, `End` (`#FF3B30`), `Keypad`. Labels `12px` below each circle.

### Screen 5 & 6: Connectors (`mockups/05_connectors_light.png`, `mockups/06_connectors_dark.png`)
- **Top Bar:** Left `40px` hamburger circle, Center `Connectors` (`18px`, semibold), Right standalone Milo mascot (`34px`, NO circle).
- **Search Input (`height: 42px`, `border-radius: 9999px`):** Magnifying glass + `Search 500+ apps`.
- **Category Filter Pills (`gap: 8px`, horizontal scroll):** `All` (active: solid `#111111` light / `#FFFFFF` dark), `Google`, `Code`, `Design`, `MCP`.
- **Grouped Connector List Card (`border-radius: 24px`, `var(--bg-elevated)`, `var(--shadow-card)`):**
  - Rows (`height: 70px`, `px: 16px`, hairline divider between rows):
    - Left: `44px` squircle app icon (`border-radius: 12px`).
    - Middle: App name (`15px`, semibold) + 1-line capability (`13px`, `var(--ink-secondary)`).
    - Right: Either quiet monochrome `✓ Connected` (`13.5px`, `var(--ink-secondary)` — ZERO green pill!) OR compact `Connect` pill (`height: 32px`, `px: 16px`, `var(--cta-primary-bg)`).
- **Bottom 3-Tab Floating Dock:** Right tab (2×2 grid) active.
