import { SAMPLE_DATA } from "../data/sampleData.js";
import type {
  BacklogItem,
  DigestData,
  LinkType,
  Note,
  Priority,
  Project,
  ProjectLink,
  ReviewStatus,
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
        for (const project of parsed.projects) {
          if (!Array.isArray(project.links)) project.links = [];
        }
        for (const task of parsed.tasks ?? []) {
          if (task.link === undefined) task.link = null;
        }
        return parsed;
      }
    }
  } catch {
    // fall through to seed data
  }
  return structuredClone(SAMPLE_DATA);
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
    dueDate: string;
    links?: { type: LinkType; url: string }[];
  }): Project {
    const project: Project = {
      id: makeId("proj"),
      name: input.name,
      description: input.description,
      designLead: input.designLead,
      phase: "Discovery",
      dueDate: input.dueDate,
      status: "On track",
      progress: 0,
      designsLive: 0,
      hoursLoggedThisWeek: 0,
      revenue: 0,
      reviewsCompleted: 0,
      reviewsPending: 0,
      links: (input.links ?? []).map((link) => ({
        id: makeId("link"),
        type: link.type,
        url: link.url,
      })),
    };
    this.data.projects = [project, ...this.data.projects];
    this.emitChange();
    this.toast(`Created project "${project.name}"`, "positive");
    return project;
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

  updateProjectProgress(projectId: string, progress: number): void {
    const project = this.data.projects.find((p) => p.id === projectId);
    if (!project) return;
    project.progress = Math.max(0, Math.min(100, Math.round(progress)));
    if (project.progress === 100) {
      project.status = "Completed";
    } else if (project.status === "Completed" && project.progress < 100) {
      project.status = "On track";
    }
    this.emitChange();
    this.toast(`Updated progress for "${project.name}" to ${project.progress}%`, "info");
  }

  updateProjectStatus(projectId: string, status: Project["status"]): void {
    const project = this.data.projects.find((p) => p.id === projectId);
    if (!project) return;
    project.status = status;
    this.emitChange();
  }

  getProject(projectId: string | null | undefined): Project | undefined {
    return this.data.projects.find((p) => p.id === projectId);
  }

  // ---- Jira tickets ----

  moveTicket(ticketId: string, status: TicketStatus): void {
    const ticket = this.data.tickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    ticket.status = status;
    this.emitChange();
    this.toast(`Moved ${ticket.key} to ${status}`, "info");
  }

  ticketsForProject(projectId: string): Ticket[] {
    return this.data.tickets.filter((t) => t.projectId === projectId);
  }

  // ---- Tasks ----

  addTask(input: {
    title: string;
    projectId: string | null;
    priority: Priority;
    reviewStatus: ReviewStatus;
    link?: string | null;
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
    };
    this.data.tasks = [task, ...this.data.tasks];
    this.emitChange();
    this.toast(`Added task "${task.title}"`, "positive");
    return task;
  }

  toggleTaskComplete(taskId: string): void {
    const task = this.data.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.completed = !task.completed;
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
    const totalMinutes = Math.round(hours * 60);
    if (totalMinutes < 60) return `${totalMinutes}m`;
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }

  // ---- Notes ----

  addNote(entityType: Note["entityType"], entityId: string, text: string): Note {
    const note: Note = {
      id: makeId("note"),
      entityType,
      entityId,
      text,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    this.data.notes = [note, ...this.data.notes];
    this.emitChange();
    this.toast("Note added", "positive");
    return note;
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
    };
    this.data.tasks = [task, ...this.data.tasks];
    this.emitChange();
    this.toast(`Promoted "${item.title}" to today's tasks`, "positive");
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

  // ---- Derived / dashboard metrics ----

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
      if (p.status === "Completed") completed += 1;
      else if (p.status === "At risk" || p.status === "Delayed") atRisk += 1;
      else ongoing += 1;
    }
    return { completed, ongoing, atRisk };
  }

  resetToSampleData(): void {
    this.data = structuredClone(SAMPLE_DATA);
    this.emitChange();
  }
}

export const store = new DigestStore();
