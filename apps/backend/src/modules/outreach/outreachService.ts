import type { RiskLabel } from '@elderly-companion/shared/types';

export function decideOutreach(riskLabel: RiskLabel) {
  if (riskLabel === 'HIGH') {
    return { action: 'INITIATE_CHECK_IN', delayMinutes: 0 };
  }

  if (riskLabel === 'MEDIUM') {
    return { action: 'SCHEDULE_GENTLE_CHECK_IN', delayMinutes: 45 };
  }

  return { action: 'NONE', delayMinutes: 0 };
}
