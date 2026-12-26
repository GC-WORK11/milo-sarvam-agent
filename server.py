import base64
import hashlib
import json
import os
import secrets
from pathlib import Path

import requests
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from starlette.applications import Starlette
from starlette.responses import JSONResponse
from starlette.routing import Mount, Route, WebSocketRoute
from starlette.staticfiles import StaticFiles

ROOT = Path(__file__).parent
DATA = ROOT / "data"
DATA.mkdir(exist_ok=True)
KEY_FILE = DATA / "sarvam_key.enc"
MASTER_FILE = DATA / "master.key"
SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech"
SARVAM_STT_URL = "https://api.sarvam.ai/speech-to-text"


def master_key() -> bytes:
    if MASTER_FILE.exists():
        return base64.urlsafe_b64decode(MASTER_FILE.read_text().strip())
    key = AESGCM.generate_key(bit_length=256)
    MASTER_FILE.write_text(base64.urlsafe_b64encode(key).decode())
    MASTER_FILE.chmod(0o600)
    return key


def save_key(api_key: str) -> None:
    aes = AESGCM(master_key())
    nonce = secrets.token_bytes(12)
    encrypted = aes.encrypt(nonce, api_key.encode(), None)
    KEY_FILE.write_bytes(nonce + encrypted)
    KEY_FILE.chmod(0o600)


def load_key() -> str | None:
    env_key = os.environ.get("SARVAM_API_KEY")
    if env_key:
        return env_key
    if not KEY_FILE.exists():
        return None
    raw = KEY_FILE.read_bytes()
    if len(raw) < 13:
        return None
    aes = AESGCM(master_key())
    try:
        return aes.decrypt(raw[:12], raw[12:], None).decode()
    except Exception:
        return None


def model_names() -> tuple[str | None, str | None]:
    try:
        saved = json.loads((DATA / "model-config.json").read_text())
    except Exception:
        saved = {}
    return (
        os.environ.get("SARVAM_TTS_MODEL") or saved.get("tts"),
        os.environ.get("SARVAM_STT_MODEL") or saved.get("stt"),
    )


async def status(request):
    return JSONResponse({"sarvamConfigured": bool(load_key())})


async def settings_key(request):
    try:
        payload = await request.json()
    except json.JSONDecodeError:
        return JSONResponse({"error": "Invalid JSON"}, status_code=400)
    api_key = str(payload.get("api_key", "")).strip()
    if len(api_key) < 12:
        return JSONResponse({"error": "Enter a valid Sarvam API key."}, status_code=400)
    save_key(api_key)
    return JSONResponse({"ok": True})


def sarvam_key_or_error():
    key = load_key()
    if not key:
        return None, JSONResponse({"error": "Add your Sarvam API key in Settings first."}, status_code=428)
    return key, None


async def tts(request):
    key, error = sarvam_key_or_error()
    if error:
        return error
    try:
        payload = await request.json()
    except json.JSONDecodeError:
        return JSONResponse({"error": "Invalid JSON"}, status_code=400)
    text = str(payload.get("text", "")).strip()[:2400]
    if not text:
        return JSONResponse({"error": "Text is required."}, status_code=400)
    tts_model, _ = model_names()
    if not tts_model:
        return JSONResponse({"error": "Voice model is not configured on the server."}, status_code=500)
    body = {
        "text": text,
        "language_code": payload.get("language_code") or "en-IN",
        "model": tts_model,
        "speaker": payload.get("speaker") or "simran_en_customer",
        "speech_sample_rate": 24000,
        "output_audio_codec": "wav",
        "pace": 1.0,
        "temperature": 0.45,
        "enable_preprocessing": True,
    }
    cache_key = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
    cache_file = DATA / "tts-cache" / f"{cache_key}.wav"
    if cache_file.exists():
        return JSONResponse({
            "audio": base64.b64encode(cache_file.read_bytes()).decode(),
            "codec": "wav",
            "cached": True,
        })
    try:
        response = requests.post(
            SARVAM_TTS_URL,
            headers={"api-subscription-key": key, "Content-Type": "application/json"},
            json=body,
            timeout=35,
        )
    except requests.RequestException:
        return JSONResponse({"error": "Sarvam voice service is unreachable."}, status_code=502)
    if response.status_code >= 400:
        try:
            detail = response.json().get("error") or response.json().get("message") or "Sarvam rejected the request."
        except Exception:
            detail = "Sarvam rejected the request."
        return JSONResponse({"error": detail}, status_code=response.status_code)
    data = response.json()
    audios = data.get("audios") or []
    if not audios:
        return JSONResponse({"error": "Sarvam returned no audio."}, status_code=502)
    try:
        audio_bytes = base64.b64decode(audios[0])
        (DATA / "last_tts.wav").write_bytes(audio_bytes)
        cache_file.parent.mkdir(exist_ok=True)
        cache_file.write_bytes(audio_bytes)
    except Exception:
        pass
    return JSONResponse({
        "audio": audios[0],
        "codec": "wav",
        "requestId": data.get("request_id"),
    })


async def stt(request):
    key, error = sarvam_key_or_error()
    if error:
        return error
    try:
        payload = await request.json()
        audio = base64.b64decode(payload.get("audio", ""))
    except Exception:
        return JSONResponse({"error": "Invalid audio payload."}, status_code=400)
    if not audio or len(audio) > 8_000_000:
        return JSONResponse({"error": "Audio is empty or too large."}, status_code=400)
    _, stt_model = model_names()
    if not stt_model:
        return JSONResponse({"error": "Speech model is not configured on the server."}, status_code=500)
    try:
        response = requests.post(
            SARVAM_STT_URL,
            headers={"api-subscription-key": key},
            files={"file": ("milo-note.webm", audio, payload.get("mime") or "audio/webm")},
            data={"model": stt_model, "mode": "transcribe"},
            timeout=35,
        )
    except requests.RequestException:
        return JSONResponse({"error": "Sarvam speech service is unreachable."}, status_code=502)
    if response.status_code >= 400:
        try:
            detail = response.json().get("error") or response.json().get("message") or "Sarvam rejected the audio."
        except Exception:
            detail = "Sarvam rejected the audio."
        return JSONResponse({"error": detail}, status_code=response.status_code)
    data = response.json()
    return JSONResponse({"transcript": data.get("transcript", "")})


async def last_audio(request):
    path = DATA / "last_tts.wav"
    if not path.exists():
        return JSONResponse({"error": "No Sarvam audio has been generated yet."}, status_code=404)
    return JSONResponse({"audio": base64.b64encode(path.read_bytes()).decode(), "codec": "wav"})


async def call_socket(websocket):
    await websocket.accept()
    await websocket.send_json({
        "type": "call.ready",
        "transport": "browser-websocket",
        "tts": "sarvam-text-to-speech",
        "stt": "sarvam-speech-to-text",
    })
    try:
        while True:
            message = await websocket.receive_json()
            kind = message.get("type")
            if kind == "call.accepted":
                await websocket.send_json({"type": "card.push", "card": "vercel-production"})
            elif kind == "ping":
                await websocket.send_json({"type": "pong"})
            else:
                await websocket.send_json({"type": "ignored"})
    except Exception:
        return


routes = [
    Route("/api/status", status),
    Route("/api/settings/sarvam-key", settings_key, methods=["POST"]),
    Route("/api/tts", tts, methods=["POST"]),
    Route("/api/stt", stt, methods=["POST"]),
    Route("/api/last-audio", last_audio),
    WebSocketRoute("/ws/call", call_socket),
    Mount("/", app=StaticFiles(directory=ROOT / "static", html=True), name="static"),
]

app = Starlette(routes=routes)
