const cron = require('node-cron');
const config = require('../config/default');
const { runWorkflow } = require('../nodes/index');
const authService = require('./authService');

const wsClients = new Map(); // userId -> ws
const scheduledCheckIns = new Map(); // userId -> timeout

function setWsClient(userId, ws) {
  wsClients.set(userId, ws);
}

function removeWsClient(userId) {
  wsClients.delete(userId);
}

/**
 * Proactive Conversation Trigger
 * Periodically checks all users and triggers outreach if needed
 */
function startProactiveChecks() {
  const hours = config.proactive.checkIntervalHours;
  const cronExpr = `0 */${hours} * * *`;

  cron.schedule(cronExpr, async () => {
    console.log('\nRunning proactive check for all users...');
    const users = authService.getAllUsers();

    for (const user of users) {
      try {
        const result = await runWorkflow(user.id, null, user.name);

        if (result.action_taken === 'INITIATE_CALL' && result.conversation_transcript) {
          sendProactiveMessage(user.id, {
            transcript: result.conversation_transcript,
            loneliness_score: result.loneliness_score,
            risk_label: result.risk_label,
            tone: result.context.tone
          });
        }

        if (result.action_taken === 'SCHEDULE' && result.conversation_transcript) {
          scheduleGentleCheckIn(user.id, result);
        }

        if (result.escalation_status.escalated) {
          broadcastAlert(result.escalation_status);
        }
      } catch (err) {
        console.error(`Proactive check failed for ${user.name}:`, err.message);
      }
    }
  });

  console.log(`Proactive checks scheduled every ${hours} hours`);
}

function scheduleGentleCheckIn(userId, result) {
  const existingTimeout = scheduledCheckIns.get(userId);
  if (existingTimeout) clearTimeout(existingTimeout);

  const delayMinutes = result.action_detail?.schedule_after_minutes || config.proactive.mediumRiskDelayMinutes;
  const timeout = setTimeout(() => {
    sendProactiveMessage(userId, {
      transcript: result.conversation_transcript,
      loneliness_score: result.loneliness_score,
      risk_label: result.risk_label,
      tone: result.context?.tone || 'calm',
      scheduled: true
    });
    scheduledCheckIns.delete(userId);
  }, delayMinutes * 60 * 1000);

  scheduledCheckIns.set(userId, timeout);
}

function sendProactiveMessage(userId, payload) {
  const ws = wsClients.get(userId);
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify({ type: 'proactive_message', data: payload }));
  }
}

function broadcastAlert(alert) {
  wsClients.forEach((ws) => {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'escalation_alert', data: alert }));
    }
  });
}

module.exports = { startProactiveChecks, setWsClient, removeWsClient, broadcastAlert };
