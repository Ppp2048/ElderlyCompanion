# Elderly Companion Voice Intelligence System

Production-style MVP scaffold for a phone-first mobile app that helps elderly users stay connected through voice conversations, reminders, proactive check-ins, and caregiver escalation.

## What This Repo Contains

- `apps/mobile`: React Native + Expo mobile app scaffold designed for Android-first elderly-friendly use.
- `apps/backend`: Node.js + TypeScript API and orchestration layer.
- `packages/shared`: shared domain models, prompts, scoring logic, reminder logic, distress detection, and offline queue behavior.
- `docs`: architecture notes, prompt specs, and implementation details.

## Product Highlights

- Voice-first companion flow with tap-to-talk and mock hands-free-ready architecture
- Large accessible mobile UI with high contrast, simple states, and one-handed use
- Local-first profile, reminders, and conversation state caching
- Loneliness / disengagement scoring with proactive outreach decisions
- Distress detection with calm urgent flow and caregiver escalation stubs
- Offline queue support with retry behavior for weak or dropped connectivity
- Voice provider abstraction with ElevenLabs custom agent placeholder integration

## Workspace Layout

```text
apps/
  mobile/
  backend/
packages/
  shared/
docs/
tests/
```

## Setup

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and fill in the credentials you actually have.
3. Install dependencies from the repo root:

```bash
npm install
```

4. Start the backend:

```bash
npm run dev:backend
```

5. Start the mobile app:

```bash
npm run dev:mobile
```

6. Use Expo Go or an Android emulator to run the app.

## MVP Scope In This Scaffold

- Onboarding with microphone and notification permission prompts
- Home screen with a primary talk button and reminder summary
- Caregiver setup flow
- Mobile conversation state orchestration
- Reminder acknowledgment flow
- Offline sync queue
- Testable shared logic for scoring, distress, reminders, and queue behavior
- Backend mock orchestration with future-ready service boundaries

## Mocked In This MVP

- Speech-to-text provider
- Text-to-speech provider
- ElevenLabs custom agent invocation
- SMS / webhook caregiver notification delivery
- Push notifications
- Long-running background outreach scheduling on-device

## Real Credentials Needed Later

- `ELEVENLABS_AGENT_API`
- `ELEVENLABS_API_KEY`
- `OPENAI_API_KEY` if you use OpenAI orchestration
- caregiver webhook or SMS provider credentials

## Repository Portability

This repo uses plain Expo, TypeScript, Express-style backend structure, shared domain modules, Markdown docs, and environment variables only. Nothing depends on a single editor workflow or agent-specific tooling.

## What Was Built

- Mobile app scaffold
- Core elderly-safe screens
- State management and service abstraction
- Memory, reminder, distress, scoring, outreach, and offline queue modules
- Backend orchestration and persistence stubs
- Prompt and architecture docs
- Shared testable core logic

## Next 10 Highest-Value Tasks

1. Install dependencies and verify the Expo and backend apps run end to end.
2. Replace mock STT with a real streaming speech input provider.
3. Replace mock TTS with ElevenLabs or another production TTS integration.
4. Connect backend orchestration to a real LLM for contextual responses.
5. Add authenticated caregiver accounts and secure escalation delivery.
6. Add push notification support for proactive check-ins and reminders.
7. Persist backend data in SQLite or Postgres instead of JSON files.
8. Add Android background task handling for reliable reminder and outreach scheduling.
9. Add analytics and safety event auditing.
10. Add integration tests for the full mobile-to-backend conversation loop.
