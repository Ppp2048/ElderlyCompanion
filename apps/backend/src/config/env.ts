import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

export const env = {
  port: Number(process.env.PORT || 4000),
  elevenLabsAgentApi: process.env.ELEVENLABS_AGENT_API || '<ADD_YOUR_AGENT_API_HERE>',
  caregiverWebhookUrl: process.env.CAREGIVER_WEBHOOK_URL || '',
  persistenceMode: process.env.PERSISTENCE_MODE || 'file',
  localDataDir: process.env.LOCAL_DATA_DIR || './apps/backend/data'
};
