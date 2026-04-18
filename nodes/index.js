const { v4: uuidv4 } = require('uuid');
const memoryService = require('../services/memoryService');
const memoryRetrievalNode = require('./memoryRetrievalNode');
const lonelinessDetectionNode = require('./lonelinessDetectionNode');
const outreachDecisionNode = require('./outreachDecisionNode');
const contextBuilderNode = require('./contextBuilderNode');
const safetyGuardrailNode = require('./safetyGuardrailNode');
const elevenLabsNode = require('./elevenLabsNode');
const conversationLoggingNode = require('./conversationLoggingNode');
const caregiverEscalationNode = require('./caregiverEscalationNode');

/**
 * Pipeline Orchestrator
 * Chains all 8 nodes sequentially for both reactive and proactive flows
 *
 * @param {string} userId - The user ID
 * @param {string|null} userInput - User's spoken text (null for proactive triggers)
 * @param {string} userName - User's display name
 * @returns {Promise<object>} Structured workflow output
 */
async function runWorkflow(userId, userInput = null, userName = '') {
  const runId = uuidv4();
  const timestamp = new Date().toISOString();
  const isProactive = !userInput;

  console.log(`\nWorkflow Run [${runId}] | User: ${userName || userId} | Mode: ${isProactive ? 'PROACTIVE' : 'REACTIVE'}`);

  const memory = memoryRetrievalNode.execute({ userId });
  const uName = userName || memory.userProfile.name || 'friend';
  console.log(`  Node 1 (Memory): ${memory.pastConversations.length} conversations loaded`);

  const loneliness = lonelinessDetectionNode.execute({
    pastConversations: memory.pastConversations,
    lastInteractionTimestamp: memory.lastInteractionTimestamp,
    stats: memory.stats,
    reminders: memory.reminders
  });
  console.log(`  Node 2 (Loneliness): score=${loneliness.loneliness_score}, risk=${loneliness.risk_label}`);

  const decision = outreachDecisionNode.execute({
    loneliness_score: loneliness.loneliness_score,
    risk_label: loneliness.risk_label
  });
  console.log(`  Node 3 (Decision): action=${decision.action_type}`);

  const workflowStats = memoryService.recordWorkflowState(userId, {
    lonelinessScore: loneliness.loneliness_score,
    riskLabel: loneliness.risk_label,
    proactiveTriggered: isProactive,
    actionType: decision.action_type
  });

  if (isProactive && decision.action_type === 'NONE') {
    console.log(`  Proactive check: no action needed for ${uName}`);
    return {
      run_id: runId,
      timestamp,
      user_id: userId,
      action_taken: 'NONE',
      loneliness_score: loneliness.loneliness_score,
      risk_label: loneliness.risk_label,
      loneliness_factors: loneliness.factors,
      conversation_transcript: null,
      escalation_status: { escalated: false, reason: null },
      context: null
    };
  }

  const context = contextBuilderNode.execute({
    pastConversations: memory.pastConversations,
    userProfile: memory.userProfile,
    risk_label: loneliness.risk_label,
    longTermNotes: memory.longTermNotes,
    userInput,
    actionType: decision.action_type,
    lonelinessScore: loneliness.loneliness_score,
    isProactive
  });
  console.log(`  Node 4 (Context): tone=${context.tone}, goal=${context.conversation_goal}`);

  const safety = safetyGuardrailNode.execute(context);
  console.log(`  Node 5 (Safety): escalation_needed=${safety.requires_escalation}`);

  const agentResponse = await elevenLabsNode.execute({ safe_context: safety.safe_context });
  console.log(`  Node 6 (Agent): source=${agentResponse.source}`);

  const logging = conversationLoggingNode.execute({
    userId,
    userMessage: userInput,
    aiResponse: agentResponse.transcript,
    timestamp
  });
  console.log(`  Node 7 (Logging): sentiment=${logging.sentiment.score} (${logging.sentiment.label})`);

  const escalation = caregiverEscalationNode.execute({
    userId,
    userName: uName,
    distress_keywords: safety.distress_keywords,
    requires_escalation: safety.requires_escalation,
    loneliness_score: loneliness.loneliness_score,
    risk_label: loneliness.risk_label,
    noResponseCount: workflowStats.noResponseCount
  });
  console.log(`  Node 8 (Escalation): escalated=${escalation.escalated}`);

  const result = {
    run_id: runId,
    timestamp,
    user_id: userId,
    action_taken: decision.action_type,
    action_detail: {
      priority: decision.priority,
      schedule_after_minutes: decision.schedule_after_minutes,
      message: decision.message
    },
    loneliness_score: loneliness.loneliness_score,
    risk_label: loneliness.risk_label,
    loneliness_factors: loneliness.factors,
    conversation_transcript: agentResponse.transcript,
    voice_response_url: agentResponse.voice_response_url,
    sentiment: logging.sentiment,
    engagement: logging.engagement,
    escalation_status: {
      escalated: escalation.escalated,
      reason: escalation.reason,
      alert_id: escalation.alert_id
    },
    context: {
      tone: context.tone,
      goal: context.conversation_goal,
      proactive: isProactive
    }
  };

  console.log(`\nWorkflow Complete [${runId}] | Action: ${result.action_taken} | Escalated: ${escalation.escalated}\n`);
  return result;
}

module.exports = { runWorkflow };
