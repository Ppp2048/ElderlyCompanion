const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const config = require('./config/default');
const authService = require('./services/authService');
const memoryService = require('./services/memoryService');
const { runWorkflow } = require('./nodes/index');
const { getAlerts, resolveAlert } = require('./nodes/caregiverEscalationNode');
const { startProactiveChecks, setWsClient, removeWsClient, broadcastAlert } = require('./services/proactiveService');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Auth Middleware ──────────────
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
  try {
    req.user = authService.verifyToken(header.split(' ')[1]);
    next();
  } catch (e) { res.status(401).json({ error: 'Invalid token' }); }
}

// ─── Auth Routes ──────────────
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, emergencyContact, preferredTime } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, and password required' });
    const result = await authService.signup({ name, email, password, emergencyContact, preferredTime });
    // Initialize memory profile
    memoryService.updateProfile(result.user.id, {
      name,
      preferredConversationTime: preferredTime || '',
      emergencyContact: emergencyContact || { name: '', phone: '' }
    });
    res.json(result);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    res.json(result);
  } catch (e) { res.status(401).json({ error: e.message }); }
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = authService.getUser(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// ─── Companion Routes ──────────────
app.post('/api/companion/interact', authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    const result = await runWorkflow(req.user.id, message, req.user.name);

    // Broadcast if escalation
    if (result.escalation_status.escalated) {
      broadcastAlert(result.escalation_status);
    }

    res.json(result);
  } catch (e) {
    console.error('Interact error:', e);
    res.status(500).json({ error: 'Failed to process interaction' });
  }
});

app.get('/api/companion/status/:userId', authMiddleware, (req, res) => {
  const memory = memoryService.getMemory(req.params.userId || req.user.id);
  res.json({
    lastInteraction: memory.stats.lastInteraction,
    totalInteractions: memory.stats.totalInteractions,
    avgResponseLength: memory.stats.avgResponseLength,
    reminderCount: memory.reminders.length
  });
});

// ─── Reminder Routes ──────────────
app.get('/api/reminders', authMiddleware, (req, res) => {
  res.json(memoryService.getReminders(req.user.id));
});

app.post('/api/reminders', authMiddleware, (req, res) => {
  const { type, time, repeat, message } = req.body;
  const reminder = {
    id: uuidv4(),
    type: type || 'medication',
    time,
    repeat: repeat || 'daily',
    message: message || 'Time for your reminder',
    acknowledged: false,
    createdAt: new Date().toISOString()
  };
  memoryService.addReminder(req.user.id, reminder);
  res.json(reminder);
});

app.put('/api/reminders/:id', authMiddleware, (req, res) => {
  memoryService.updateReminder(req.user.id, req.params.id, req.body);
  res.json({ success: true });
});

app.delete('/api/reminders/:id', authMiddleware, (req, res) => {
  memoryService.deleteReminder(req.user.id, req.params.id);
  res.json({ success: true });
});

// ─── Dashboard Routes ──────────────
app.get('/api/dashboard/alerts', authMiddleware, (req, res) => {
  res.json(getAlerts());
});

app.put('/api/dashboard/alerts/:id/resolve', authMiddleware, (req, res) => {
  resolveAlert(req.params.id);
  res.json({ success: true });
});

app.get('/api/dashboard/metrics', authMiddleware, (req, res) => {
  const memory = memoryService.getMemory(req.user.id);
  const convos = memory.conversations.slice(-20);
  const scores = convos.map(c => ({
    timestamp: c.timestamp,
    sentiment: c.sentiment,
    responseLength: c.engagement ? c.engagement.length : 0
  }));
  res.json({
    totalInteractions: memory.stats.totalInteractions,
    lastInteraction: memory.stats.lastInteraction,
    recentSentiments: scores,
    longTermNotes: memory.longTermNotes.slice(-10),
    profile: memory.profile
  });
});

// ─── WebSocket ──────────────
wss.on('connection', (ws, req) => {
  let userId = null;

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);

      if (msg.type === 'auth') {
        try {
          const decoded = authService.verifyToken(msg.token);
          userId = decoded.id;
          setWsClient(userId, ws);
          ws.send(JSON.stringify({ type: 'auth_success', userId }));
          console.log(`🔌 WebSocket authenticated: ${decoded.name}`);
        } catch (e) {
          ws.send(JSON.stringify({ type: 'auth_error' }));
        }
      }

      if (msg.type === 'interact' && userId) {
        runWorkflow(userId, msg.message, msg.name || '').then(result => {
          ws.send(JSON.stringify({ type: 'response', data: result }));
          if (result.escalation_status.escalated) {
            broadcastAlert(result.escalation_status);
          }
        });
      }
    } catch (e) {
      console.error('WS message error:', e.message);
    }
  });

  ws.on('close', () => {
    if (userId) removeWsClient(userId);
  });
});

// ─── Page Routes ──────────────
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/signup', (req, res) => res.sendFile(path.join(__dirname, 'public', 'signup.html')));
app.get('/companion', (req, res) => res.sendFile(path.join(__dirname, 'public', 'companion.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));

// ─── Start ──────────────
server.listen(config.server.port, () => {
  console.log(`\n🧑‍⚕️ Elderly Companion Voice Intelligence System`);
  console.log(`   Server running on http://localhost:${config.server.port}`);
  console.log(`   ElevenLabs: ${config.elevenLabs.enabled ? '✅ Connected' : '⚠️ Simulated mode'}`);
  console.log(`   Proactive checks: every ${config.proactive.checkIntervalHours}h\n`);
  startProactiveChecks();
});
