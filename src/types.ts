export type ProjectStatus = "On track" | "Overdue" | "Delayed" | "Completed";

export type DesignPhase = string;

/** A user-configurable project stage. `progress` is the percentage a project's
 *  progress bar jumps to when it's set to this phase; `null` means selecting
 *  this phase leaves progress untouched (e.g. a terminal "Launched" stage). */
export interface PhaseDefinition {
  name: string;
  progress: number | null;
}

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

/** Kinds of workspace-wide resources tracked independently of any single project. */
export type ResourceType = "PRD" | "Document" | "Link" | "File" | "Other";

/** A workspace-level PRD, document, link, or file, optionally tied to a project,
 *  kept alongside the roadmap so important references live in one place. */
export interface Resource {
  id: string;
  title: string;
  type: ResourceType;
  url: string;
  projectId: string | null;
  createdAt: string;
}

/** A manually-entered roadmap entry — a milestone or phase of work with its own
 *  timeframe and status, optionally linked to a project. The roadmap is filled in
 *  by hand rather than auto-derived from every project's dates. */
export interface RoadmapItem {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  projectId: string | null;
}

/** A reusable text block — a canned email opener, agenda template, boilerplate
 *  spec section, canned stakeholder response, saved query, etc. — that can be
 *  copied to the clipboard with one click. */
export interface Snippet {
  id: string;
  label: string;
  content: string;
  /** User-defined grouping (e.g. "Links", "Messages", "Templates", "Meetings"). */
  category: string;
  pinned: boolean;
  /** Manual sort order among non-pinned (and separately among pinned) snippets. */
  order: number;
  createdAt: string;
}

/** Fixed grouping for a competitor-intel market signal. */
export type MarketSignalCategory = "Competitor" | "Market" | "Product Gap" | "Industry";

/** A manually-captured observation about the competitive landscape, industry,
 *  or product space — an analyst report, competitor announcement, customer
 *  feedback theme, or industry news item worth remembering. */
export interface MarketSignal {
  id: string;
  headline: string;
  category: MarketSignalCategory;
  summary: string;
  /** URL where this was found; empty if not applicable. */
  sourceLink: string;
  /** ISO date (yyyy-mm-dd) this signal is dated to. */
  date: string;
  createdAt: string;
}

/** Who a tracked customer/account is. Deliberately covers external clients,
 *  internal stakeholders/business units, and beta/pilot users under one model. */
export type CustomerType = "Client" | "Stakeholder" | "Beta user";

/** Fixed onboarding funnel stage. Paired with a manual 0-100 progress value
 *  so a customer's progress bar doesn't have to line up exactly with the stage. */
export type OnboardingStage = "Kickoff" | "Onboarding" | "Live" | "Adopted";

export type CustomerAskStatus = "Open" | "Done";

/** Something a customer has explicitly requested (a feature, a report, a call). */
export interface CustomerAsk {
  id: string;
  text: string;
  status: CustomerAskStatus;
  createdAt: string;
}

export type CustomerChallengeSeverity = "Low" | "Medium" | "High";
export type CustomerChallengeStatus = "Open" | "Resolved";

/** A pain point or blocker the customer is facing. */
export interface CustomerChallenge {
  id: string;
  text: string;
  severity: CustomerChallengeSeverity;
  status: CustomerChallengeStatus;
  createdAt: string;
}

/** A single freeform, dated entry in a customer's running history/timeline. */
export interface CustomerHistoryEntry {
  id: string;
  note: string;
  /** ISO date (yyyy-mm-dd) this entry is dated to. */
  date: string;
  createdAt: string;
}

/** A tracked customer, stakeholder, or beta user: their onboarding progress,
 *  asks, challenges, and history in one place. */
export interface Customer {
  id: string;
  name: string;
  type: CustomerType;
  /** PM, design lead, or CSM manually responsible for this relationship. */
  owner: string;
  contactEmail: string;
  stage: OnboardingStage;
  /** Manual 0-100 onboarding progress, independent of the stage picker. */
  progress: number;
  /** ISO date (yyyy-mm-dd) of the next renewal/check-in; empty if not applicable. */
  renewalDate: string;
  /** Optional link to an existing project this customer's work relates to. */
  projectId: string | null;
  asks: CustomerAsk[];
  challenges: CustomerChallenge[];
  history: CustomerHistoryEntry[];
  createdAt: string;
}

/** How often a stakeholder expects to be looped in. */
export type CommunicationCadence =
  | "Weekly sync"
  | "Biweekly"
  | "Monthly"
  | "Async"
  | "Ad hoc";

/** A person with a stake in a project's outcome — not necessarily a contributor —
 *  tracked so a project owner can manage the relationship, not just the work. */
