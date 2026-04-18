import { acknowledgeReminder } from '@elderly-companion/shared/domain/reminders';
import type { Reminder } from '@elderly-companion/shared/types';

export class ReminderService {
  acknowledge(reminders: Reminder[], reminderId: string, timestamp: string) {
    return reminders.map((reminder) =>
      reminder.id === reminderId ? acknowledgeReminder(reminder, timestamp) : reminder
    );
  }
}
