# Architecture Notes

## Goal

Build a mobile-first voice companion that is calm, accessible, and safe for elderly users while remaining portable and easy to extend.

## Runtime Shape

- `apps/mobile` owns the user-facing experience.
- `apps/backend` owns orchestration, memory, scoring, outreach decisions, and escalation workflows.
- `packages/shared` owns reusable domain logic and prompts.

## Mobile-First Design Decisions

- Minimal screens and large tap targets
- One-handed use first
- High-contrast, calm interface
- Local cache for reminders, profile, and recent sessions
- Offline queue for network drop resilience

## Backend Responsibilities

- Receive transcript input
- Load memory and reminders
- Compute loneliness / disengagement score
- Detect distress
- Build safe conversation context
- Decide outreach action
- Invoke voice provider abstraction
- Log conversation and escalation events

## Voice Architecture

- Mobile UI never talks directly to ElevenLabs-specific code.
- Voice integrations sit behind `VoiceProvider`.
- The backend can later swap between ElevenLabs, OpenAI realtime, Deepgram, or mocks.

## Persistence

- Mobile: AsyncStorage adapter placeholder for local-first UX
- Backend: JSON file repository placeholder with repository interfaces
- Future upgrade path: SQLite or Postgres

## Safety

- No diagnosis
- No treatment advice
- Distress flow uses 1-2 short confirmation questions
- Escalation is stubbed but isolated behind service boundaries
