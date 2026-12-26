const app = document.getElementById('app');
const screens = {
  home: document.getElementById('homeScreen'),
  connectors: document.getElementById('connectorsScreen'),
  incoming: document.getElementById('incomingScreen'),
  active: document.getElementById('activeScreen'),
};
const voiceStatus = document.getElementById('voiceStatus');
const voiceWave = document.getElementById('voiceWave');
const callTimer = document.getElementById('callTimer');
const settingsSheet = document.getElementById('settingsSheet');
const sheetScrim = document.getElementById('sheetScrim');
const settingsStatus = document.getElementById('settingsStatus');
let configured = false;
let timerId = null;
let callStartedAt = null;
let ringOscillator = null;
let ringGain = null;
let sharedAudioContext = null;
let currentAudio = null;
let callSocket = null;
let prefetchedMiloAudio = null;
let prefetchMiloPromise = null;
const MILO_OPENING_LINE = "Hey Aman, this is Milo. Your auth PR is still two commits behind. I can watch the branch and ring you again in ten minutes.";

const connectors = [
  ['Gmail', 'Inbox & follow-ups', true, 'gmail'],
  ['Google Calendar', 'Meetings & reminders', true, 'calendar'],
  ['GitHub', 'PRs, branches & issues', true, 'github'],
  ['Vercel', 'Deployments & rollbacks', true, 'vercel'],
  ['Figma', 'Design files & comments', false, 'figma'],
  ['Notion', 'Docs & project notes', false, 'notion'],
  ['Firecrawl', 'Live web research', false, 'firecrawl'],
];

function iconSvg(kind) {
  if (kind === 'gmail') return `<svg viewBox="0 0 32 32"><path fill="#EA4335" d="m6 9 10 8L26 9v14H6V9Z"/><path fill="#FBBC05" d="M6 9v14h3V12L6 9Z"/><path fill="#34A853" d="M26 9v14h-3V12l3-3Z"/><path fill="#C5221F" d="M6 9v3l10 8 10-8V9l-10 8L6 9Z"/></svg>`;
  if (kind === 'calendar') return `<svg viewBox="0 0 32 32"><rect x="6" y="7" width="20" height="20" rx="5" fill="#fff"/><path d="M6 12h20" stroke="#E8F0FE" stroke-width="2"/><rect x="10" y="14" width="12" height="8" rx="2" fill="#1A73E8"/><text x="16" y="20.2" text-anchor="middle" font-size="8" font-family="Arial" font-weight="700" fill="#fff">26</text><path d="M11 5v4M21 5v4" stroke="#1A73E8" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  if (kind === 'github') return `<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#111"/><path fill="#fff" d="M16 7a8.2 8.2 0 0 0-2.6 16c.4.1.5-.2.5-.4v-1.4c-2.1.4-2.6-.9-2.6-.9-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.2 1.8.8 2.3.6.1-.5.3-.8.5-1-1.7-.2-3.4-.8-3.4-3.7 0-.8.3-1.5.8-2-.1-.2-.4-.9.1-1.9 0 0 .7-.2 2.1.8a7.2 7.2 0 0 1 3.8 0c1.4-1 2.1-.8 2.1-.8.5 1 .2 1.7.1 1.9.5.5.8 1.2.8 2 0 2.9-1.8 3.5-3.4 3.7.3.2.5.7.5 1.4v2.1c0 .2.1.5.5.4A8.2 8.2 0 0 0 16 7Z"/></svg>`;
  if (kind === 'vercel') return `<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#111"/><path fill="#fff" d="m16 9 7.5 13h-15L16 9Z"/></svg>`;
  if (kind === 'figma') return `<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#151515"/><path fill="#F24E1E" d="M16 7h-3.5a3.5 3.5 0 0 0 0 7H16V7Z"/><path fill="#FF7262" d="M16 7h3.5a3.5 3.5 0 0 1 0 7H16V7Z"/><path fill="#A259FF" d="M16 14h-3.5a3.5 3.5 0 0 0 0 7H16v-7Z"/><circle cx="19.5" cy="17.5" r="3.5" fill="#1ABCFE"/><path fill="#0ACF83" d="M16 21h-3.5a3.5 3.5 0 1 0 3.5 3.5V21Z"/></svg>`;
  if (kind === 'notion') return `<svg viewBox="0 0 32 32"><rect x="6" y="6" width="20" height="20" rx="5" fill="#fff"/><rect x="6" y="6" width="20" height="20" rx="5" fill="none" stroke="#ddd"/><text x="16" y="21.5" text-anchor="middle" font-size="14" font-family="Georgia,serif" font-weight="700" fill="#111">N</text></svg>`;
  return `<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#FFF1EB"/><path fill="#FF5A1F" d="M17.7 6.5c.2 3.8-3.6 5-3.6 8.7a4.9 4.9 0 0 0 9.8 0c0-4.4-4-5.5-4-8.7-1.2.6-2.1 1.5-2.2 3.1-.4-1.2-.4-2.3 0-3.1Z"/></svg>`;
}

