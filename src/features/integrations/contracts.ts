// Provider-neutral boundaries. No adapter is connected or called by these types.
export type ConnectionStatus =
  | "not_connected"
  | "ready"
  | "needs_reauthorization";
export type EmailSelection = {
  providerId: string;
  subject: string;
  sender: string;
  receivedAt: string;
  bodyText: string;
};
export interface EmailProvider {
  readSelectedMessage(
    connectionId: string,
    messageId: string,
  ): Promise<EmailSelection>;
}
export type CalendarEntry = {
  localId: string;
  title: string;
  date: string;
  externalId?: string;
};
export interface CalendarProvider {
  // First provider should support one-way creation; retries must be idempotent.
  upsertApprovedEvent(
    connectionId: string,
    event: CalendarEntry,
  ): Promise<{ externalId: string }>;
}
export type PrioritizationInput = {
  id: string;
  title: string;
  dueDate: string | null;
  state: string;
};
export type Suggestion = {
  recordId: string;
  explanation: string;
  proposedAction: string;
};
export interface AssistanceProvider {
  // Inputs are explicitly selected records, not an unrestricted database client.
  suggestActions(records: PrioritizationInput[]): Promise<Suggestion[]>;
}
export type DiscoveredOpportunity = {
  title: string;
  sourceUrl: string;
  organization: string;
  description: string;
  deadline?: string;
};
export interface DiscoveryProvider {
  search(query: {
    topic: string;
    location?: string;
  }): Promise<DiscoveredOpportunity[]>;
}
export interface ReminderDelivery {
  deliverApprovedReminder(input: {
    reminderId: string;
    recipientUserId: string;
    title: string;
  }): Promise<{ deliveryId: string }>;
}
