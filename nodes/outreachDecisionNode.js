const config = require('../config/default');

/**
 * Node 3: Outreach Decision
 * Decides what action to take based on loneliness score
 */
function execute({ loneliness_score, risk_label }) {
  let action_type = 'NONE';
  let message = '';
  let schedule_after_minutes = null;
  let priority = 'ROUTINE';

  if (risk_label === 'HIGH') {
    action_type = 'INITIATE_CALL';
    priority = 'IMMEDIATE';
    message = 'High loneliness detected. Start an immediate wellbeing check-in conversation.';
  } else if (risk_label === 'MEDIUM') {
    action_type = 'SCHEDULE';
    priority = 'GENTLE';
    schedule_after_minutes = config.proactive.mediumRiskDelayMinutes;
    message = `Moderate loneliness detected. Schedule a gentle check-in within ${schedule_after_minutes} minutes.`;
  } else {
    action_type = 'NONE';
    message = 'User appears engaged. No proactive action needed.';
  }

  return { action_type, message, loneliness_score, risk_label, schedule_after_minutes, priority };
}

module.exports = { execute };