export interface Stakeholder {
  id: string;
  name: string;
  role: string;
  email: string;
  cadence: CommunicationCadence;
  /** ISO date (yyyy-mm-dd) of the last time this person was updated; empty if never. */
  lastContactDate: string;
  /** Relationship context: what they care about, political considerations, etc. */
  notes: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  designLead: string;
  pmName: string;
  engineerName: string;
  phase: DesignPhase;
  /** ISO date (yyyy-mm-dd) this project started, used to draw its roadmap bar. */
  startDate: string;
  dueDate: string;
  status: ProjectStatus;
  progress: number;
  designsLive: number;
  hoursLoggedThisWeek: number;
  reviewsCompleted: number;
  reviewsPending: number;
  links: ProjectLink[];
  stakeholders: Stakeholder[];
}

/** A user-defined extra field attached to a ticket type, e.g. "Severity" on Bugs. */
export type CustomFieldType = "text" | "number" | "select";

export interface CustomFieldDef {
  id: string;
  label: string;
  fieldType: CustomFieldType;
  /** Choices for a "select" field; unused otherwise. */
  options: string[];
}

/** Which discipline a task or ticket belongs to, so cross-functional work
 *  (not just design) can be tracked and broken down separately. */
export type ContributorRole = "Design" | "PM" | "Engineering";

export interface Ticket {
  id: string;
  key: string;
  title: string;
  projectId: string;
  /** Ticket type name (e.g. "Task", "Bug", "Story"), references `DigestData.ticketTypes`. */
  type: string;
  status: TicketStatus;
  priority: Priority;
  assignee: string;
  dueDate: string;
  /** Values for the current type's custom field definitions, keyed by field id. */
  customFields: Record<string, string | number>;
  role: ContributorRole;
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
  role: ContributorRole;
}

export interface BacklogItem {
  id: string;
  title: string;
  category: BacklogCategory;
  projectId: string | null;
  notes: string;
  addedAt: string;
}

/** A delivery-trend bucket broken down by discipline, so the dashboard and
 *  reports can show what design, PM, and engineering each shipped. */
export interface DeliveryPoint {
  label: string;
  design: number;
  pm: number;
  engineering: number;
}

export interface Note {
  id: string;
  entityType: "project" | "task" | "ticket";
  entityId: string;
  text: string;
  createdAt: string;
  /** "comment" is user-written; "activity" is an auto-logged system entry
   *  (status/phase/field changes). Absent on legacy notes means "comment". */
  kind?: "comment" | "activity";
}

/** A single day's worth of tracked work — one entry per completed task,
 *  moved ticket, or logged design review. Powers the dashboard's GitHub-style
 *  activity heatmap; entries are additive and never edited, only appended. */
export interface ActivityLogEntry {
  id: string;
  /** ISO date (YYYY-MM-DD) the activity happened on. */
  date: string;
  kind: "task" | "ticket" | "review";
  /** Id of the task/ticket the activity relates to, for reference only. */
  refId: string;
  /** Discipline that did the work, so the heatmap/deliveries chart can be broken down by role. */
  role: ContributorRole;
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

export interface ProfileSocialLinks {
  linkedin: string;
  dribbble: string;
  portfolio: string;
}

export interface Profile {
  name: string;
  designation: string;
  avatarInitials: string;
  /** Optional user-uploaded photo, stored as a compact base64 data URL. */
  avatarPhoto?: string;
  links: ProfileSocialLinks;
}

export interface DigestData {
  projects: Project[];
  tickets: Ticket[];
  tasks: Task[];
  backlog: BacklogItem[];
  notes: Note[];
  meetings: Meeting[];
  connectedTrackers: TrackerId[];
  profile: Profile;
  /** Whether the first-run welcome/profile/trackers setup flow has been completed. */
  onboardingComplete: boolean;
  /** User-configurable ordered list of project stages, so teams outside design
   *  (dev, marketing, ops, etc.) can define their own workflow. */
  phases: PhaseDefinition[];
  /** User-configurable list of ticket types (e.g. "Task", "Bug", "Story"). */
  ticketTypes: string[];
  /** Custom field definitions per ticket type, keyed by type name. */
  ticketFieldDefs: Record<string, CustomFieldDef[]>;
  /** Workspace-wide PRDs, docs, links, and files, shown below the roadmap. */
  resources: Resource[];
  /** Manually-entered roadmap milestones/phases, shown as bars on the roadmap timeline. */
  roadmapItems: RoadmapItem[];
  /** Reusable text blocks (canned messages, templates, saved queries) for one-click copy. */
  snippets: Snippet[];
  /** User-configurable list of snippet categories, so people can group their own library. */
  snippetCategories: string[];
  /** Manually-captured competitor/market/industry observations, shown on the Competitor intel page. */
  marketSignals: MarketSignal[];
  /** Stock ticker symbols shown in the Competitor intel watchlist (e.g. "ADBE", "FIG"). */
  watchlistSymbols: string[];
  /** Tracked customers/accounts: onboarding progress, asks, challenges, and history. */
  customers: Customer[];
  /** Chronological log of completed tasks, moved tickets, and logged reviews,
   *  used to render the GitHub-style activity heatmap and the "Designs
   *  delivered" trend on the dashboard (see `store.deliveries`). */
  activityLog: ActivityLogEntry[];
}

export type ToastVariant = "positive" | "info" | "negative" | "notice";
