# Checkpoint 2 — ready-to-paste copy

## Full name
Aman Rajput

## Email
amrajput101@gmail.com

## Project name
Milo

## Which track are you building for?
Stop Procrastinating

## What problem are you solving, and for whom?
Builders and students miss commitments because reminders sit silently inside apps they forget to open. Milo is for people who need a proactive mobile assistant that interrupts at the right moment and follows through like a real assistant.

## What are you building to solve it?
Milo is being built as a native mobile app that rings when work slips, explains what happened, surfaces the needed action card, and speaks with the user. This Checkpoint 2 slice is a web-only preview of that mobile calling experience, with zero cellular or telephony APIs.

## Which Sarvam product or model are you using?
Sarvam's latest TTS model

## What does it do in your project?
It gives Milo a natural voice. When the user accepts a proactive call in the web preview, Milo speaks the commitment update aloud inside the live call screen.

## How have you connected it?
The browser preview sends Milo's response text to our Python server, which calls Sarvam TTS with the server-side API key and returns audio to the call screen for playback. The key is never exposed to the browser; Saaras speech-to-text support is also wired for short voice notes.

## Link to your 15-second recording of it working
https://milo-checkpoint2-demo-govindasince2004-6895s-projects.vercel.app/milo-checkpoint2-demo.mp4

## Short feature description for the video
This web-only mobile preview shows Milo receiving a proactive GitHub commitment call; the user accepts, and Milo speaks live with Sarvam's latest TTS model inside the active call screen.

## X post draft
Building Milo for the Sarvam Year-End Hackathon: a native mobile voice agent that does not wait inside a chat box — it rings you when your commitments slip.

Checkpoint 2 is a web-only preview of the mobile call flow: incoming call → accept → Milo speaks with Sarvam's latest TTS model. Zero telephony APIs.

@SarvamAI @SarvamForDevs #SarvamYearEndHackathon

## Even shorter X variant
Milo is a native mobile agent that calls you when work slips — not another chatbot waiting to be opened.

Web-only Checkpoint 2 preview: proactive incoming call → accept → live voice with Sarvam's latest TTS model. Zero telephony APIs.

@SarvamAI @SarvamForDevs #SarvamYearEndHackathon
