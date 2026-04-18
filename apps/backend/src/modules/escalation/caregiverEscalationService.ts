export interface EscalationEvent {
  escalated: boolean;
  message: string;
}

export class CaregiverEscalationService {
  async escalateIfNeeded(args: {
    caregiverName?: string;
    caregiverPhone?: string;
    distressDetected: boolean;
    riskLabel: 'LOW' | 'MEDIUM' | 'HIGH';
  }): Promise<EscalationEvent> {
    if (!args.distressDetected && args.riskLabel !== 'HIGH') {
      return { escalated: false, message: 'No escalation needed.' };
    }

    // TODO: replace with SMS, webhook, or push notification provider integration.
    return {
      escalated: Boolean(args.caregiverPhone || args.caregiverName),
      message: args.caregiverPhone
        ? `Stub escalation sent to caregiver at ${args.caregiverPhone}.`
        : 'High-risk event detected, but no caregiver contact is configured.'
    };
  }
}
