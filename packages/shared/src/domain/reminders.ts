import type { Reminder } from '../types';

export function acknowledgeReminder(reminder: Reminder, timestamp: string): Reminder {
  return {
    ...reminder,
    acknowledgedAt: timestamp
  };
}

export function countMissedReminders(reminders: Reminder, nowIso: string): number;
export function countMissedReminders(reminders: Reminder[], nowIso: string): number;
export function countMissedReminders(reminders: Reminder | Reminder[], nowIso: string): number {
  const list = Array.isArray(reminders) ? reminders : [reminders];
  return list.filter(
    (reminder) => !reminder.acknowledgedAt && new Date(reminder.scheduledFor).getTime() < new Date(nowIso).getTime()
  ).length;
}

export function summarizeReminders(reminders: Reminder[], nowIso: string) {
  const upcoming = reminders
    .filter((reminder) => new Date(reminder.scheduledFor).getTime() >= new Date(nowIso).getTime())
    .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime())
    .slice(0, 3);

  return {
    total: reminders.length,
    missed: countMissedReminders(reminders, nowIso),
    upcoming
  };
}
