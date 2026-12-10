export type NavSection =
  | 'dashboard'
  | 'new-alert'
  | 'templates'
  | 'groups'
  | 'history'
  | 'messenger';

export type SignalType = 'red' | 'yellow' | 'blue' | 'green';

export type EmployeeStatus = 'working' | 'vacation' | 'sick' | 'business_trip';

export type DeliveryStatus = 'sent' | 'delivered' | 'read';

export type TemplateIconName =
  | 'flame'
  | 'alert-octagon'
  | 'door-open'
  | 'shield-check'
  | 'users'
  | 'file-text'
  | 'clock'
  | 'zap-off'
  | 'cloud-lightning';

export interface Employee {
  id: string;
  name: string;
  initials: string;
  position: string;
  phone: string;
  status: EmployeeStatus;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  location: string;
  employees: Employee[];
}

export interface AlertTemplate {
  id: string;
  title: string;
  signalType: SignalType;
  iconName: TemplateIconName;
  text: string;
  defaultButtons: string[];
  defaultLocation: string;
  usedCount: number;
  avgResponseSec: number;
  effectivenessPct: number;
}

export interface ExcludedEmployee {
  employeeId: string;
  employeeName: string;
  employeePosition: string;
  reason: 'vacation' | 'sick';
}

export interface AlertRecipient {
  id: string;
  name: string;
  position: string;
  status: EmployeeStatus;
}

export interface AlertResponse {
  id: string;
  employeeId: string;
  employeeName: string;
  employeePosition: string;
  buttonLabel: string;
  respondedAt: number;
  isAutoSimulated?: boolean;
}

export interface SentAlert {
  id: string;
  templateId?: string;
  title: string;
  signalType: SignalType;
  groupId: string;
  groupName: string;
  rawText: string;
  resolvedText: string;
  location: string;
  buttons: string[];
  sentAt: number;
  totalInGroup: number;
  recipients: AlertRecipient[];
  excluded: ExcludedEmployee[];
  responses: AlertResponse[];
  isActive: boolean;
  source: 'manual' | 'schedule';
}

export interface ManagerSummaryData {
  alertId: string;
  alertTitle: string;
  groupName: string;
  totalRecipients: number;
  present: { name: string; position: string; time: string }[];
  absent: { name: string; position: string; time: string }[];
  noResponse: { name: string; position: string }[];
  excluded: ExcludedEmployee[];
}

export interface MessengerMessage {
  id: string;
  kind: 'alert' | 'manager_summary';
  sentAt: number;
  alertId?: string;
  summary?: ManagerSummaryData;
}

export interface ScheduleItem {
  id: string;
  title: string;
  templateId: string;
  groupId: string;
  type: 'recurring' | 'once';
  scheduleLabel: string;
  time: string;
  enabled: boolean;
  lastRunAt?: number;
  isArrivalScenario?: boolean;
  signalType?: SignalType;
  rawText?: string;
  location?: string;
  buttons?: string[];
}

export interface AppState {
  groups: Group[];
  templates: AlertTemplate[];
  alerts: SentAlert[];
  messages: MessengerMessage[];
  schedules: ScheduleItem[];
  unreadMessengerCount: number;
}
