// ─── Voice Companion Controller ────────────────
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

const orb = document.getElementById('voiceOrb');
const stateLabel = document.getElementById('stateLabel');
const talkBtn = document.getElementById('talkBtn');
const textInput = document.getElementById('textInput');
const sendBtn = document.getElementById('sendBtn');
const transcriptBody = document.getElementById('transcriptBody');
const transcriptPanel = document.getElementById('transcriptPanel');
const wellnessScore = document.getElementById('wellnessScore');
const lastCheckin = document.getElementById('lastCheckin');
const connectionDot = document.getElementById('connectionDot');
const connectionLabel = document.getElementById('connectionLabel');

let isListening = false;
let recognition = null;
let ws = null;

// ─── Orb State Machine ────────────────
function setOrbState(state) {
  orb.className = 'orb ' + state;
  const labels = {
    idle: 'Ready to listen',
    listening: '🎤 Listening...',
    thinking: '🧠 Processing...',
    speaking: '🔊 Speaking...',
    alert: '🚨 Alert detected!'
  };
  stateLabel.textContent = labels[state] || state;
}

// ─── Speech Recognition (STT) ────────────────
function initSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.log('Speech recognition not supported — use text input');
    return;
  }
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = 'en-US';

  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    textInput.value = text;
    stopListening();
    sendMessage(text);
  };

  recognition.onerror = (e) => {
    console.log('Speech error:', e.error);
    stopListening();
  };

  recognition.onend = () => {
    if (isListening) stopListening();
  };
}

function startListening() {
  if (!recognition) { initSpeechRecognition(); }
  if (!recognition) return;
  isListening = true;
  talkBtn.classList.add('active');
  talkBtn.textContent = '⏹';
  setOrbState('listening');
  try { recognition.start(); } catch (e) { console.log('Recognition already started'); }
}

function stopListening() {
  isListening = false;
  talkBtn.classList.remove('active');
  talkBtn.textContent = '🎤';
  setOrbState('idle');
  try { recognition.stop(); } catch (e) {}
}

// ─── Speech Synthesis (TTS) ────────────────
function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.85;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // Prefer female voice
  const voices = window.speechSynthesis.getVoices();
  const female = voices.find(v => v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Zira') || v.name.includes('Google UK English Female'));
  if (female) utterance.voice = female;

  setOrbState('speaking');
  utterance.onend = () => setOrbState('idle');
  utterance.onerror = () => setOrbState('idle');
  window.speechSynthesis.speak(utterance);
}

// Load voices
if (window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

// ─── Send Message ────────────────
async function sendMessage(text) {
  if (!text || !text.trim()) return;
  const msg = text.trim();
  textInput.value = '';

  addTranscript('user', msg);
  setOrbState('thinking');

  try {
    const res = await fetch('/api/companion/interact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ message: msg })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    const reply = data.conversation_transcript || 'I\'m here for you.';
    addTranscript('ai', reply);
    speak(reply);

    // Update status
    if (data.loneliness_score !== undefined) {
      const score = (1 - data.loneliness_score) * 100;
      wellnessScore.textContent = Math.round(score) + '%';
      wellnessScore.style.color = score > 70 ? 'var(--accent-green)' : score > 40 ? 'var(--accent-gold)' : 'var(--accent-coral)';
    }
    lastCheckin.textContent = 'Just now';

    // Check escalation
    if (data.escalation_status && data.escalation_status.escalated) {
      setOrbState('alert');
      setTimeout(() => setOrbState('idle'), 5000);
    }

    // Store last workflow output
    localStorage.setItem('lastWorkflow', JSON.stringify(data));

  } catch (err) {
    console.error('Send error:', err);
    addTranscript('ai', 'I\'m sorry, something went wrong. Please try again.');
    setOrbState('idle');
  }
}

function sendQuick(text) { sendMessage(text); }

// ─── Transcript ────────────────
function addTranscript(role, text) {
  const div = document.createElement('div');
  div.className = 'transcript-msg ' + role;
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  div.innerHTML = `<div>${text}</div><div class="msg-time">${now}</div>`;
  transcriptBody.appendChild(div);
  transcriptBody.scrollTop = transcriptBody.scrollHeight;
}

function toggleTranscript() {
  transcriptPanel.classList.toggle('open');
}

document.getElementById('transcriptToggle').addEventListener('click', toggleTranscript);

// ─── WebSocket for Proactive Messages ────────────────
function connectWS() {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${protocol}//${location.host}`);

  ws.onopen = () => {
    ws.send(JSON.stringify({ type: 'auth', token }));
    connectionDot.className = 'status-dot green';
    connectionLabel.textContent = 'Connected';
  };

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.type === 'proactive_message') {
        const text = msg.data.transcript;
        addTranscript('ai', '💛 ' + text);
        speak(text);
        setOrbState('speaking');
      }
      if (msg.type === 'escalation_alert') {
        setOrbState('alert');
        addTranscript('ai', '🚨 An alert has been sent to your caregiver.');
      }
    } catch (e) {}
  };

  ws.onclose = () => {
    connectionDot.className = 'status-dot red';
    connectionLabel.textContent = 'Reconnecting...';
    setTimeout(connectWS, 3000);
  };

  ws.onerror = () => {
    connectionDot.className = 'status-dot red';
    connectionLabel.textContent = 'Connection error';
  };
}

// ─── Event Listeners ────────────────
talkBtn.addEventListener('click', () => {
  if (isListening) stopListening();
  else startListening();
});

sendBtn.addEventListener('click', () => sendMessage(textInput.value));

textInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') sendMessage(textInput.value);
});

// ─── Init ────────────────
initSpeechRecognition();
connectWS();

// Load initial status
fetch('/api/companion/status/' + user.id, {
  headers: { 'Authorization': 'Bearer ' + token }
}).then(r => r.json()).then(data => {
  if (data.lastInteraction) {
    const ago = timeAgo(new Date(data.lastInteraction));
    lastCheckin.textContent = ago;
  }
}).catch(() => {});

function timeAgo(date) {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return 'Just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
}
