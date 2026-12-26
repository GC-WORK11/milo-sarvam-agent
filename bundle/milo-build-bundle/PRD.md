# MILO — Proactive Voice-Calling Personal Agent (`PRD.md`)

**Event:** Sarvam Year-End Hackathon (Dec 25 – Dec 30, 2026, 12:00 AM IST deadline)  
**Track:** *Open Initiative* or *New Year Resolution (Productivity / Anti-Procrastination)*  
**Budget:** ₹0 cash · 1,000 Sarvam AI hackathon credits · BYO API keys & free-tier cloud  
**Design Authority:** `FRONTEND.md`, `RULES.md`, and the 6 finalized PNGs in `mockups/`.

---

## 1. Product Thesis
Chatbots wait for you to open them. **Milo** is a proactive personal agent (in the 2026–2027 frontier category of OpenAI Dots, Claude Duet, Grok Bot, and Meta Muse) that **rings you like a native phone call** when a deadline is slipping, a deploy fails, or a commitment is overdue—at **₹0 cellular cost**—and executes real actions across **500+ connected tools** while floating optical Liquid Glass action cards onto your live call screen.

---

## 2. Ultra-Fast C / C++20 Voice & Media Pipeline (Sub-350ms Turn Latency)

```
[Browser Mic 48kHz]
   ▼  (Off-main-thread AudioWorklet)
[C/WASM DSP: WebRTC AEC + RNNoise (C) + Silero VAD + libopus Encoder]
   │  (Binary WS: 20ms Opus frames; <40ms local barge-in flushes playback ring buffer)
   ▼
[C++20 Media Gateway: uWebSockets + libopus + libsamplerate + Lock-Free SPSC Ring Buffers]
   ├──► [Sarvam Saaras v4 Realtime STT WS]  (GET /speech-to-text-realtime/ws, language_code=auto)
   │        └─► transcript.partial pre-warms Agent Harness & Tool Router
   ├──► [Agent Harness + BYO LLM + Dynamic Tool Router]
   │        ├─► Parallel Connectors (Composio 500+ / Firecrawl MCP / Context7 MCP) -> Card Event (0x10)
   │        └─► Streaming sentence chunks -> [Sarvam Bulbul v4-Flash TTS WS] (wss://api.sarvam.ai/text-to-speech/ws)
   └──◄ Streaming TTS audio chunks downlink (Opcode 0x02)
```

### Binary WebSocket Wire Protocol
- `0x01` (Client -> Gateway): 20ms Opus audio frame
- `0x02` (Gateway -> Client): Streaming TTS audio chunk
- `0x03` (Client -> Gateway): VAD speech_start (`0x01`) / speech_end (`0x00`)
- `0x04` (Client -> Gateway): `BARGE_IN_CANCEL` (drops buffered TTS in <5ms)
- `0x10` (Bidirectional): UTF-8 JSON (`transcript.partial`, `card.push`, `card.action`, `call.ring`, `credit.tick`)

---

## 3. Proactive Outbound Calling ($0 Cellular Cost)
1. **Commitment Ledger & Background Worker:** Upstash QStash / Cloudflare Cron evaluates `commitments` (`due_at`, `verification_tool`, `escalation_mode`) and connected app webhooks (GitHub, Vercel, Gmail, Calendar).
2. **Delivery:**
   - **Active PWA:** Transitions immediately to `03_incoming_call_dark.png` with synthesized harmonic ringtone, Vibration API, stacked context card, and `Snooze 10m` / `Message` / `Decline` / `Accept`.
   - **Background / Lock Screen:** Service Worker fires high-priority Web Push (`requireInteraction: true`) with `Answer` / `Snooze` actions deep-linking to `/call?id=<id>&autoAnswer=1`.
   - **Optional Free Fallback:** Telegram Bot ping with 1-tap deep link.

---

## 4. BYO Credentials Vault & 500+ Connectors
- **AES-256-GCM Encrypted Vault (`user_credentials`):** Users supply their own keys (never logged, never returned to client):
  - **Voice (Core):** Sarvam API Key (`SARVAM_API_KEY` — 1,000 hackathon credits; ~₹1.25–₹1.50/min with client VAD = **650+ minutes** of live calls).
  - **Reasoning LLM (BYO):** Sarvam 105B (default), OpenAI, Anthropic, Gemini, Groq, OpenRouter, or custom OpenAI-compatible endpoint.
  - **Connectors:** Composio Hobby (**100,000 free tool calls/month**, no card, 500+ OAuth apps: Gmail, Google Calendar, GitHub, Vercel, Figma, Notion, Slack, Linear, Cloudflare, GDrive) + Pipedream MCP + **Firecrawl MCP** (500 free credits) + **Context7 MCP** (free).
- **Dynamic Tool Router:** Injects only the top 6–10 relevant tools per turn so the LLM stays fast and accurate.

---

## 5. Database Schema (Supabase Postgres — Free Tier)
- `user_credentials(id, user_id, provider, encrypted_key, iv, auth_tag, created_at)`
- `commitments(id, user_id, title, due_at, verification_tool, verification_params, escalation_mode, status, next_call_at, created_at)`
- `messages(id, user_id, role, content, metadata, created_at)` — unified chat + call_log + inline card timeline
- `credit_usage(id, user_id, service, units, estimated_inr, created_at)` — live Sarvam credit meter

---

## 6. Verification Gates
1. **Latency:** Speech-end -> first `bulbul:v4-flash` audio frame < 900ms; local barge-in stop < 40ms.
2. **Proactive Ring:** 60s test commitment triggers full-screen `03_incoming_call_dark.png` + Web Push when backgrounded.
3. **Mid-Call Card:** Live call executes Composio + Context7/Firecrawl in parallel and pushes stacked optical glass card (`04_active_call_dark.png`).
4. **Pixel Audit:** Side-by-side comparison of rendered app against all 6 PNGs in `mockups/` verifying zero `RULES.md` violations.