function renderConnectors() {
  document.getElementById('connectorList').innerHTML = connectors.map(([name, caption, connected, kind]) => `
    <div class="connector-row">
      <span class="app-icon">${iconSvg(kind)}</span>
      <span class="connector-copy"><strong>${name}</strong><small>${caption}</small></span>
      ${connected ? '<span class="connected-label">✓ Connected</span>' : '<button class="connect-pill">Connect</button>'}
    </div>`).join('');
}

function showScreen(name) {
  Object.entries(screens).forEach(([key, node]) => node.classList.toggle('active', key === name));
  app.dataset.screen = name;
  if (name !== 'active' && timerId) stopTimer();
  if (name === 'incoming') {
    startRingtone();
    prefetchMiloVoice();
  } else stopRingtone();
}

function openSettings() {
  settingsSheet.classList.add('open');
  sheetScrim.classList.add('open');
}
function closeSettings() {
  settingsSheet.classList.remove('open');
  sheetScrim.classList.remove('open');
}

function setTheme(theme) {
  app.dataset.theme = theme;
  document.getElementById('lightTheme').classList.toggle('active', theme === 'light');
  document.getElementById('darkTheme').classList.toggle('active', theme === 'dark');
}

async function refreshStatus() {
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    configured = !!data.sarvamConfigured;
    settingsStatus.textContent = configured ? '✓ Sarvam key saved' : 'Sarvam key not saved';
    voiceStatus.textContent = configured ? '' : 'Add Sarvam key in Settings';
  } catch {
    settingsStatus.textContent = 'Settings service unavailable';
  }
}

async function saveKey() {
  const input = document.getElementById('sarvamKeyInput');
  const api_key = input.value.trim();
  if (!api_key) {
    settingsStatus.textContent = 'Paste your Sarvam key first';
    return;
  }
  settingsStatus.textContent = 'Encrypting and saving…';
  const res = await fetch('/api/settings/sarvam-key', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key })
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok) {
    input.value = '';
    configured = true;
    prefetchMiloVoice();
    settingsStatus.textContent = '✓ Sarvam key saved';
    voiceStatus.textContent = '';
  } else {
    settingsStatus.textContent = data.error || 'Could not save key';
  }
}

function getAudioContext() {
  if (!sharedAudioContext) sharedAudioContext = new (window.AudioContext || window.webkitAudioContext)();
  return sharedAudioContext;
}

document.addEventListener('pointerdown', () => {
  try { getAudioContext().resume().catch(() => {}); } catch {}
}, { passive: true });

