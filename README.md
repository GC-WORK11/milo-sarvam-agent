# Milo — proactive voice-calling personal agent

Milo is a Sarvam-powered proactive personal agent that rings like a native phone call when work is slipping, then speaks with the user inside a liquid-glass call interface. The calling layer is entirely browser/PWA-based: no cellular or telephony APIs.

This repository is the Checkpoint 2 vertical slice for the Sarvam Year-End Hackathon.

## What is working

- Pixel-directed Home/Chat, Connectors, Incoming Call, and Active Call screens in Light, Dark, and neutral Obsidian CallKit themes.
- Browser/PWA incoming-call flow with ringtone, Snooze, Message, Decline, and Accept actions.
- Live voice through Sarvam's latest TTS model when Milo answers the call.
- Sarvam Saaras speech-to-text endpoint support for short browser voice notes.
- Server-side Sarvam key handling with AES-256-GCM encryption at rest.
- Browser WebSocket voice pipeline at `/ws/call`, ready for streaming voice events.
- PWA manifest and service-worker shell caching.

## Sarvam integration

Milo uses Sarvam's public REST APIs server-side:

- `POST https://api.sarvam.ai/text-to-speech` for Milo's live voice.
- `POST https://api.sarvam.ai/speech-to-text` for short voice-note transcription.

The browser never receives or stores the Sarvam API key. Set `SARVAM_API_KEY` in the server environment or paste it once in Milo Settings; pasted keys are encrypted with AES-256-GCM before being written to local server storage.

## Run locally

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python3 -m uvicorn server:app --host 0.0.0.0 --port 8420
```

Open `http://localhost:8420`.

Optional environment setup:

```bash
export SARVAM_API_KEY="your-key-here"
export SARVAM_TTS_MODEL="server-side-model-identifier"
export SARVAM_STT_MODEL="server-side-model-identifier"
```

If the Sarvam key is absent, open Settings in the app and paste the key there. Model identifiers stay server-side through environment variables or local server data. Do not commit keys, model identifiers, or `.env` files.

## Verified Checkpoint 2 recording

Public 15-second recording with real Sarvam voice: https://milo-checkpoint2-demo-govindasince2004-6895s-projects.vercel.app/milo-checkpoint2-demo.mp4

## Demo script

1. Open Milo.
2. Tap the phone tab.
3. The proactive Incoming Call screen rings with the GitHub commitment card.
4. Tap Accept.
5. Milo speaks the opening response using Sarvam's latest TTS model.
6. The Active Call screen shows the Vercel action card and live call controls.

## Design authority

`bundle/milo-build-bundle/` contains the handoff specification, non-negotiable interface rules, frontend token specification, product requirements, and approved mockups used to build this vertical slice.
