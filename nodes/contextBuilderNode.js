/**
 * Node 4: Conversation Context Builder
 * Builds structured context for the voice agent
 */
function execute({ pastConversations, userProfile, risk_label, longTermNotes, userInput, actionType, lonelinessScore, isProactive }) {
  let tone = 'friendly';
  if (risk_label === 'HIGH') tone = 'concerned';
  else if (risk_label === 'MEDIUM') tone = 'calm';

  const recentTopics = pastConversations.slice(-3).map(c => {
    const msg = (c.userMessage || '').substring(0, 80).trim();
    return msg ? `"${msg}"` : null;
  }).filter(Boolean);

  const notes = (longTermNotes || []).slice(-3).map(n => n.note);
  const preferences = userProfile.preferences && Object.keys(userProfile.preferences).length
    ? JSON.stringify(userProfile.preferences)
    : null;
  const healthContext = Array.isArray(userProfile.healthContext) && userProfile.healthContext.length
    ? userProfile.healthContext.join(', ')
    : null;
  const habits = Array.isArray(userProfile.habits) && userProfile.habits.length
    ? userProfile.habits.join(', ')
    : null;

  const summaryParts = [];
  if (userProfile.name) summaryParts.push(`User name: ${userProfile.name}.`);
  if (recentTopics.length) summaryParts.push(`Recent topics: ${recentTopics.join(', ')}.`);
  if (notes.length) summaryParts.push(`Long-term notes: ${notes.join('; ')}.`);
  if (preferences) summaryParts.push(`Preferences: ${preferences}.`);
  if (healthContext) summaryParts.push(`Health context: ${healthContext}.`);
  if (habits) summaryParts.push(`Routine habits: ${habits}.`);
  if (userProfile.preferredConversationTime) {
    summaryParts.push(`Preferred conversation time: ${userProfile.preferredConversationTime}.`);
  }

  let conversation_goal = 'casual talk';
  if (risk_label === 'HIGH') conversation_goal = 'check immediate wellbeing';
  else if (risk_label === 'MEDIUM') conversation_goal = 'gentle wellbeing check';
  else if (isProactive) conversation_goal = 'friendly proactive check-in';

  if (userInput) {
    const input = userInput.toLowerCase();
    if (/(medicine|medication|pill|tablet|reminder)/.test(input)) conversation_goal = 'support reminders';
    if (/(sad|lonely|alone|tired|nobody|no one)/.test(input)) conversation_goal = 'provide emotional support';
  }

  return {
    tone,
    summary: summaryParts.join(' ') || 'New user, no prior context available.',
    conversation_goal,
    user_input: userInput || '',
    user_name: userProfile.name || 'friend',
    action_type: actionType,
    risk_label,
    loneliness_score: lonelinessScore,
    is_proactive: !!isProactive
  };
}

module.exports = { execute };
