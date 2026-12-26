# MILO — Build-Agent Handover & Context Manifest (`HANDOVER.md`)

## 1. Bundle Contents
```
milo-build-bundle/
├── HANDOVER.md                  # This file — build order, manifest & kickoff prompt
├── RULES.md                     # Hard non-negotiable visual, mascot, color & security gates
├── FRONTEND.md                  # Pixel-to-pixel CSS tokens, springs & 6-screen anatomy
├── PRD.md                       # End-to-end architecture, C/C++20 voice engine, Sarvam WS, BYO vault
└── mockups/
    ├── 01_home_chat_light.png   # Home / Chat (Light)
    ├── 02_home_chat_dark.png    # Home / Chat (Dark)
    ├── 03_incoming_call_dark.png# Proactive Incoming Call (Obsidian/Graphite)
    ├── 04_active_call_dark.png  # Active Call + Stacked Action Cards (Obsidian/Graphite)
    ├── 05_connectors_light.png  # 500+ Connectors (Light)
    ├── 06_connectors_dark.png   # 500+ Connectors (Dark)
    └── mascot_reference.jpg     # Canonical standalone mascot reference
```

## 2. Hackathon Context & Links (Sarvam Year-End Hackathon)
- **Deadline:** Dec 30, 2026, 12:00 AM IST (Dec 29 is the last full build day).
- **Hackathon Portal & Leaderboard:** `https://www.sarvam.ai/year-end-hackathon`
- **Hackathon Wall (Social Posts):** `https://www.sarvam.ai/year-end-hackathon/wall`
- **Daily Checkpoint 1 Form (+2 bonus pts):** `https://tally.so/r/M15ypk`
- **Sarvam Realtime STT Docs (`saaras:v4`):** `https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/realtime-streaming`
- **Sarvam Streaming TTS Docs (`bulbul:v4-flash`):** `https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/streaming-api/web-socket`
- **Social Tags for Points:** `@SarvamAI` `@SarvamForDevs` `#SarvamYearEndHackathon`

## 3. Recommended Build Order (4 Days)
1. **Scaffold & Pixel UI (Day 1):** Next.js 15 + React 19 + Tailwind v4 + Framer Motion implementing all 6 screens in `FRONTEND.md` (Light + Dark + Obsidian CallKit) + C++20 `uWebSockets` voice gateway wired to Sarvam `saaras:v4` + `bulbul:v4-flash` + C/WASM Silero VAD.
2. **BYO Vault & 500+ Connectors (Day 2):** Supabase schema, AES-256-GCM BYO key vault, Composio Tool Router, Firecrawl MCP, Context7 MCP, and live mid-call stacked Liquid Glass cards.
3. **Proactive Outbound Calling (Day 3):** Commitment ledger, QStash/Cron trigger engine, Service Worker Web Push, full-screen incoming call overlay with ringtone & snooze, and live Sarvam credit meter.
4. **Verification, Deploy & Demo (Day 4):** Run all 4 gates in `PRD.md` Section 6, audit screenshots against `mockups/*.png`, deploy to Vercel + Fly/Render, record 90s demo video, and submit on Sarvam Discord.

## 4. Copy-Paste Kickoff Prompt for Your Building Agent
> Read `RULES.md`, `FRONTEND.md`, `PRD.md`, and inspect all 7 images in `mockups/` before writing any code. Build **Milo**, the proactive voice-calling personal agent, matching the 6 finalized PNG mockups pixel-for-pixel across Light, Dark, and pure neutral graphite/obsidian CallKit surfaces. Strictly obey every prohibition in `RULES.md`: zero deep blue, zero green/red status pills or dots, standalone mascot never inside a circle/pill, natural optical Apple/Raycast liquid glass with zero fake glow, and zero AI-slop copy. Implement the C/C++20 `uWebSockets` + `libopus` + `RNNoise` voice gateway, C/WASM `AudioWorklet` (Silero VAD + <40ms barge-in), Sarvam `saaras:v4` + `bulbul:v4-flash` streaming, AES-256-GCM BYO credentials vault, Composio 500+ connectors + Firecrawl MCP + Context7 MCP, and $0-cellular Web Push proactive calling. Verify all 4 gates in `PRD.md` before finishing.