function startRingtone() {
  try {
    if (ringOscillator) return;
    if (navigator.vibrate) navigator.vibrate([180, 80, 180]);
    const ctx = getAudioContext();
    ctx.resume().catch(() => {});
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.value = 0.0001;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    const pulse = () => {
      const t = ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.035, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    };
    pulse();
    ringOscillator = { osc, ctx, interval: setInterval(pulse, 1200) };
    ringGain = gain;
  } catch {}
}

function stopRingtone() {
  if (!ringOscillator) return;
  clearInterval(ringOscillator.interval);
  try { ringOscillator.osc.stop(); } catch {}
  ringOscillator = null;
}

function startTimer() {
  callStartedAt = Date.now();
  const tick = () => {
    const total = Math.floor((Date.now() - callStartedAt) / 1000) + 84;
    const mm = String(Math.floor(total / 60)).padStart(2, '0');
    const ss = String(total % 60).padStart(2, '0');
    callTimer.textContent = `${mm}:${ss}`;
  };
  tick();
  timerId = setInterval(tick, 1000);
}
function stopTimer() { clearInterval(timerId); timerId = null; }

function prefetchMiloVoice() {
  if (!configured || prefetchedMiloAudio) return prefetchMiloPromise;
  if (!prefetchMiloPromise) {
    prefetchMiloPromise = (async () => {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: MILO_OPENING_LINE })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.audio) prefetchedMiloAudio = data.audio;
      } catch {}
    })();
  }
  return prefetchMiloPromise;
}

async function speakMilo(text) {
  if (!configured) {
    voiceStatus.textContent = 'Add Sarvam key in Settings';
    openSettings();
    return;
  }
  voiceStatus.textContent = prefetchedMiloAudio ? 'Sarvam voice ready' : 'Calling Sarvam…';
  try {
    let audioPayload = prefetchedMiloAudio;
    if (!audioPayload && prefetchMiloPromise) {
      await prefetchMiloPromise;
      audioPayload = prefetchedMiloAudio;
    }
    if (!audioPayload) {
      const res = await fetch('/api/tts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Sarvam voice failed');
      audioPayload = data.audio;
    }
    if (currentAudio) currentAudio.pause();
    prefetchedMiloAudio = null;
    prefetchMiloPromise = null;
    currentAudio = new Audio(`data:audio/wav;base64,${audioPayload}`);
    currentAudio.onplay = () => { voiceStatus.textContent = 'Sarvam voice live'; voiceWave.classList.add('speaking'); };
    currentAudio.onended = () => { voiceStatus.textContent = '✓ Sarvam voice completed'; voiceWave.classList.remove('speaking'); };
    await currentAudio.play();
  } catch (err) {
    voiceStatus.textContent = err.message || 'Sarvam voice failed';
  }
}

function acceptCall() {
  stopRingtone();
  showScreen('active');
  startTimer();
  connectCallSocket();
  speakMilo(MILO_OPENING_LINE);
}

function connectCallSocket() {
  try {
    if (callSocket) callSocket.close();
    const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
    callSocket = new WebSocket(`${protocol}://${location.host}/ws/call`);
    callSocket.onopen = () => callSocket.send(JSON.stringify({ type: 'call.accepted' }));
  } catch {}
}

function triggerIncomingCall() {
  showScreen('incoming');
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    new Notification('Milo is calling', { body: 'Auth PR still has not been pushed', icon: '/milo-mascot.png' });
  }
}

function appendUserMessage(text) {
  const wrap = document.createElement('div');
  wrap.className = 'bubble-user-wrap';
  wrap.innerHTML = `<div class="bubble user"></div><div class="delivered">Delivered</div>`;
  wrap.querySelector('.bubble').textContent = text;
  document.getElementById('thread').appendChild(wrap);
  const reply = document.createElement('div');
  reply.className = 'bubble agent';
  const ringMatch = text.match(/ring me in (\d+)/i);
  if (ringMatch) {
    const minutes = Number(ringMatch[1]);
    reply.textContent = `Got it. Watching the branch and calling in ${minutes} minute${minutes === 1 ? '' : 's'}.`;
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
    setTimeout(triggerIncomingCall, minutes * 60000);
  } else {
    reply.textContent = 'Got it. I will watch it and call if anything slips.';
  }
  setTimeout(() => document.getElementById('thread').appendChild(reply), 420);
  document.getElementById('thread').scrollTop = 99999;
}

