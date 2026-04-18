import path from 'node:path';
import { JsonFileRepository } from '../../storage/jsonFileRepository.js';
import type { ConversationLog, Reminder, UserProfile } from '@elderly-companion/shared/types';

interface StoredUserSession {
  id: string;
  profile: UserProfile;
  reminders: Reminder[];
  conversations: ConversationLog[];
}

const repository = new JsonFileRepository<StoredUserSession>(
  path.resolve(process.cwd(), 'data', 'sessions.json')
);

export class MemoryService {
  getSession(userId: string): StoredUserSession {
    return (
      repository.list().find((item) => item.id === userId) || {
        id: userId,
        profile: {
          id: userId,
          name: 'Friend',
          preferredTimesToTalk: ['09:00'],
          notes: []
        },
        reminders: [],
        conversations: []
      }
    );
  }

  saveSession(session: StoredUserSession) {
    repository.upsert(session);
  }
}
