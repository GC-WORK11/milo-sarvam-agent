# Checkpoint 2 — ready-to-paste copy

## Full name
Aman Rajput

## Project name
Milo

## Which track are you building for?
Stop Procrastinating

## What problem are you solving, and for whom?
Builders and students miss commitments because reminders sit silently inside apps they forget to open. Milo is for people who need a proactive agent that interrupts at the right moment and follows through like a real assistant.

## What are you building to solve it?
Milo is a browser/PWA voice agent that rings with a native-feeling incoming-call screen when work slips. On the call, it explains what happened, surfaces the needed action card, and speaks with the user — with zero cellular or telephony APIs.

## Which Sarvam product or model are you using?
Sarvam's latest TTS model

## What does it do in your project?
It gives Milo a natural voice. When the user accepts a proactive call, Milo speaks the commitment update aloud inside the live call screen.

## How have you connected it?
The browser sends Milo's response text to our Python server, which calls Sarvam TTS with the server-side API key and returns audio to the call screen for playback. The key is never exposed to the browser; Saaras speech-to-text support is also wired for short browser voice notes.

## Short feature description for the video
Milo receives a proactive GitHub commitment call, the user accepts, and Milo speaks live with Sarvam's latest TTS model inside the active call screen.

## X post draft
Building Milo for the Sarvam Year-End Hackathon: a proactive voice agent that does not wait inside a chat box — it rings you when your commitments slip.

First live slice: browser-native incoming call → accept → Milo speaks with Sarvam's latest TTS model. Zero telephony APIs.

@SarvamAI @SarvamForDevs #SarvamYearEndHackathon

## Even shorter X variant
Milo does not wait for you to open a chatbot. It calls you when work slips.

First Sarvam hackathon slice: proactive incoming call → accept → live Milo voice with Sarvam's latest TTS model. Zero telephony APIs.

@SarvamAI @SarvamForDevs #SarvamYearEndHackathon
