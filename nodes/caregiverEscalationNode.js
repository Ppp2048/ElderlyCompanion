const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const config = require('../config/default');

const ALERTS_FILE = path.resolve(config.memory.dataDir, 'alerts.json');

function ensureAlertStore() {
  const dir = path.dirname(ALERTS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(ALERTS_FILE)) fs.writeFileSync(ALERTS_FILE, JSON.stringify([], null, 2));
}

function loadAlerts() {
  ensureAlertStore();
  return JSON.parse(fs.readFileSync(ALERTS_FILE, 'utf-8'));
}

function saveAlerts(alerts) {
  ensureAlertStore();
  fs.writeFileSync(ALERTS_FILE, JSON.stringify(alerts, null, 2));
}

/**
 * Node 8: Caregiver Escalation
 * Triggers alerts when distress is detected
 */
function execute({ userId, userName, distress_keywords, requires_escalation, loneliness_score, risk_label, noResponseCount }) {
  let escalated = false;
  let reason = null;
  let alert = null;

  if (requires_escalation && distress_keywords && distress_keywords.length > 0) {
    reason = `Distress keywords detected: ${distress_keywords.join(', ')}`;
    escalated = true;
  }

  if (noResponseCount && noResponseCount >= config.escalation.maxPromptsBeforeEscalation) {
    reason = reason ? `${reason}; No response after ${noResponseCount} proactive prompts` : `No response after ${noResponseCount} proactive prompts`;
    escalated = true;
  }

  if (risk_label === 'HIGH' && loneliness_score >= config.loneliness.highRiskEscalationScore) {
    reason = reason ? `${reason}; Persistent high-risk loneliness` : 'Persistent high-risk loneliness';
    escalated = true;
  }

  if (escalated) {
    const alerts = loadAlerts();
    alert = {
      id: uuidv4(),
      userId,
      userName: userName || 'Unknown',
      severity: distress_keywords && distress_keywords.length > 0 ? 'CRITICAL' : 'HIGH',
      reason,
      loneliness_score,
      timestamp: new Date().toISOString(),
      resolved: false
    };
    alerts.push(alert);
    saveAlerts(alerts);
    console.log(`ESCALATION ALERT: ${reason} (User: ${userName || userId})`);
  }

  return { escalated, reason, alert_id: alert ? alert.id : null, alert };
}

function getAlerts() {
  return loadAlerts();
}

function resolveAlert(alertId) {
  const alerts = loadAlerts();
  const updated = alerts.map(alert => (
    alert.id === alertId ? { ...alert, resolved: true, resolvedAt: new Date().toISOString() } : alert
  ));
  saveAlerts(updated);
}

module.exports = { execute, getAlerts, resolveAlert };
