import { SAMPLE_DATA, EMPTY_DATA, DEFAULT_PHASES, DEFAULT_TICKET_TYPES, DEFAULT_TICKET_FIELD_DEFS, DEFAULT_SNIPPET_CATEGORIES, DEFAULT_WATCHLIST_SYMBOLS } from "../data/sampleData.js";
import { getEffectiveStatus, formatDate } from "../utils/format.js";
import type {
  ActivityLogEntry,
  BacklogItem,
  ContributorRole,
  CustomFieldDef,
  CustomFieldType,
  Customer,
  CustomerAsk,
  CustomerAskStatus,
  CustomerChallenge,
  CustomerChallengeSeverity,
  CustomerChallengeStatus,
  CustomerHistoryEntry,
  CustomerType,
  DeliveryPoint,
  DigestData,
  LinkType,
  MarketSignal,
  MarketSignalCategory,
  Note,
  OnboardingStage,
  Priority,
  Profile,
  Project,
  ProjectLink,
  ProjectStatus,
  Resource,
  ResourceType,
  ReviewStatus,
  RoadmapItem,
  Snippet,
  Stakeholder,
  CommunicationCadence,
  Task,
  Ticket,
  TicketStatus,
  ToastVariant,
  TrackerId,
} from "../types.js";

const STORAGE_KEY = "daily-digest:data";

export const TRACKER_LABELS: Record<TrackerId, string> = {
  figma: "Figma",
  jira: "Jira",
  slack: "Slack",
  notion: "Notion",
  github: "GitHub",
  trello: "Trello",
  miro: "Miro",
  googleDrive: "Google Drive",
};

export interface ToastDetail {
  message: string;
  variant: ToastVariant;
}

function loadData(): DigestData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DigestData;
      if (parsed && Array.isArray(parsed.projects)) {
        if (!Array.isArray(parsed.notes)) parsed.notes = [];
        if (!Array.isArray(parsed.meetings)) parsed.meetings = [];
        if (!Array.isArray(parsed.connectedTrackers)) parsed.connectedTrackers = [];
        if (!Array.isArray(parsed.phases) || parsed.phases.length === 0) {
          parsed.phases = DEFAULT_PHASES.map((p) => ({ ...p }));
        }
        if (!Array.isArray(parsed.ticketTypes) || parsed.ticketTypes.length === 0) {
          parsed.ticketTypes = [...DEFAULT_TICKET_TYPES];
        }
        if (!parsed.ticketFieldDefs || typeof parsed.ticketFieldDefs !== "object") {
          parsed.ticketFieldDefs = Object.fromEntries(
            Object.entries(DEFAULT_TICKET_FIELD_DEFS).map(([type, defs]) => [
              type,
              defs.map((d) => ({ ...d, options: [...d.options] })),
            ])
          );
        }
        if (!parsed.profile) parsed.profile = structuredClone(EMPTY_DATA.profile);
        if (!Array.isArray(parsed.resources)) parsed.resources = [];
        if (!Array.isArray(parsed.roadmapItems)) parsed.roadmapItems = [];
        if (!Array.isArray(parsed.snippets)) parsed.snippets = [];
        if (!Array.isArray(parsed.snippetCategories) || parsed.snippetCategories.length === 0) {
          parsed.snippetCategories = [...DEFAULT_SNIPPET_CATEGORIES];
        }
        for (const snippet of parsed.snippets) {
          if (typeof snippet.category !== "string" || !snippet.category) {
            snippet.category = parsed.snippetCategories[0] ?? "";
          }
        }
        if (!Array.isArray(parsed.marketSignals)) parsed.marketSignals = [];
        if (!Array.isArray(parsed.watchlistSymbols) || parsed.watchlistSymbols.length === 0) {
          parsed.watchlistSymbols = [...DEFAULT_WATCHLIST_SYMBOLS];
        }
        if (!Array.isArray(parsed.customers)) parsed.customers = [];
        if (!Array.isArray(parsed.activityLog)) parsed.activityLog = [];
        // Role tagging predates cross-functional tracking: default anything
        // saved before this feature to "Design" (the app's original, implicit focus).
        for (const task of parsed.tasks) {
          if (task.role !== "Design" && task.role !== "PM" && task.role !== "Engineering") {
            task.role = "Design";
          }
        }
        for (const ticket of parsed.tickets) {
          if (ticket.role !== "Design" && ticket.role !== "PM" && ticket.role !== "Engineering") {
            ticket.role = "Design";
          }
        }
        for (const entry of parsed.activityLog) {
          if (entry.role !== "Design" && entry.role !== "PM" && entry.role !== "Engineering") {
            entry.role = "Design";
          }
        }
        for (const customer of parsed.customers) {
          if (!Array.isArray(customer.asks)) customer.asks = [];
          if (!Array.isArray(customer.challenges)) customer.challenges = [];
          if (!Array.isArray(customer.history)) customer.history = [];
          if (customer.projectId === undefined) customer.projectId = null;
        }
        if (typeof parsed.onboardingComplete !== "boolean") {
          // Existing saved data predates onboarding: treat as already set up.
          parsed.onboardingComplete = true;
        }
        for (const project of parsed.projects) {
          if (!Array.isArray(project.links)) project.links = [];
          if (!Array.isArray(project.stakeholders)) project.stakeholders = [];
          if (typeof project.pmName !== "string") project.pmName = "";
          if (typeof project.engineerName !== "string") project.engineerName = "";
          if (typeof project.startDate !== "string" || !project.startDate) {
            project.startDate = project.dueDate;
          }
        }
        for (const task of parsed.tasks ?? []) {
          if (task.link === undefined) task.link = null;
        }
        for (const ticket of parsed.tickets ?? []) {
          if (typeof ticket.type !== "string" || !ticket.type) {
            ticket.type = parsed.ticketTypes[0] ?? "Task";
          }
          if (!ticket.customFields || typeof ticket.customFields !== "object") {
            ticket.customFields = {};
          }
        }
        return parsed;
      }
    }
  } catch {
    // fall through to seed data
  }
  return structuredClone(EMPTY_DATA);
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Central, localStorage-backed state store for Daily Digest.
 * Components subscribe to `change` events and re-render from `store.data`.
 */
