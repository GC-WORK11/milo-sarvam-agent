# Pixel verification notes

Reference frames were cropped to the visible phone-screen interior and resized to the same 390×844 viewport as the built app. Built screenshots are in `docs/screenshots/`; side-by-side comparisons are in `docs/comparisons/`.

Verified rules:

- Home/Chat and Connectors render in both Light and Dark themes.
- Incoming Call and Active Call remain neutral graphite/obsidian.
- Milo is standalone in every screen, with no circular avatar frame, orb, pill, or badge.
- Bottom navigation is exactly three tabs: Home, Call, Connectors.
- Settings opens from the top-left frosted hamburger control and keeps the Sarvam key server-side.
- Connected connectors use quiet monochrome `✓ Connected` labels; there are no green/red status pills or dots.
- Only permitted saturated controls remain: the blue user chat bubble and native call Accept/End buttons.
- Glass surfaces use blur, saturation, hairline borders, and restrained neutral shadows without colored glow.
- Browser/PWA calling uses Web Audio, the incoming-call overlay, the live call screen, and `/ws/call`; there are no telephony/cellular APIs.

Known intentional difference: reference frames include the physical iPhone bezel because they were presentation PNGs; built screenshots show the actual web app viewport. Layout, spacing, visual hierarchy, copy, themes, and controls were matched against the screen interiors.
