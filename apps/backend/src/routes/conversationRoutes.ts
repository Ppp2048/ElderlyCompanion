import { Router } from 'express';
import { ConversationOrchestrator } from '../modules/conversation/conversationOrchestrator.js';

export function conversationRoutes(orchestrator: ConversationOrchestrator) {
  const router = Router();

  router.post('/respond', async (req, res) => {
    const { userId, transcript } = req.body as { userId?: string; transcript?: string };

    if (!userId || typeof transcript !== 'string') {
      return res.status(400).json({ error: 'userId and transcript are required.' });
    }

    const result = await orchestrator.respond(userId, transcript);
    return res.json(result);
  });

  return router;
}