async function recordVoiceNote() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    appendUserMessage('Voice note unavailable here.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const chunks = [];
    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
      if (!configured) { openSettings(); return; }
      const dataUrl = await new Promise(resolve => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
      const audio = String(dataUrl).split(',')[1] || '';
      const res = await fetch('/api/stt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ audio, mime: blob.type }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.transcript) appendUserMessage(data.transcript);
    };
    recorder.start();
    setTimeout(() => recorder.state !== 'inactive' && recorder.stop(), 3000);
  } catch {
    appendUserMessage('Microphone permission needed.');
  }
}

function wire() {
  renderConnectors();
  document.getElementById('settingsButton').addEventListener('click', openSettings);
  document.querySelector('.settings-button-clone').addEventListener('click', openSettings);
  document.getElementById('closeSettings').addEventListener('click', closeSettings);
  sheetScrim.addEventListener('click', closeSettings);
  document.getElementById('saveKeyButton').addEventListener('click', saveKey);
  document.getElementById('lightTheme').addEventListener('click', () => setTheme('light'));
  document.getElementById('darkTheme').addEventListener('click', () => setTheme('dark'));
  document.querySelectorAll('[data-nav="home"]').forEach(btn => btn.addEventListener('click', () => showScreen('home')));
  document.querySelectorAll('[data-nav="connectors"]').forEach(btn => btn.addEventListener('click', () => showScreen('connectors')));
  document.querySelectorAll('[data-nav="call"]').forEach(btn => btn.addEventListener('click', () => showScreen('incoming')));
  document.getElementById('voiceShortcut').addEventListener('click', () => showScreen('incoming'));
  document.getElementById('acceptButton').addEventListener('click', acceptCall);
  document.getElementById('declineButton').addEventListener('click', () => showScreen('home'));
  document.getElementById('snoozeButton').addEventListener('click', () => showScreen('home'));
  document.getElementById('messageInstead').addEventListener('click', () => showScreen('home'));
  document.getElementById('endCallButton').addEventListener('click', () => showScreen('home'));
  document.getElementById('micButton').addEventListener('click', recordVoiceNote);
  document.getElementById('composer').addEventListener('submit', event => {
    event.preventDefault();
    const input = document.getElementById('messageInput');
    if (input.value.trim()) appendUserMessage(input.value.trim());
    input.value = '';
  });
  document.querySelectorAll('.connect-pill').forEach(btn => btn.addEventListener('click', () => {
    btn.outerHTML = '<span class="connected-label">✓ Connected</span>';
  }));
  document.querySelector('.connector-card .primary-cta').addEventListener('click', event => {
    event.currentTarget.textContent = '✓ Connected';
  });
  document.querySelector('.solid-action').addEventListener('click', event => {
    const card = event.currentTarget.closest('.vercel-card');
    card.querySelector('h2').textContent = 'Rollback ready';
    card.querySelector('p').textContent = 'Nothing has changed yet. Confirm once and Milo will roll production back to #482.';
    event.currentTarget.textContent = 'Confirm rollback';
  });
}

wire();
const params = new URLSearchParams(location.search);
setTheme(params.get('theme') === 'dark' ? 'dark' : 'light');
refreshStatus();
if (['home', 'connectors', 'incoming', 'active'].includes(params.get('screen'))) {
  showScreen(params.get('screen'));
  if (params.get('screen') === 'active') startTimer();
}
if (params.get('settings') === 'open') openSettings();
const ringIn = Number(params.get('ringIn') || 0);
if (ringIn > 0) setTimeout(triggerIncomingCall, ringIn * 1000);