class DigestStore extends EventTarget {
  data: DigestData = loadData();

  private persist(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  private emitChange(): void {
    this.persist();
    this.dispatchEvent(new CustomEvent("change"));
  }

  toast(message: string, variant: ToastVariant = "positive"): void {
    this.dispatchEvent(
      new CustomEvent<ToastDetail>("toast", { detail: { message, variant } })
    );
  }

  // ---- Projects ----

  addProject(input: {
    name: string;
    description: string;
    designLead: string;
    pmName?: string;
    engineerName?: string;
    dueDate: string;
    startDate?: string;
    links?: { type: LinkType; url: string }[];
  }): Project {
    const firstPhase = this.data.phases[0];
    const project: Project = {
      id: makeId("proj"),
      name: input.name,
      description: input.description,
      designLead: input.designLead,
      pmName: input.pmName?.trim() ?? "",
      engineerName: input.engineerName?.trim() ?? "",
      phase: firstPhase?.name ?? "",
      startDate: input.startDate || new Date().toISOString().slice(0, 10),
      dueDate: input.dueDate,
      status: "On track",
      progress: firstPhase?.progress ?? 0,
      designsLive: 0,
      hoursLoggedThisWeek: 0,
      reviewsCompleted: 0,
      reviewsPending: 0,
      links: (input.links ?? []).map((link) => ({
        id: makeId("link"),
        type: link.type,
        url: link.url,
      })),
      stakeholders: [],
    };
    this.data.projects = [project, ...this.data.projects];
    this.emitChange();
    this.toast(`Created project "${project.name}"`, "positive");
    return project;
  }

  /** Updates the manually-filled people fields on a project (design lead, PM, engineer). */
  updateProjectPeople(
    projectId: string,
    patch: Partial<Pick<Project, "designLead" | "pmName" | "engineerName">>
  ): void {
    const project = this.data.projects.find((p) => p.id === projectId);
    if (!project) return;
    Object.assign(project, patch);
    this.emitChange();
  }

  addProjectLink(projectId: string, type: LinkType, url: string): ProjectLink | undefined {
    const project = this.data.projects.find((p) => p.id === projectId);
    if (!project || !url.trim()) return undefined;
    const link: ProjectLink = { id: makeId("link"), type, url: url.trim() };
    project.links = [...project.links, link];
    this.emitChange();
    this.toast("Link added", "positive");
    return link;
  }

  removeProjectLink(projectId: string, linkId: string): void {
    const project = this.data.projects.find((p) => p.id === projectId);
    if (!project) return;
    project.links = project.links.filter((l) => l.id !== linkId);
    this.emitChange();
  }

  // ---- Stakeholders ----

  addStakeholder(
    projectId: string,
    input: {
      name: string;
      role: string;
      email: string;
      cadence: CommunicationCadence;
      lastContactDate: string;
      notes: string;
    }
  ): Stakeholder | undefined {
    const project = this.data.projects.find((p) => p.id === projectId);
    if (!project || !input.name.trim()) return undefined;
    const stakeholder: Stakeholder = {
      id: makeId("sh"),
      name: input.name.trim(),
      role: input.role.trim(),
      email: input.email.trim(),
      cadence: input.cadence,
      lastContactDate: input.lastContactDate,
      notes: input.notes.trim(),
    };
    project.stakeholders = [...project.stakeholders, stakeholder];
    this.emitChange();
    this.toast(`Added ${stakeholder.name} as a stakeholder`, "positive");
    return stakeholder;
  }

  updateStakeholder(
    projectId: string,
    stakeholderId: string,
    patch: Partial<Omit<Stakeholder, "id">>
  ): void {
    const project = this.data.projects.find((p) => p.id === projectId);
    const stakeholder = project?.stakeholders.find((s) => s.id === stakeholderId);
    if (!project || !stakeholder) return;
    Object.assign(stakeholder, patch);
    this.emitChange();
  }

  /** Marks a stakeholder as contacted today; the quickest way to keep cadence tracking honest. */
  logStakeholderContact(projectId: string, stakeholderId: string): void {
    const today = new Date().toISOString().slice(0, 10);
    this.updateStakeholder(projectId, stakeholderId, { lastContactDate: today });
    this.toast("Logged today's contact", "positive");
  }

  removeStakeholder(projectId: string, stakeholderId: string): void {
    const project = this.data.projects.find((p) => p.id === projectId);
    if (!project) return;
    project.stakeholders = project.stakeholders.filter((s) => s.id !== stakeholderId);
    this.emitChange();
  }

  updateProjectStatus(projectId: string, status: Project["status"]): void {
    const project = this.data.projects.find((p) => p.id === projectId);
    if (!project || project.status === status) return;
    const oldStatus = project.status;
    project.status = status;
    this.logActivity("project", projectId, `Status changed from ${oldStatus} to ${status}`);
    this.emitChange();
  }

  updateProjectPhase(projectId: string, phase: Project["phase"]): void {
    const project = this.data.projects.find((p) => p.id === projectId);
    if (!project || project.phase === phase) return;
    const oldPhase = project.phase;
    project.phase = phase;
    const mappedProgress = this.data.phases.find((p) => p.name === phase)?.progress;
    if (mappedProgress !== undefined && mappedProgress !== null) {
      project.progress = mappedProgress;
    }
    this.logActivity("project", projectId, `Phase changed from ${oldPhase} to ${phase}`);
    this.emitChange();
    this.toast(`Updated phase for "${project.name}" to ${phase}`, "info");
  }

  updateProjectDates(projectId: string, patch: { startDate?: string; dueDate?: string }): void {
    const project = this.data.projects.find((p) => p.id === projectId);
    if (!project) return;
    if (patch.startDate && patch.startDate !== project.startDate) {
      project.startDate = patch.startDate;
      this.logActivity("project", projectId, `Start date changed to ${formatDate(patch.startDate)}`);
    }
    if (patch.dueDate && patch.dueDate !== project.dueDate) {
      project.dueDate = patch.dueDate;
      this.logActivity("project", projectId, `Due date changed to ${formatDate(patch.dueDate)}`);
    }
    this.emitChange();
  }

  getProject(projectId: string | null | undefined): Project | undefined {
    return this.data.projects.find((p) => p.id === projectId);
  }

  // ---- Phases ----

  addPhase(name: string): void {
    const trimmed = name.trim();
    if (!trimmed || this.data.phases.some((p) => p.name === trimmed)) return;
    this.data.phases = [...this.data.phases, { name: trimmed, progress: 50 }];
    this.emitChange();
    this.toast(`Added phase "${trimmed}"`, "positive");
  }

  renamePhase(index: number, name: string): void {
    const trimmed = name.trim();
    const phase = this.data.phases[index];
    if (!phase || !trimmed || phase.name === trimmed) return;
    const oldName = phase.name;
    phase.name = trimmed;
    for (const project of this.data.projects) {
      if (project.phase === oldName) project.phase = trimmed;
    }
    this.emitChange();
  }

  updatePhaseProgress(index: number, progress: number | null): void {
    const phase = this.data.phases[index];
    if (!phase) return;
    phase.progress = progress;
    this.emitChange();
  }

  reorderPhase(index: number, direction: -1 | 1): void {
    const target = index + direction;
    if (target < 0 || target >= this.data.phases.length) return;
    const phases = [...this.data.phases];
    [phases[index], phases[target]] = [phases[target], phases[index]];
    this.data.phases = phases;
    this.emitChange();
  }

  removePhase(index: number): void {
    const phase = this.data.phases[index];
    if (!phase || this.data.phases.length <= 1) return;
    const fallback = this.data.phases[index - 1]?.name ?? this.data.phases[index + 1]?.name ?? "";
    this.data.phases = this.data.phases.filter((_, i) => i !== index);
    for (const project of this.data.projects) {
      if (project.phase === phase.name) project.phase = fallback;
    }
    this.emitChange();
    this.toast(`Removed phase "${phase.name}"`, "info");
  }

  // ---- Jira tickets ----

  private nextTicketKey(): string {
    let max = 100;
    for (const t of this.data.tickets) {
      const match = /-(\d+)$/.exec(t.key);
      if (match) max = Math.max(max, Number(match[1]));
    }
    return `DD-${max + 1}`;
  }

  addTicket(input: {
    title: string;
    projectId: string;
    type: string;
    priority: Priority;
    assignee: string;
    dueDate: string;
    role: ContributorRole;
  }): Ticket {
    const ticket: Ticket = {
      id: makeId("t"),
      key: this.nextTicketKey(),
      title: input.title,
      projectId: input.projectId,
      type: input.type,
      status: "To do",
      priority: input.priority,
      assignee: input.assignee,
      dueDate: input.dueDate,
      customFields: {},
      role: input.role,
    };
    this.data.tickets = [ticket, ...this.data.tickets];
    this.emitChange();
    this.toast(`Created ticket ${ticket.key}`, "positive");
    return ticket;
  }

  updateTicket(
    ticketId: string,
    patch: Partial<Pick<Ticket, "title" | "projectId" | "type" | "priority" | "assignee" | "dueDate" | "role">>
  ): void {
    const ticket = this.data.tickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    if (patch.type !== undefined && patch.type !== ticket.type) {
      this.logActivity("ticket", ticketId, `Type changed from ${ticket.type} to ${patch.type}`);
      // Custom field values are specific to a type's field definitions, so
      // switching type clears them rather than carrying over mismatched data.
      ticket.customFields = {};
    }
    Object.assign(ticket, patch);
    this.emitChange();
  }

  updateTicketCustomField(ticketId: string, fieldId: string, value: string | number): void {
    const ticket = this.data.tickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    ticket.customFields = { ...ticket.customFields, [fieldId]: value };
    this.emitChange();
  }

  moveTicket(ticketId: string, status: TicketStatus): void {
    const ticket = this.data.tickets.find((t) => t.id === ticketId);
    if (!ticket || ticket.status === status) return;
    const oldStatus = ticket.status;
    ticket.status = status;
    this.logActivity("ticket", ticketId, `Status changed from ${oldStatus} to ${status}`);
    this.recordActivity("ticket", ticketId, ticket.role);
    this.emitChange();
    this.toast(`Moved ${ticket.key} to ${status}`, "info");
  }

  ticketsForProject(projectId: string): Ticket[] {
    return this.data.tickets.filter((t) => t.projectId === projectId);
  }

  // ---- Ticket types & custom fields ----

  addTicketType(name: string): void {
    const trimmed = name.trim();
    if (!trimmed || this.data.ticketTypes.includes(trimmed)) return;
    this.data.ticketTypes = [...this.data.ticketTypes, trimmed];
    this.data.ticketFieldDefs[trimmed] = [];
    this.emitChange();
    this.toast(`Added ticket type "${trimmed}"`, "positive");
  }

  renameTicketType(index: number, name: string): void {
    const trimmed = name.trim();
    const oldName = this.data.ticketTypes[index];
    if (!oldName || !trimmed || oldName === trimmed || this.data.ticketTypes.includes(trimmed)) return;
    this.data.ticketTypes = this.data.ticketTypes.map((t, i) => (i === index ? trimmed : t));
    this.data.ticketFieldDefs[trimmed] = this.data.ticketFieldDefs[oldName] ?? [];
    delete this.data.ticketFieldDefs[oldName];
    for (const ticket of this.data.tickets) {
      if (ticket.type === oldName) ticket.type = trimmed;
    }
    this.emitChange();
  }

  reorderTicketType(index: number, direction: -1 | 1): void {
    const target = index + direction;
    if (target < 0 || target >= this.data.ticketTypes.length) return;
    const types = [...this.data.ticketTypes];
    [types[index], types[target]] = [types[target], types[index]];
    this.data.ticketTypes = types;
    this.emitChange();
  }

  removeTicketType(index: number): void {
    const name = this.data.ticketTypes[index];
    if (!name || this.data.ticketTypes.length <= 1) return;
    const fallback = this.data.ticketTypes[index - 1] ?? this.data.ticketTypes[index + 1] ?? "";
    this.data.ticketTypes = this.data.ticketTypes.filter((_, i) => i !== index);
    delete this.data.ticketFieldDefs[name];
    for (const ticket of this.data.tickets) {
      if (ticket.type === name) {
        ticket.type = fallback;
        ticket.customFields = {};
      }
    }
    this.emitChange();
    this.toast(`Removed ticket type "${name}"`, "info");
  }

  addTicketField(typeName: string, label: string, fieldType: CustomFieldType): void {
    const trimmed = label.trim();
    if (!trimmed) return;
    const defs = this.data.ticketFieldDefs[typeName] ?? [];
    const field: CustomFieldDef = {
      id: makeId("field"),
      label: trimmed,
      fieldType,
      options: fieldType === "select" ? ["Option 1"] : [],
    };
    this.data.ticketFieldDefs = { ...this.data.ticketFieldDefs, [typeName]: [...defs, field] };
    this.emitChange();
  }

  updateTicketField(typeName: string, fieldId: string, patch: Partial<Omit<CustomFieldDef, "id">>): void {
    const defs = this.data.ticketFieldDefs[typeName];
    if (!defs) return;
    const field = defs.find((d) => d.id === fieldId);
    if (!field) return;
    Object.assign(field, patch);
    this.emitChange();
  }

  removeTicketField(typeName: string, fieldId: string): void {
    const defs = this.data.ticketFieldDefs[typeName];
    if (!defs) return;
    this.data.ticketFieldDefs = {
      ...this.data.ticketFieldDefs,
      [typeName]: defs.filter((d) => d.id !== fieldId),
    };
    for (const ticket of this.data.tickets) {
      if (ticket.type === typeName && fieldId in ticket.customFields) {
        const rest = { ...ticket.customFields };
        delete rest[fieldId];
        ticket.customFields = rest;
      }
    }
    this.emitChange();
  }

  // ---- Tasks ----

  addTask(input: {
    title: string;
    projectId: string | null;
    priority: Priority;
    reviewStatus: ReviewStatus;
    link?: string | null;
    role: ContributorRole;
  }): Task {
    const task: Task = {
      id: makeId("task"),
      title: input.title,
      projectId: input.projectId,
      priority: input.priority,
      reviewStatus: input.reviewStatus,
      completed: false,
      createdAt: new Date().toISOString().slice(0, 10),
      timeSpentHours: 0,
      timerStartedAt: null,
      link: input.link?.trim() || null,
      role: input.role,
    };
    this.data.tasks = [task, ...this.data.tasks];
    if (task.reviewStatus !== "Not needed") this.recordActivity("review", task.id, task.role);
    this.emitChange();
    this.toast(`Added task "${task.title}"`, "positive");
    return task;
  }

  toggleTaskComplete(taskId: string): void {
    const task = this.data.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.completed = !task.completed;
    if (task.completed) this.recordActivity("task", taskId, task.role);
    if (task.completed && task.timerStartedAt) {
      this.stopTimer(taskId);
      return;
    }
    this.emitChange();
    this.toast(
      task.completed ? `Marked "${task.title}" complete` : `Reopened "${task.title}"`,
      task.completed ? "positive" : "info"
    );
  }

  tasksForProject(projectId: string): Task[] {
    return this.data.tasks.filter((t) => t.projectId === projectId);
  }

  // ---- Task timer ----

  startTimer(taskId: string): void {
    const task = this.data.tasks.find((t) => t.id === taskId);
    if (!task || task.timerStartedAt) return;
    // Only one timer can run at a time; stop any other active timer first.
    const running = this.data.tasks.find((t) => t.timerStartedAt);
    if (running) this.stopTimer(running.id, { silent: true });
    task.timerStartedAt = new Date().toISOString();
    this.emitChange();
    this.toast(`Started timer for "${task.title}"`, "info");
  }

  stopTimer(taskId: string, options: { silent?: boolean } = {}): void {
    const task = this.data.tasks.find((t) => t.id === taskId);
    if (!task || !task.timerStartedAt) return;
    const elapsedMs = Date.now() - new Date(task.timerStartedAt).getTime();
    const elapsedHours = Math.max(0, elapsedMs / (1000 * 60 * 60));
    task.timeSpentHours = Math.round((task.timeSpentHours + elapsedHours) * 100) / 100;
    task.timerStartedAt = null;
    this.emitChange();
    if (!options.silent) {
      this.toast(`Logged ${this.formatElapsed(elapsedHours)} on "${task.title}"`, "positive");
    }
  }

  private formatElapsed(hours: number): string {
    const totalSeconds = Math.round(hours * 3600);
    if (totalSeconds < 60) return `${totalSeconds}s`;
    const totalMinutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (totalMinutes < 60) return seconds === 0 ? `${totalMinutes}m` : `${totalMinutes}m ${seconds}s`;
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }

  // ---- Resources (PRDs, docs, links, files) ----

  addResource(input: { title: string; type: ResourceType; url: string; projectId?: string | null }): Resource {
    const resource: Resource = {
      id: makeId("res"),
      title: input.title,
      type: input.type,
      url: input.url,
      projectId: input.projectId ?? null,
      createdAt: new Date().toISOString(),
    };
    this.data.resources = [resource, ...this.data.resources];
    this.emitChange();
    this.toast(`Added "${resource.title}" to resources`, "positive");
    return resource;
  }

  removeResource(resourceId: string): void {
    this.data.resources = this.data.resources.filter((r) => r.id !== resourceId);
    this.emitChange();
  }

  // ---- Roadmap (manually-entered milestones/phases) ----

  addRoadmapItem(input: {
    title: string;
    startDate: string;
    endDate: string;
    status: ProjectStatus;
    projectId?: string | null;
  }): RoadmapItem {
    const item: RoadmapItem = {
      id: makeId("road"),
      title: input.title,
      startDate: input.startDate,
      endDate: input.endDate,
      status: input.status,
      projectId: input.projectId ?? null,
    };
    this.data.roadmapItems = [...this.data.roadmapItems, item];
    this.emitChange();
    this.toast(`Added "${item.title}" to the roadmap`, "positive");
    return item;
  }

  updateRoadmapItem(
    itemId: string,
    updates: Partial<Pick<RoadmapItem, "title" | "startDate" | "endDate" | "status" | "projectId">>
  ): void {
    const item = this.data.roadmapItems.find((r) => r.id === itemId);
    if (!item) return;
    Object.assign(item, updates);
    this.emitChange();
    this.toast(`Updated "${item.title}"`, "positive");
  }

  removeRoadmapItem(itemId: string): void {
    this.data.roadmapItems = this.data.roadmapItems.filter((r) => r.id !== itemId);
    this.emitChange();
  }

  // ---- Snippets (reusable text blocks / personal clipboard manager) ----

  addSnippet(input: { label: string; content: string; category: string }): Snippet {
    const group = this.data.snippets.filter((s) => !s.pinned);
    const nextOrder = group.length ? Math.max(...group.map((s) => s.order)) + 1 : 0;
    const snippet: Snippet = {
      id: makeId("snip"),
      label: input.label,
      content: input.content,
      category: input.category,
      pinned: false,
      order: nextOrder,
      createdAt: new Date().toISOString(),
    };
    this.data.snippets = [...this.data.snippets, snippet];
    this.emitChange();
    this.toast(`Saved snippet "${snippet.label}"`, "positive");
    return snippet;
  }

  updateSnippet(snippetId: string, updates: Partial<Pick<Snippet, "label" | "content" | "category">>): void {
    const snippet = this.data.snippets.find((s) => s.id === snippetId);
    if (!snippet) return;
    Object.assign(snippet, updates);
    this.emitChange();
    this.toast(`Updated snippet "${snippet.label}"`, "positive");
  }

  removeSnippet(snippetId: string): void {
    const snippet = this.data.snippets.find((s) => s.id === snippetId);
    this.data.snippets = this.data.snippets.filter((s) => s.id !== snippetId);
    this.emitChange();
    if (snippet) this.toast(`Removed snippet "${snippet.label}"`, "notice");
  }

  togglePinSnippet(snippetId: string): void {
    const snippet = this.data.snippets.find((s) => s.id === snippetId);
    if (!snippet) return;
    snippet.pinned = !snippet.pinned;
    const group = this.data.snippets.filter((s) => s.pinned === snippet.pinned && s.id !== snippetId);
    snippet.order = group.length ? Math.max(...group.map((s) => s.order)) + 1 : 0;
    this.emitChange();
  }

  /** Reorders a snippet within its own pinned/unpinned group by moving it to
   *  sit immediately before/after another snippet in that same group. */
  reorderSnippet(draggedId: string, targetId: string): void {
    if (draggedId === targetId) return;
    const dragged = this.data.snippets.find((s) => s.id === draggedId);
    const target = this.data.snippets.find((s) => s.id === targetId);
    if (!dragged || !target || dragged.pinned !== target.pinned) return;
    const group = this.data.snippets
      .filter((s) => s.pinned === dragged.pinned)
      .sort((a, b) => a.order - b.order)
      .filter((s) => s.id !== draggedId);
    const targetIndex = group.findIndex((s) => s.id === targetId);
    group.splice(targetIndex, 0, dragged);
    group.forEach((s, index) => (s.order = index));
    this.emitChange();
  }

  /** Adds a new snippet category (e.g. via the "New category…" option in the
   *  category picker). No-ops if the trimmed name is empty or already exists. */
  addSnippetCategory(name: string): string {
    const trimmed = name.trim();
    if (!trimmed) return this.data.snippetCategories[0] ?? "";
    const existing = this.data.snippetCategories.find((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (existing) return existing;
    this.data.snippetCategories = [...this.data.snippetCategories, trimmed];
    this.emitChange();
    this.toast(`Added category "${trimmed}"`, "positive");
    return trimmed;
  }

  // ---- Competitor intel (market signals + stock watchlist) ----

  addMarketSignal(input: {
    headline: string;
    category: MarketSignalCategory;
    summary: string;
    sourceLink: string;
    date: string;
  }): MarketSignal {
    const signal: MarketSignal = {
      id: makeId("sig"),
      headline: input.headline,
      category: input.category,
      summary: input.summary,
      sourceLink: input.sourceLink,
      date: input.date,
      createdAt: new Date().toISOString(),
    };
    this.data.marketSignals = [signal, ...this.data.marketSignals];
    this.emitChange();
    this.toast(`Added signal "${signal.headline}"`, "positive");
    return signal;
  }

  updateMarketSignal(
    signalId: string,
    updates: Partial<Pick<MarketSignal, "headline" | "category" | "summary" | "sourceLink" | "date">>
  ): void {
    const signal = this.data.marketSignals.find((s) => s.id === signalId);
    if (!signal) return;
    Object.assign(signal, updates);
    this.emitChange();
    this.toast(`Updated "${signal.headline}"`, "positive");
  }

  removeMarketSignal(signalId: string): void {
    const signal = this.data.marketSignals.find((s) => s.id === signalId);
    this.data.marketSignals = this.data.marketSignals.filter((s) => s.id !== signalId);
    this.emitChange();
    if (signal) this.toast(`Removed "${signal.headline}"`, "notice");
  }

  /** Adds a ticker symbol to the Competitor intel stock watchlist. No-ops on
   *  blank input or an already-tracked symbol. */
  addWatchlistSymbol(symbol: string): void {
    const trimmed = symbol.trim().toUpperCase();
    if (!trimmed) return;
    if (this.data.watchlistSymbols.includes(trimmed)) return;
    this.data.watchlistSymbols = [...this.data.watchlistSymbols, trimmed];
    this.emitChange();
    this.toast(`Added ${trimmed} to watchlist`, "positive");
  }

  removeWatchlistSymbol(symbol: string): void {
    this.data.watchlistSymbols = this.data.watchlistSymbols.filter((s) => s !== symbol);
    this.emitChange();
  }

  // ---- Customers ----

  addCustomer(input: {
    name: string;
    type: CustomerType;
    owner: string;
    contactEmail?: string;
    stage?: OnboardingStage;
    progress?: number;
    renewalDate?: string;
    projectId?: string | null;
  }): Customer {
    const customer: Customer = {
      id: makeId("cust"),
      name: input.name,
      type: input.type,
      owner: input.owner,
      contactEmail: input.contactEmail ?? "",
      stage: input.stage ?? "Kickoff",
      progress: input.progress ?? 0,
      renewalDate: input.renewalDate ?? "",
      projectId: input.projectId ?? null,
      asks: [],
      challenges: [],
      history: [],
      createdAt: new Date().toISOString(),
    };
    this.data.customers = [customer, ...this.data.customers];
    this.emitChange();
    this.toast(`Added customer "${customer.name}"`, "positive");
    return customer;
  }

  updateCustomer(
    customerId: string,
    updates: Partial<
      Pick<
        Customer,
        "name" | "type" | "owner" | "contactEmail" | "stage" | "progress" | "renewalDate" | "projectId"
      >
    >
  ): void {
    const customer = this.data.customers.find((c) => c.id === customerId);
    if (!customer) return;
    Object.assign(customer, updates);
    this.emitChange();
    this.toast(`Updated "${customer.name}"`, "positive");
  }

  removeCustomer(customerId: string): void {
    const customer = this.data.customers.find((c) => c.id === customerId);
    this.data.customers = this.data.customers.filter((c) => c.id !== customerId);
    this.emitChange();
    if (customer) this.toast(`Removed "${customer.name}"`, "notice");
  }

  addCustomerAsk(customerId: string, text: string): void {
    const customer = this.data.customers.find((c) => c.id === customerId);
    if (!customer || !text.trim()) return;
    const ask: CustomerAsk = {
      id: makeId("ask"),
      text: text.trim(),
      status: "Open",
      createdAt: new Date().toISOString(),
    };
    customer.asks = [ask, ...customer.asks];
    this.emitChange();
  }

  updateCustomerAskStatus(customerId: string, askId: string, status: CustomerAskStatus): void {
    const customer = this.data.customers.find((c) => c.id === customerId);
    const ask = customer?.asks.find((a) => a.id === askId);
    if (!ask) return;
    ask.status = status;
    this.emitChange();
  }

  removeCustomerAsk(customerId: string, askId: string): void {
    const customer = this.data.customers.find((c) => c.id === customerId);
    if (!customer) return;
    customer.asks = customer.asks.filter((a) => a.id !== askId);
    this.emitChange();
  }

  addCustomerChallenge(customerId: string, text: string, severity: CustomerChallengeSeverity): void {
    const customer = this.data.customers.find((c) => c.id === customerId);
    if (!customer || !text.trim()) return;
    const challenge: CustomerChallenge = {
      id: makeId("chg"),
      text: text.trim(),
      severity,
      status: "Open",
      createdAt: new Date().toISOString(),
    };
    customer.challenges = [challenge, ...customer.challenges];
    this.emitChange();
  }

  updateCustomerChallengeStatus(customerId: string, challengeId: string, status: CustomerChallengeStatus): void {
    const customer = this.data.customers.find((c) => c.id === customerId);
    const challenge = customer?.challenges.find((c) => c.id === challengeId);
    if (!challenge) return;
    challenge.status = status;
    this.emitChange();
  }

  removeCustomerChallenge(customerId: string, challengeId: string): void {
    const customer = this.data.customers.find((c) => c.id === customerId);
    if (!customer) return;
    customer.challenges = customer.challenges.filter((c) => c.id !== challengeId);
    this.emitChange();
  }

  addCustomerHistoryEntry(customerId: string, note: string, date: string): void {
    const customer = this.data.customers.find((c) => c.id === customerId);
    if (!customer || !note.trim()) return;
    const entry: CustomerHistoryEntry = {
      id: makeId("hist"),
      note: note.trim(),
      date,
      createdAt: new Date().toISOString(),
    };
    customer.history = [entry, ...customer.history];
    this.emitChange();
  }

  removeCustomerHistoryEntry(customerId: string, entryId: string): void {
    const customer = this.data.customers.find((c) => c.id === customerId);
    if (!customer) return;
    customer.history = customer.history.filter((h) => h.id !== entryId);
    this.emitChange();
  }

  // ---- Notes & activity ----

  addNote(entityType: Note["entityType"], entityId: string, text: string): Note {
    const note: Note = {
      id: makeId("note"),
      entityType,
      entityId,
      text,
      createdAt: new Date().toISOString(),
      kind: "comment",
    };
    this.data.notes = [note, ...this.data.notes];
    this.emitChange();
    this.toast("Comment added", "positive");
    return note;
  }

  /** Records an auto-generated activity entry (status/phase/field changes, etc.)
   *  alongside user comments. Does not persist or toast on its own; the caller
   *  is expected to call `emitChange()` once for the whole mutation. */
  private logActivity(entityType: Note["entityType"], entityId: string, text: string): void {
    const entry: Note = {
      id: makeId("note"),
      entityType,
      entityId,
      text,
      createdAt: new Date().toISOString(),
      kind: "activity",
    };
    this.data.notes = [entry, ...this.data.notes];
  }

  /** Appends an entry to the activity log that backs the dashboard's
   *  contribution heatmap, and prunes entries older than a year. Does not
   *  persist/emit on its own; the caller's mutation already does so. */
  private recordActivity(kind: ActivityLogEntry["kind"], refId: string, role: ContributorRole): void {
    const entry: ActivityLogEntry = {
      id: makeId("activity"),
      date: new Date().toISOString().slice(0, 10),
      kind,
      refId,
      role,
    };
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 371);
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    this.data.activityLog = [...this.data.activityLog.filter((e) => e.date >= cutoffIso), entry];
  }

  removeNote(noteId: string): void {
    this.data.notes = this.data.notes.filter((n) => n.id !== noteId);
    this.emitChange();
  }

  notesFor(entityType: Note["entityType"], entityId: string): Note[] {
    return this.data.notes
      .filter((n) => n.entityType === entityType && n.entityId === entityId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  // ---- Backlog ----

  addBacklogItem(input: {
    title: string;
    category: BacklogItem["category"];
    projectId: string | null;
    notes: string;
  }): BacklogItem {
    const item: BacklogItem = {
      id: makeId("bl"),
      title: input.title,
      category: input.category,
      projectId: input.projectId,
      notes: input.notes,
      addedAt: new Date().toISOString().slice(0, 10),
    };
    this.data.backlog = [item, ...this.data.backlog];
    this.emitChange();
    this.toast(`Added "${item.title}" to backlog`, "positive");
    return item;
  }

  promoteBacklogItem(itemId: string): void {
    const item = this.data.backlog.find((b) => b.id === itemId);
    if (!item) return;
    this.data.backlog = this.data.backlog.filter((b) => b.id !== itemId);
    const task: Task = {
      id: makeId("task"),
      title: item.title,
      projectId: item.projectId,
      priority: "Medium",
      reviewStatus: "Not needed",
      completed: false,
      createdAt: new Date().toISOString().slice(0, 10),
      timeSpentHours: 0,
      timerStartedAt: null,
      link: null,
      role: "Design",
    };
    this.data.tasks = [task, ...this.data.tasks];
    this.emitChange();
    this.toast(`Moved "${item.title}" to tasks`, "positive");
  }

  removeBacklogItem(itemId: string): void {
    const item = this.data.backlog.find((b) => b.id === itemId);
    this.data.backlog = this.data.backlog.filter((b) => b.id !== itemId);
    this.emitChange();
    if (item) this.toast(`Removed "${item.title}" from backlog`, "notice");
  }

  // ---- Trackers ----

  toggleTracker(id: TrackerId): void {
    const connected = this.data.connectedTrackers.includes(id);
    this.data.connectedTrackers = connected
      ? this.data.connectedTrackers.filter((t) => t !== id)
      : [...this.data.connectedTrackers, id];
    this.emitChange();
    this.toast(
      connected ? `Disconnected ${TRACKER_LABELS[id]}` : `Connected ${TRACKER_LABELS[id]}`,
      connected ? "notice" : "positive"
    );
  }

  // ---- Profile & onboarding ----

  updateProfile(profile: Profile, options: { silent?: boolean } = {}): void {
    this.data.profile = profile;
    this.emitChange();
    if (!options.silent) this.toast("Profile updated", "positive");
  }

  /** Completes first-run setup: saves the profile, sets connected trackers, and unlocks the app. */
  completeOnboarding(profile: Profile, connectedTrackers: TrackerId[]): void {
    this.data.profile = profile;
    this.data.connectedTrackers = connectedTrackers;
    this.data.onboardingComplete = true;
    this.emitChange();
    this.toast(`Welcome, ${profile.name.split(" ")[0] || "there"}! Your workspace is ready.`, "positive");
  }

  // ---- Derived / dashboard metrics ----

  /** "Designs delivered" trend, computed from completed-task entries in the
   *  activity log rather than static seed numbers, so it reflects real usage.
   *  Broken down per contributor role (Design/PM/Engineering). */
  get deliveries(): { weekly: DeliveryPoint[]; monthly: DeliveryPoint[]; yearly: DeliveryPoint[] } {
    const completed = this.data.activityLog.filter((e) => e.kind === "task");
    const byRole = (entries: typeof completed) => ({
      design: entries.filter((e) => e.role === "Design").length,
      pm: entries.filter((e) => e.role === "PM").length,
      engineering: entries.filter((e) => e.role === "Engineering").length,
    });
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekly: DeliveryPoint[] = [];
    for (let w = 3; w >= 0; w--) {
      const end = new Date(today);
      end.setDate(end.getDate() - w * 7);
      const start = new Date(end);
      start.setDate(start.getDate() - 6);
      const startIso = start.toISOString().slice(0, 10);
      const endIso = end.toISOString().slice(0, 10);
      const inRange = completed.filter((e) => e.date >= startIso && e.date <= endIso);
      weekly.push({ label: `Week ${4 - w}`, ...byRole(inRange) });
    }

    const monthly: DeliveryPoint[] = [];
    for (let m = 3; m >= 0; m--) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - m, 1);
      const label = monthDate.toLocaleDateString(undefined, { month: "short" });
      const inMonth = completed.filter((e) => {
        const parsed = new Date(`${e.date}T00:00:00`);
        return parsed.getFullYear() === monthDate.getFullYear() && parsed.getMonth() === monthDate.getMonth();
      });
      monthly.push({ label, ...byRole(inMonth) });
    }

    const yearly: DeliveryPoint[] = [];
    for (let y = 2; y >= 0; y--) {
      const year = today.getFullYear() - y;
      const inYear = completed.filter((e) => new Date(`${e.date}T00:00:00`).getFullYear() === year);
      yearly.push({ label: String(year), ...byRole(inYear) });
    }

    return { weekly, monthly, yearly };
  }

  get totalProjects(): number {
    return this.data.projects.length;
  }

  get activeProjects(): number {
    return this.data.projects.filter((p) => p.status !== "Completed").length;
  }

  get designsLiveTotal(): number {
    return this.data.projects.reduce((sum, p) => sum + p.designsLive, 0);
  }

  get hoursLoggedTotal(): number {
    return this.data.projects.reduce((sum, p) => sum + p.hoursLoggedThisWeek, 0);
  }

  get reviewsCompletedTotal(): number {
    return this.data.projects.reduce((sum, p) => sum + p.reviewsCompleted, 0);
  }

  get reviewsPendingTotal(): number {
    return this.data.projects.reduce((sum, p) => sum + p.reviewsPending, 0);
  }

  get progressBreakdown(): { completed: number; ongoing: number; atRisk: number } {
    let completed = 0;
    let ongoing = 0;
    let atRisk = 0;
    for (const p of this.data.projects) {
      const status = getEffectiveStatus(p);
      if (status === "Completed") completed += 1;
      else if (status === "Overdue" || status === "Delayed") atRisk += 1;
      else ongoing += 1;
    }
    return { completed, ongoing, atRisk };
  }

  /** The task with a live-running timer, if any. Only one timer can run at a time. */
  get runningTimerTask(): Task | null {
    return this.data.tasks.find((t) => t.timerStartedAt) ?? null;
  }

  resetToSampleData(): void {
    this.data = structuredClone(SAMPLE_DATA);
    this.emitChange();
  }
}

export const store = new DigestStore();
