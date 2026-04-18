# 🧑‍⚕️ Elderly Companion Voice Intelligence System

A **proactive AI voice companion** for elderly individuals that maintains natural conversations, detects loneliness and distress, and escalates to caregivers when needed.

## ✨ Features

- 🗣️ **Natural Voice Conversations** — Browser-based STT/TTS with warm, slow speech
- 🧠 **Intelligent Memory** — Remembers names, preferences, health context, conversation history
- 💛 **Loneliness Detection** — Multi-factor scoring (0–1) analyzing silence, frequency, sentiment, keywords
- 🚨 **Emergency Response** — Distress keyword detection + multi-step caregiver escalation
- ⏰ **Proactive Outreach** — AI initiates conversations when loneliness detected
- 📊 **Caregiver Dashboard** — Real-time alerts, sentiment trends, reminder management

## 🏗️ Architecture

8-node agentic workflow pipeline:

```
Memory Retrieval → Loneliness Detection → Outreach Decision → Context Builder
→ Safety Guardrail → ElevenLabs Agent → Conversation Logging → Caregiver Escalation
```

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm run dev

# Open in browser
# http://localhost:3000
```

## 📝 Setup

1. Copy `.env.example` to `.env`
2. (Optional) Add your ElevenLabs Agent API URL
3. Run `npm install` and `npm run dev`
4. Sign up at `http://localhost:3000/signup`
5. Start talking to your companion!

## 🔌 ElevenLabs Integration

To connect a real ElevenLabs voice agent:

1. Create an agent at [ElevenLabs](https://elevenlabs.io)
2. Get your agent API endpoint
3. Set `ELEVENLABS_AGENT_API` in your `.env` file

Without the API, the system runs in **simulated mode** with contextual responses.

## 📁 Project Structure

```
├── server.js              # Express + WebSocket server
├── config/default.js      # Centralized configuration
├── nodes/                 # 8 workflow nodes
│   ├── index.js           # Pipeline orchestrator
│   ├── memoryRetrievalNode.js
│   ├── lonelinessDetectionNode.js
│   ├── outreachDecisionNode.js
│   ├── contextBuilderNode.js
│   ├── safetyGuardrailNode.js
│   ├── elevenLabsNode.js
│   ├── conversationLoggingNode.js
│   └── caregiverEscalationNode.js
├── services/              # Auth, memory, proactive, sentiment
├── public/                # Frontend website
│   ├── index.html         # Landing page
│   ├── login.html         # Login
│   ├── signup.html        # Registration
│   ├── companion.html     # Voice companion
│   └── dashboard.html     # Caregiver dashboard
└── memory/data/           # Persisted JSON data
```

## 📊 Workflow Output

Each interaction produces structured output:

```json
{
  "action_taken": "INITIATE_CALL",
  "loneliness_score": 0.72,
  "risk_label": "HIGH",
  "conversation_transcript": "...",
  "escalation_status": { "escalated": false }
}
```

## 🔒 Safety

- No medical diagnoses provided
- No harmful suggestions
- Multi-step escalation for emergencies
- Confirmation loops for critical actions
