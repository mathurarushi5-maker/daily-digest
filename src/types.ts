export type ProjectStatus = "On track" | "At risk" | "Delayed" | "Completed";

export type DesignPhase =
  | "Discovery"
  | "Wireframes"
  | "Visual design"
  | "Prototyping"
  | "Dev handoff"
  | "QA"
  | "Launched";

export type Priority = "Low" | "Medium" | "High" | "Urgent";

export type TicketStatus = "To do" | "In progress" | "In review" | "Done";

export type ReviewStatus =
  | "Not needed"
  | "Pending review"
  | "Approved"
  | "Changes requested";

export type BacklogCategory = "Design debt" | "Research" | "Idea" | "Future work";

export type LinkType = "Jira ticket" | "PRD" | "Wiki" | "Other";

export interface ProjectLink {
  id: string;
  type: LinkType;
  url: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  designLead: string;
  phase: DesignPhase;
  dueDate: string;
  status: ProjectStatus;
  progress: number;
  designsLive: number;
  hoursLoggedThisWeek: number;
  revenue: number;
  reviewsCompleted: number;
  reviewsPending: number;
  links: ProjectLink[];
}

export interface Ticket {
  id: string;
  key: string;
  title: string;
  projectId: string;
  status: TicketStatus;
  priority: Priority;
  assignee: string;
  dueDate: string;
}

export interface Task {
  id: string;
  title: string;
  projectId: string | null;
  priority: Priority;
  reviewStatus: ReviewStatus;
  completed: boolean;
  createdAt: string;
  timeSpentHours: number;
  /** ISO timestamp when a live timer was started for this task, or null if not running. */
  timerStartedAt: string | null;
  /** Optional reference link (Figma, Jira, doc, etc.) associated with this task. */
  link: string | null;
}

export interface BacklogItem {
  id: string;
  title: string;
  category: BacklogCategory;
  projectId: string | null;
  notes: string;
  addedAt: string;
}

export interface DeliveryPoint {
  label: string;
  count: number;
}

export interface Note {
  id: string;
  entityType: "project" | "task";
  entityId: string;
  text: string;
  createdAt: string;
}

export type MeetingColor = "green" | "gold" | "coral" | "purple";

export interface Meeting {
  id: string;
  title: string;
  /** ISO date (yyyy-mm-dd) the meeting falls on. */
  date: string;
  /** 24-hour "HH:mm" start time. */
  startTime: string;
  /** 24-hour "HH:mm" end time. */
  endTime: string;
  color: MeetingColor;
  projectId: string | null;
}

export type TrackerId =
  | "figma"
  | "jira"
  | "slack"
  | "notion"
  | "github"
  | "trello"
  | "miro"
  | "googleDrive";

export interface DigestData {
  projects: Project[];
  tickets: Ticket[];
  tasks: Task[];
  backlog: BacklogItem[];
  notes: Note[];
  meetings: Meeting[];
  connectedTrackers: TrackerId[];
  deliveries: {
    weekly: DeliveryPoint[];
    monthly: DeliveryPoint[];
    yearly: DeliveryPoint[];
  };
}

export type ToastVariant = "positive" | "info" | "negative" | "notice";
