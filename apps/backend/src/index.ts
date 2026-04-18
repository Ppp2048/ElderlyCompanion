import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { ConversationOrchestrator } from './modules/conversation/conversationOrchestrator.js';
import { CaregiverEscalationService } from './modules/escalation/caregiverEscalationService.js';
import { MemoryService } from './modules/memory/memoryService.js';
import { conversationRoutes } from './routes/conversationRoutes.js';
import { ElevenLabsVoiceProvider } from './services/voice/ElevenLabsVoiceProvider.js';
import { MockVoiceProvider } from './services/voice/MockVoiceProvider.js';

const app = express();
app.use(cors());
app.use(express.json());

const memoryService = new MemoryService();
const voiceProvider =
  env.elevenLabsAgentApi && env.elevenLabsAgentApi !== '<ADD_YOUR_AGENT_API_HERE>'
    ? new ElevenLabsVoiceProvider(env.elevenLabsAgentApi)
    : new MockVoiceProvider();

const orchestrator = new ConversationOrchestrator(
  memoryService,
  voiceProvider,
  new CaregiverEscalationService()
);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, provider: voiceProvider.constructor.name });
});

app.use('/api/conversation', conversationRoutes(orchestrator));

app.listen(env.port, () => {
  console.log(`Elderly Companion backend listening on http://localhost:${env.port}`);
});
