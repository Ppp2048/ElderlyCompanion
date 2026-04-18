# API Contracts

## `GET /api/health`

Returns:

```json
{
  "ok": true,
  "provider": "MockVoiceProvider"
}
```

## `POST /api/conversation/respond`

Request:

```json
{
  "userId": "local-user",
  "transcript": "I feel lonely today"
}
```

Response:

```json
{
  "transcript": "I feel lonely today",
  "responseText": "I wanted to check in with you...",
  "lonelinessScore": 0.74,
  "riskLabel": "HIGH",
  "reminders": [],
  "profile": {
    "id": "local-user",
    "name": "Friend",
    "preferredTimesToTalk": ["09:00"],
    "notes": []
  },
  "conversationLog": {},
  "distress": {
    "detected": false,
    "matchedKeywords": [],
    "urgency": "NONE"
  },
  "outreach": {
    "action": "INITIATE_CHECK_IN",
    "delayMinutes": 0
  },
  "escalation": {
    "escalated": false,
    "message": "No escalation needed."
  }
}
```
