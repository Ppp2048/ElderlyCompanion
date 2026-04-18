const fs = require('fs');
const path = require('path');
const config = require('../config/default');

const DATA_DIR = path.resolve(config.memory.dataDir);

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function memoryFile(userId) { return path.join(DATA_DIR, `memory_${userId}.json`); }

function loadMemory(userId) {
  ensureDir();
  const f = memoryFile(userId);
  if (!fs.existsSync(f)) {
    return {
      userId,
      profile: { name: '', preferences: {}, healthContext: [], habits: [], preferredConversationTime: '' },
      conversations: [],
      longTermNotes: [],
      reminders: [],
      stats: {
        totalInteractions: 0,
        avgResponseLength: 0,
        lastInteraction: null,
        interactionTimestamps: [],
        noResponseCount: 0,
        proactiveCheckIns: [],
        lastRiskLabel: 'LOW',
        lastLonelinessScore: 0
      }
    };
  }
  const parsed = JSON.parse(fs.readFileSync(f, 'utf-8'));
  parsed.profile = {
    name: '',
    preferences: {},
    healthContext: [],
    habits: [],
    preferredConversationTime: '',
    ...(parsed.profile || {})
  };
  parsed.stats = {
    totalInteractions: 0,
    avgResponseLength: 0,
    lastInteraction: null,
    interactionTimestamps: [],
    noResponseCount: 0,
    proactiveCheckIns: [],
    lastRiskLabel: 'LOW',
    lastLonelinessScore: 0,
    ...(parsed.stats || {})
  };
  parsed.conversations = parsed.conversations || [];
  parsed.longTermNotes = parsed.longTermNotes || [];
  parsed.reminders = parsed.reminders || [];
  return parsed;
}

function saveMemory(userId, data) {
  ensureDir();
  fs.writeFileSync(memoryFile(userId), JSON.stringify(data, null, 2));
}

function getMemory(userId) { return loadMemory(userId); }

function updateProfile(userId, profile) {
  const mem = loadMemory(userId);
  mem.profile = { ...mem.profile, ...profile };
  saveMemory(userId, mem);
  return mem.profile;
}

function addConversation(userId, conversation) {
  const mem = loadMemory(userId);
  mem.conversations.push({
    ...conversation,
    timestamp: conversation.timestamp || new Date().toISOString()
  });
  // Keep only last N conversations in short-term
  if (mem.conversations.length > config.memory.shortTermWindow * 3) {
    // Summarize old ones into long-term notes
    const old = mem.conversations.splice(0, mem.conversations.length - config.memory.shortTermWindow);
    old.forEach(c => {
      if (c.sentiment < -0.3) {
        mem.longTermNotes.push({ note: `Negative conversation on ${c.timestamp}: "${c.userMessage?.substring(0, 80)}"`, date: c.timestamp });
      }
    });
  }
  // Update stats
  mem.stats.totalInteractions++;
  mem.stats.lastInteraction = new Date().toISOString();
  mem.stats.interactionTimestamps.push(new Date().toISOString());
  mem.stats.noResponseCount = 0;
  if (mem.stats.interactionTimestamps.length > 100) mem.stats.interactionTimestamps.shift();
  if (conversation.userMessage) {
    const len = conversation.userMessage.length;
    mem.stats.avgResponseLength = (mem.stats.avgResponseLength * (mem.stats.totalInteractions - 1) + len) / mem.stats.totalInteractions;
  }
  saveMemory(userId, mem);
}

function recordWorkflowState(userId, { lonelinessScore, riskLabel, proactiveTriggered = false, actionType = 'NONE' }) {
  const mem = loadMemory(userId);
  mem.stats.lastLonelinessScore = lonelinessScore;
  mem.stats.lastRiskLabel = riskLabel;

  if (proactiveTriggered) {
    mem.stats.proactiveCheckIns.push({
      timestamp: new Date().toISOString(),
      actionType,
      riskLabel,
      lonelinessScore
    });
    if (mem.stats.proactiveCheckIns.length > 50) mem.stats.proactiveCheckIns.shift();

    if (actionType === 'INITIATE_CALL' || actionType === 'SCHEDULE') {
      mem.stats.noResponseCount = (mem.stats.noResponseCount || 0) + 1;
    }
  }

  saveMemory(userId, mem);
  return mem.stats;
}

function getRecentConversations(userId, n) {
  const mem = loadMemory(userId);
  return mem.conversations.slice(-n);
}

function addLongTermNote(userId, note) {
  const mem = loadMemory(userId);
  mem.longTermNotes.push({ note, date: new Date().toISOString() });
  if (mem.longTermNotes.length > 50) mem.longTermNotes.shift();
  saveMemory(userId, mem);
}

function addReminder(userId, reminder) {
  const mem = loadMemory(userId);
  mem.reminders.push(reminder);
  saveMemory(userId, mem);
  return reminder;
}

function getReminders(userId) {
  return loadMemory(userId).reminders;
}

function updateReminder(userId, reminderId, updates) {
  const mem = loadMemory(userId);
  const idx = mem.reminders.findIndex(r => r.id === reminderId);
  if (idx >= 0) { mem.reminders[idx] = { ...mem.reminders[idx], ...updates }; saveMemory(userId, mem); }
}

function deleteReminder(userId, reminderId) {
  const mem = loadMemory(userId);
  mem.reminders = mem.reminders.filter(r => r.id !== reminderId);
  saveMemory(userId, mem);
}

module.exports = {
  getMemory, updateProfile, addConversation, getRecentConversations,
  addLongTermNote, addReminder, getReminders, updateReminder, deleteReminder,
  recordWorkflowState
};
