import type { ActivityLogEntry, ContributorRole, CustomFieldDef, DigestData, Meeting, PhaseDefinition } from "../types.js";

/** Default project stages, editable later from the "Manage phases" dialog. */
export const DEFAULT_PHASES: PhaseDefinition[] = [
  { name: "Discovery", progress: 15 },
  { name: "Wireframes", progress: 30 },
  { name: "Visual design", progress: 50 },
  { name: "Prototyping", progress: 65 },
  { name: "Dev handoff", progress: 85 },
  { name: "QA", progress: 100 },
  { name: "Launched", progress: null },
];

/** Default ticket types, editable later from the "Manage ticket types" dialog. */
export const DEFAULT_TICKET_TYPES: string[] = ["Task", "Bug", "Story"];

export const DEFAULT_SNIPPET_CATEGORIES: string[] = ["Links", "Messages", "Templates", "Meetings"];

/** Default stock tickers shown in the Competitor intel watchlist. */
export const DEFAULT_WATCHLIST_SYMBOLS: string[] = ["ADBE", "FIG", "CRM", "MSFT"];

/** Default custom fields per ticket type, keyed by type name. */
export const DEFAULT_TICKET_FIELD_DEFS: Record<string, CustomFieldDef[]> = {
  Task: [],
  Bug: [
    { id: "field-severity", label: "Severity", fieldType: "select", options: ["Low", "Medium", "High", "Critical"] },
    { id: "field-environment", label: "Environment", fieldType: "text", options: [] },
  ],
  Story: [
    { id: "field-points", label: "Story points", fieldType: "number", options: [] },
    { id: "field-acceptance", label: "Acceptance criteria", fieldType: "text", options: [] },
  ],
};

/** Returns an ISO date (yyyy-mm-dd) offset by the given number of days from today. */
function relativeDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

/** Deterministic pseudo-random generator (mulberry32) so sample data is stable
 *  across reloads instead of reshuffling every time the module is imported. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seeds a year of believable, weekday-weighted sample activity (completed
 *  tasks, moved tickets, logged reviews) so the dashboard heatmap isn't empty
 *  on first load. */
function generateSampleActivityLog(): ActivityLogEntry[] {
  const random = mulberry32(20260101);
  const entries: ActivityLogEntry[] = [];
  const kinds: ActivityLogEntry["kind"][] = ["task", "ticket", "review"];
  // Weighted so design work is most common but PM/engineering activity still
  // shows up meaningfully in the role breakdown.
  const roles: ContributorRole[] = [
    "Design", "Design", "Design", "Design", "Design",
    "Engineering", "Engineering", "Engineering", "Engineering",
    "PM", "PM",
  ];
  for (let offset = -364; offset <= 0; offset++) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    // Skip some days entirely so the graph has realistic gaps, more so on weekends.
    if (random() < (isWeekend ? 0.75 : 0.2)) continue;
    const count = Math.floor(random() * (isWeekend ? 3 : 6)) + 1;
    const iso = date.toISOString().slice(0, 10);
    for (let i = 0; i < count; i++) {
      const kind = kinds[Math.floor(random() * kinds.length)];
      const role = roles[Math.floor(random() * roles.length)];
      entries.push({ id: `activity-seed-${iso}-${i}`, date: iso, kind, refId: "seed", role });
    }
  }
  return entries;
}

const SAMPLE_MEETINGS: Meeting[] = [
  {
    id: "meet-1",
    title: "Award Show Discussion",
    date: relativeDate(0),
    startTime: "09:00",
    endTime: "10:00",
    color: "green",
    projectId: "proj-aurora",
  },
  {
    id: "meet-2",
    title: "New branding work review",
    date: relativeDate(0),
    startTime: "11:00",
    endTime: "12:30",
    color: "gold",
    projectId: "proj-northwind",
  },
  {
    id: "meet-3",
    title: "Development handoff sync",
    date: relativeDate(0),
    startTime: "14:00",
    endTime: "15:00",
    color: "coral",
    projectId: "proj-orbit",
  },
  {
    id: "meet-4",
    title: "Design crit with leadership",
    date: relativeDate(0),
    startTime: "16:30",
    endTime: "17:00",
    color: "purple",
    projectId: null,
  },
  {
    id: "meet-5",
    title: "Weekly design system standup",
    date: relativeDate(1),
    startTime: "09:30",
    endTime: "10:00",
    color: "green",
    projectId: "proj-orbit",
  },
  {
    id: "meet-6",
    title: "Client walkthrough: Harbor analytics",
    date: relativeDate(2),
    startTime: "13:00",
    endTime: "14:00",
    color: "gold",
    projectId: "proj-harbor",
  },
  {
    id: "meet-7",
    title: "Onboarding research readout",
    date: relativeDate(-1),
    startTime: "10:00",
    endTime: "11:00",
    color: "coral",
    projectId: "proj-lumen",
  },
];

export const SAMPLE_DATA: DigestData = {
  projects: [
    {
      id: "proj-aurora",
      name: "Aurora checkout redesign",
      description: "Streamlined checkout flow with saved payment methods and a11y improvements.",
      designLead: "Priya Nair",
      pmName: "Renee Ashford",
      engineerName: "Tom Falkner",
      startDate: "2026-08-01",
      phase: "Visual design",
      dueDate: "2026-09-29",
      status: "On track",
      progress: 62,
      designsLive: 14,
      hoursLoggedThisWeek: 26,
      reviewsCompleted: 9,
      reviewsPending: 2,
      links: [
        { id: "link-aurora-1", type: "Jira ticket", url: "https://jira.example.com/browse/AUR-102" },
        { id: "link-aurora-2", type: "PRD", url: "https://wiki.example.com/aurora-checkout-prd" },
      ],
      stakeholders: [
        {
          id: "sh-aurora-1",
          name: "Renee Ashford",
          role: "VP of Product",
          email: "renee.ashford@example.com",
          cadence: "Weekly sync",
          lastContactDate: "2026-09-15",
          notes: "Cares most about checkout conversion lift. Wants numbers, not mockups, in updates.",
        },
        {
          id: "sh-aurora-2",
          name: "Tom Falkner",
          role: "Payments eng lead",
          email: "tom.falkner@example.com",
          cadence: "Async",
          lastContactDate: "2026-09-10",
          notes: "Skeptical of saved-card UX; loop him in before any payment method changes ship.",
        },
      ],
    },
    {
      id: "proj-northwind",
      name: "Northwind mobile app",
      description: "Native iOS/Android companion app for order tracking and notifications.",
      designLead: "Marcus Webb",
      pmName: "Grace Oduya",
      engineerName: "Idris Kwan",
      startDate: "2026-07-15",
      phase: "Prototyping",
      dueDate: "2026-10-10",
      status: "Overdue",
      progress: 41,
      designsLive: 8,
      hoursLoggedThisWeek: 19,
      reviewsCompleted: 5,
      reviewsPending: 4,
      links: [
        { id: "link-northwind-1", type: "Jira ticket", url: "https://jira.example.com/browse/NW-58" },
      ],
      stakeholders: [
        {
          id: "sh-northwind-1",
          name: "Grace Oduya",
          role: "Head of Mobile",
          email: "grace.oduya@example.com",
          cadence: "Weekly sync",
          lastContactDate: "2026-09-12",
          notes: "Anxious about the slipped timeline — lead with the recovery plan, not the delay.",
        },
      ],
    },
    {
      id: "proj-orbit",
      name: "Orbit design system 2.0",
      description: "Token overhaul, new component library, and dark mode support.",
      designLead: "Sana Ito",
      pmName: "Devon Marsh",
      engineerName: "Naomi Reyes",
      startDate: "2026-06-01",
      phase: "Dev handoff",
      dueDate: "2026-09-22",
      status: "On track",
      progress: 78,
      designsLive: 32,
      hoursLoggedThisWeek: 33,
      reviewsCompleted: 21,
      reviewsPending: 1,
      links: [
        { id: "link-orbit-1", type: "Wiki", url: "https://wiki.example.com/orbit-design-system" },
        { id: "link-orbit-2", type: "Jira ticket", url: "https://jira.example.com/browse/ORB-210" },
      ],
      stakeholders: [
        {
          id: "sh-orbit-1",
          name: "Devon Marsh",
          role: "Principal engineer",
          email: "devon.marsh@example.com",
          cadence: "Biweekly",
          lastContactDate: "2026-09-08",
          notes: "Owns adoption across squads. Wants migration guides published before deprecating old tokens.",
        },
        {
          id: "sh-orbit-2",
          name: "Aiko Tanaka",
          role: "Brand director",
          email: "aiko.tanaka@example.com",
          cadence: "Monthly",
          lastContactDate: "2026-08-28",
          notes: "Final sign-off on color and type tokens. Prefers reviewing async via Figma comments.",
        },
      ],
    },
    {
      id: "proj-lumen",
      name: "Lumen onboarding flow",
      description: "First-run experience redesign to reduce drop-off in the first session.",
      designLead: "Dae-Ho Park",
      pmName: "Farid Haddad",
      engineerName: "Cass Bergman",
      startDate: "2026-08-20",
      phase: "Wireframes",
      dueDate: "2026-11-02",
      status: "Delayed",
      progress: 24,
      designsLive: 3,
      hoursLoggedThisWeek: 11,
      reviewsCompleted: 2,
      reviewsPending: 3,
      links: [],
      stakeholders: [
        {
          id: "sh-lumen-1",
          name: "Farid Haddad",
          role: "Growth PM",
          email: "farid.haddad@example.com",
          cadence: "Weekly sync",
          lastContactDate: "2026-09-01",
          notes: "Under pressure to hit an activation-rate target this quarter; the delay is a sensitive topic.",
        },
      ],
    },
    {
      id: "proj-harbor",
      name: "Harbor analytics dashboard",
      description: "Data visualization suite for enterprise reporting customers.",
      designLead: "Priya Nair",
      pmName: "Owen Marsh",
      engineerName: "Ines Costa",
      startDate: "2026-05-01",
      phase: "QA",
      dueDate: "2026-09-18",
      status: "On track",
      progress: 91,
      designsLive: 22,
      hoursLoggedThisWeek: 14,
      reviewsCompleted: 17,
      reviewsPending: 0,
      links: [
        { id: "link-harbor-1", type: "PRD", url: "https://wiki.example.com/harbor-analytics-prd" },
      ],
      stakeholders: [
        {
          id: "sh-harbor-1",
          name: "Lena Okafor",
          role: "Enterprise customer success lead",
          email: "lena.okafor@example.com",
          cadence: "Biweekly",
          lastContactDate: "2026-09-11",
          notes: "Relays direct customer feedback; likes seeing before/after screenshots in updates.",
        },
      ],
    },
    {
      id: "proj-solace",
      name: "Solace wellness campaign",
      description: "Marketing site and landing pages for the Q4 product launch.",
      designLead: "Marcus Webb",
      pmName: "Priya Chandrasekaran",
      engineerName: "Jonah Pierce",
      startDate: "2026-07-01",
      phase: "Launched",
      dueDate: "2026-09-05",
      status: "Completed",
      progress: 100,
      designsLive: 18,
      hoursLoggedThisWeek: 4,
      reviewsCompleted: 12,
      reviewsPending: 0,
      links: [],
      stakeholders: [
        {
          id: "sh-solace-1",
          name: "Priya Chandrasekaran",
          role: "Marketing director",
          email: "priya.chandrasekaran@example.com",
          cadence: "Async",
          lastContactDate: "2026-09-05",
          notes: "Project shipped; keep her posted on any post-launch analytics for the retro.",
        },
      ],
    },
  ],
  tickets: [
    { id: "t-1", key: "DD-101", title: "Design empty state for saved cards", projectId: "proj-aurora", type: "Task", status: "To do", priority: "Medium", assignee: "Priya Nair", dueDate: "2026-09-22", customFields: {}, role: "Design" },
    { id: "t-2", key: "DD-102", title: "Explore one-click reorder pattern", projectId: "proj-aurora", type: "Task", status: "To do", priority: "Low", assignee: "Ines Costa", dueDate: "2026-09-25", customFields: {}, role: "Design" },
    { id: "t-3", key: "DD-118", title: "Redline promo banner component", projectId: "proj-northwind", type: "Task", status: "To do", priority: "High", assignee: "Marcus Webb", dueDate: "2026-09-20", customFields: {}, role: "Design" },
    { id: "t-4", key: "DD-090", title: "Dark mode elevation tokens render incorrectly", projectId: "proj-orbit", type: "Bug", status: "In progress", priority: "High", assignee: "Sana Ito", dueDate: "2026-09-21", customFields: { "field-severity": "Medium", "field-environment": "Web app, dark mode" }, role: "Engineering" },
    { id: "t-5", key: "DD-103", title: "Prototype saved payment method picker", projectId: "proj-aurora", type: "Story", status: "In progress", priority: "Urgent", assignee: "Priya Nair", dueDate: "2026-09-19", customFields: { "field-points": 5, "field-acceptance": "User can save and reuse a payment method at checkout." }, role: "Design" },
    { id: "t-6", key: "DD-134", title: "Onboarding illustration set v2", projectId: "proj-lumen", type: "Task", status: "In progress", priority: "Medium", assignee: "Dae-Ho Park", dueDate: "2026-09-24", customFields: {}, role: "Design" },
    { id: "t-7", key: "DD-076", title: "Chart tooltips unreadable with screen reader", projectId: "proj-harbor", type: "Bug", status: "In review", priority: "High", assignee: "Priya Nair", dueDate: "2026-09-19", customFields: { "field-severity": "High", "field-environment": "Safari, iOS" }, role: "Engineering" },
    { id: "t-8", key: "DD-088", title: "Component spec: sidenav collapse states", projectId: "proj-orbit", type: "Task", status: "In review", priority: "Medium", assignee: "Sana Ito", dueDate: "2026-09-20", customFields: {}, role: "Design" },
    { id: "t-9", key: "DD-142", title: "Review copy for onboarding tooltip", projectId: "proj-lumen", type: "Task", status: "In review", priority: "Low", assignee: "Ines Costa", dueDate: "2026-09-23", customFields: {}, role: "PM" },
    { id: "t-10", key: "DD-055", title: "Finalize dashboard export dialog", projectId: "proj-harbor", type: "Story", status: "Done", priority: "Medium", assignee: "Priya Nair", dueDate: "2026-09-15", customFields: { "field-points": 3, "field-acceptance": "Export dialog matches approved redlines." }, role: "PM" },
    { id: "t-11", key: "DD-061", title: "Landing hero animation handoff", projectId: "proj-solace", type: "Task", status: "Done", priority: "Low", assignee: "Marcus Webb", dueDate: "2026-09-04", customFields: {}, role: "Design" },
    { id: "t-12", key: "DD-084", title: "Token audit: spacing scale", projectId: "proj-orbit", type: "Task", status: "Done", priority: "Medium", assignee: "Sana Ito", dueDate: "2026-09-10", customFields: {}, role: "Design" },
  ],
  tasks: [
    { id: "task-1", title: "Review checkout prototype feedback from Priya", projectId: "proj-aurora", priority: "High", reviewStatus: "Pending review", completed: false, createdAt: "2026-09-19", timeSpentHours: 1.5, timerStartedAt: null, link: "https://figma.com/file/aurora-checkout", role: "Design" },
    { id: "task-2", title: "Sync with dev team on token handoff", projectId: "proj-orbit", priority: "Medium", reviewStatus: "Not needed", completed: false, createdAt: "2026-09-19", timeSpentHours: 0.5, timerStartedAt: null, link: null, role: "Engineering" },
    { id: "task-3", title: "Polish onboarding illustrations", projectId: "proj-lumen", priority: "Medium", reviewStatus: "Changes requested", completed: false, createdAt: "2026-09-19", timeSpentHours: 2, timerStartedAt: null, link: null, role: "Design" },
    { id: "task-4", title: "Approve dashboard export dialog copy", projectId: "proj-harbor", priority: "Low", reviewStatus: "Approved", completed: true, createdAt: "2026-09-18", timeSpentHours: 0.5, timerStartedAt: null, link: null, role: "PM" },
    { id: "task-5", title: "Prep design review deck for Northwind app", projectId: "proj-northwind", priority: "High", reviewStatus: "Pending review", completed: false, createdAt: "2026-09-19", timeSpentHours: 1, timerStartedAt: null, link: "https://www.notion.so/northwind-review-deck", role: "Design" },
    { id: "task-6", title: "Update component library changelog", projectId: null, priority: "Low", reviewStatus: "Not needed", completed: true, createdAt: "2026-09-18", timeSpentHours: 0.5, timerStartedAt: null, link: null, role: "Engineering" },
  ],
  backlog: [
    { id: "bl-1", title: "Explore variable font pairing for headings", category: "Research", projectId: null, notes: "Look at Adobe Clean variable weights for density.", addedAt: "2026-09-10" },
    { id: "bl-2", title: "Audit color contrast across dark mode surfaces", category: "Design debt", projectId: "proj-orbit", notes: "Several tokens fail AA on layer-2 surfaces.", addedAt: "2026-09-12" },
    { id: "bl-3", title: "Concept: gamified onboarding checklist", category: "Idea", projectId: "proj-lumen", notes: "Could lift activation rate for new accounts.", addedAt: "2026-09-08" },
    { id: "bl-4", title: "Rebuild empty states with new illustration set", category: "Future work", projectId: null, notes: "Waiting on brand illustration refresh.", addedAt: "2026-09-14" },
    { id: "bl-5", title: "Research competitor checkout patterns", category: "Research", projectId: "proj-aurora", notes: "Benchmark 5 direct competitors before Q4.", addedAt: "2026-09-15" },
  ],
  notes: [
    { id: "note-1", entityType: "project", entityId: "proj-aurora", text: "Client wants saved-card icons to match brand palette.", createdAt: "2026-09-17T10:00:00.000Z", kind: "comment" },
    { id: "note-2", entityType: "project", entityId: "proj-orbit", text: "Dev team confirmed token naming convention for v2.", createdAt: "2026-09-16T15:30:00.000Z", kind: "comment" },
    { id: "note-3", entityType: "task", entityId: "task-1", text: "Priya flagged spacing issue on the confirmation step.", createdAt: "2026-09-19T09:15:00.000Z", kind: "comment" },
    { id: "note-4", entityType: "ticket", entityId: "t-5", text: "Confirmed scope with payments team; excludes Apple Pay for v1.", createdAt: "2026-09-18T13:00:00.000Z", kind: "comment" },
  ],
  meetings: SAMPLE_MEETINGS,
  connectedTrackers: ["figma", "jira", "slack"],
  profile: {
    name: "Jordan Reyes",
    designation: "Senior Product Designer",
    avatarInitials: "JR",
    links: {
      linkedin: "https://linkedin.com/in/jordanreyes",
      dribbble: "https://dribbble.com/jordanreyes",
      portfolio: "https://jordanreyes.design",
    },
  },
  onboardingComplete: true,
  phases: DEFAULT_PHASES.map((p) => ({ ...p })),
  ticketTypes: [...DEFAULT_TICKET_TYPES],
  ticketFieldDefs: Object.fromEntries(
    Object.entries(DEFAULT_TICKET_FIELD_DEFS).map(([type, defs]) => [type, defs.map((d) => ({ ...d, options: [...d.options] }))])
  ),
  resources: [
    {
      id: "res-1",
      title: "Aurora Wallet – Product Requirements",
      type: "PRD",
      url: "https://docs.example.com/aurora-prd",
      projectId: "proj-aurora",
      createdAt: "2026-09-10T09:00:00.000Z",
    },
    {
      id: "res-2",
      title: "Design system component spec",
      type: "Document",
      url: "https://docs.example.com/design-system-spec",
      projectId: null,
      createdAt: "2026-09-08T14:30:00.000Z",
    },
    {
      id: "res-3",
      title: "Orbit onboarding flow – Figma",
      type: "Link",
      url: "https://figma.com/file/orbit-onboarding",
      projectId: "proj-orbit",
      createdAt: "2026-09-15T11:00:00.000Z",
    },
    {
      id: "res-4",
      title: "Brand guidelines 2026.pdf",
      type: "File",
      url: "https://files.example.com/brand-guidelines-2026.pdf",
      projectId: null,
      createdAt: "2026-09-05T16:45:00.000Z",
    },
  ],
  roadmapItems: [
    {
      id: "road-1",
      title: "Aurora Wallet – redesign",
      startDate: "2026-08-01",
      endDate: "2026-10-15",
      status: "On track",
      projectId: "proj-aurora",
    },
    {
      id: "road-2",
      title: "Design system v2 rollout",
      startDate: "2026-08-15",
      endDate: "2026-09-30",
      status: "Delayed",
      projectId: null,
    },
    {
      id: "road-3",
      title: "Orbit onboarding revamp",
      startDate: "2026-09-01",
      endDate: "2026-11-01",
      status: "On track",
      projectId: "proj-orbit",
    },
    {
      id: "road-4",
      title: "Q3 accessibility audit",
      startDate: "2026-07-20",
      endDate: "2026-09-05",
      status: "Overdue",
      projectId: null,
    },
    {
      id: "road-5",
      title: "Harbor checkout launch",
      startDate: "2026-09-10",
      endDate: "2026-12-01",
      status: "On track",
      projectId: "proj-harbor",
    },
  ],
  snippets: [
    {
      id: "snip-1",
      label: "Sync recap opener",
      content:
        "Thanks for your time in today's sync — quick recap of what we covered and the next steps below:",
      category: "Messages",
      pinned: true,
      order: 0,
      createdAt: "2026-08-01T09:00:00.000Z",
    },
    {
      id: "snip-2",
      label: "Async status update",
      content:
        "Status update: on track / at risk / blocked. Here's what shipped this week, what's in progress, and what I need from you.",
      category: "Messages",
      pinned: true,
      order: 1,
      createdAt: "2026-08-03T09:00:00.000Z",
    },
    {
      id: "snip-3",
      label: "Weekly design review agenda",
      content:
        "Agenda:\n1. Recap of last week's decisions\n2. Walkthrough of new flows\n3. Open questions / blockers\n4. Action items + owners",
      category: "Meetings",
      pinned: false,
      order: 0,
      createdAt: "2026-08-05T09:00:00.000Z",
    },
    {
      id: "snip-4",
      label: "PRD boilerplate — problem statement",
      content:
        "## Problem statement\n\nWho is affected, what's the current pain, and why now? Include supporting data or user quotes.",
      category: "Templates",
      pinned: false,
      order: 1,
      createdAt: "2026-08-06T09:00:00.000Z",
    },
    {
      id: "snip-5",
      label: "Canned reply — timeline question",
      content:
        "Great question — we're currently tracking to the date on the roadmap. I'll flag immediately if anything shifts that.",
      category: "Messages",
      pinned: false,
      order: 2,
      createdAt: "2026-08-07T09:00:00.000Z",
    },
    {
      id: "snip-6",
      label: "Weekly active users query",
      content:
        "SELECT date_trunc('week', event_time) AS week, COUNT(DISTINCT user_id) AS wau\nFROM events\nWHERE event_name = 'session_start'\nGROUP BY 1\nORDER BY 1 DESC;",
      category: "Templates",
      pinned: false,
      order: 3,
      createdAt: "2026-08-08T09:00:00.000Z",
    },
  ],
  snippetCategories: [...DEFAULT_SNIPPET_CATEGORIES],
  marketSignals: [
    {
      id: "sig-1",
      headline: "Figma ships first-party AI prototyping mode",
      category: "Competitor",
      summary:
        "New \"Figma Make\" mode generates interactive prototypes from prompts, directly competing with our AI-assisted flows.",
      sourceLink: "https://www.figma.com/blog/figma-make/",
      date: "2026-09-12",
      createdAt: "2026-09-12T10:00:00.000Z",
    },
    {
      id: "sig-2",
      headline: "Gartner: design systems maturity now a board-level metric",
      category: "Industry",
      summary:
        "Analyst report cites design-system ROI as a top-5 driver of digital product velocity for enterprises in 2026.",
      sourceLink: "https://www.gartner.com/en/design-systems-2026",
      date: "2026-09-08",
      createdAt: "2026-09-08T09:30:00.000Z",
    },
    {
      id: "sig-3",
      headline: "Customers asking for offline-first mobile support",
      category: "Product Gap",
      summary:
        "Recurring theme in the last three churn interviews: no offline mode for the mobile companion app. Competitors ship this.",
      sourceLink: "",
      date: "2026-09-05",
      createdAt: "2026-09-05T14:15:00.000Z",
    },
    {
      id: "sig-4",
      headline: "Canva Enterprise adds real-time brand-compliance checks",
      category: "Competitor",
      summary: "Automated brand-guideline linting on every export — worth watching for our enterprise tier.",
      sourceLink: "https://www.canva.com/enterprise/whats-new/",
      date: "2026-08-28",
      createdAt: "2026-08-28T11:00:00.000Z",
    },
    {
      id: "sig-5",
      headline: "Fintech UX spend up 22% YoY per CB Insights",
      category: "Market",
      summary: "Design tooling budgets in fintech growing faster than the overall SaaS design-tool market.",
      sourceLink: "https://www.cbinsights.com/research/fintech-ux-spend-2026/",
      date: "2026-08-20",
      createdAt: "2026-08-20T16:45:00.000Z",
    },
  ],
  watchlistSymbols: [...DEFAULT_WATCHLIST_SYMBOLS],
  customers: [
    {
      id: "cust-northwind",
      name: "Northwind Logistics",
      type: "Client",
      owner: "Priya Shah",
      contactEmail: "ops-lead@northwindlogistics.com",
      stage: "Live",
      progress: 85,
      renewalDate: "2027-01-15",
      projectId: "proj-northwind",
      asks: [
        {
          id: "ask-nw-1",
          text: "Export shipment dashboards as scheduled weekly PDFs",
          status: "Open",
          createdAt: "2026-09-10T09:00:00.000Z",
        },
        {
          id: "ask-nw-2",
          text: "Add role-based permissions for dispatchers vs. admins",
          status: "Done",
          createdAt: "2026-08-20T13:30:00.000Z",
        },
      ],
      challenges: [
        {
          id: "chg-nw-1",
          text: "Dispatchers find the new routing view harder to scan at a glance than the old table.",
          severity: "Medium",
          status: "Open",
          createdAt: "2026-09-05T11:00:00.000Z",
        },
      ],
      history: [
        {
          id: "hist-nw-1",
          note: "Kickoff call: confirmed rollout to 40 dispatchers across 3 regional hubs.",
          date: "2026-07-02",
          createdAt: "2026-07-02T10:00:00.000Z",
        },
        {
          id: "hist-nw-2",
          note: "Went live with the redesigned dashboard for the East region pilot group.",
          date: "2026-08-18",
          createdAt: "2026-08-18T15:00:00.000Z",
        },
        {
          id: "hist-nw-3",
          note: "QBR scheduled for late September to review adoption metrics.",
          date: "2026-09-12",
          createdAt: "2026-09-12T09:00:00.000Z",
        },
      ],
      createdAt: "2026-07-01T09:00:00.000Z",
    },
    {
      id: "cust-lumen-beta",
      name: "Lumen Creative (beta cohort)",
      type: "Beta user",
      owner: "Marcus Webb",
      contactEmail: "hello@lumencreative.studio",
      stage: "Onboarding",
      progress: 40,
      renewalDate: "",
      projectId: "proj-lumen",
      asks: [
        {
          id: "ask-lm-1",
          text: "Bulk-import their existing asset library instead of manual upload",
          status: "Open",
          createdAt: "2026-09-08T14:00:00.000Z",
        },
      ],
      challenges: [
        {
          id: "chg-lm-1",
          text: "Onboarding checklist is confusing without a guided walkthrough — two users got stuck on step 2.",
          severity: "High",
          status: "Open",
          createdAt: "2026-09-09T10:00:00.000Z",
        },
        {
          id: "chg-lm-2",
          text: "Slow initial load time on their trial workspace flagged twice this week.",
          severity: "Medium",
          status: "Resolved",
          createdAt: "2026-08-30T16:00:00.000Z",
        },
      ],
      history: [
        {
          id: "hist-lm-1",
          note: "Joined the private beta cohort for the new asset library feature.",
          date: "2026-08-15",
          createdAt: "2026-08-15T09:00:00.000Z",
        },
        {
          id: "hist-lm-2",
          note: "Flagged onboarding drop-off; scheduling a live walkthrough session.",
          date: "2026-09-09",
          createdAt: "2026-09-09T10:30:00.000Z",
        },
      ],
      createdAt: "2026-08-15T09:00:00.000Z",
    },
    {
      id: "cust-internal-growth",
      name: "Growth team (internal)",
      type: "Stakeholder",
      owner: "Jordan Reyes",
      contactEmail: "growth-team@company.com",
      stage: "Adopted",
      progress: 100,
      renewalDate: "2027-03-01",
      projectId: null,
      asks: [
        {
          id: "ask-gr-1",
          text: "Monthly summary of design reviews and turnaround time for their leadership deck",
          status: "Open",
          createdAt: "2026-09-11T12:00:00.000Z",
        },
      ],
      challenges: [],
      history: [
        {
          id: "hist-gr-1",
          note: "Fully adopted the shared component library across their marketing site work.",
          date: "2026-06-01",
          createdAt: "2026-06-01T09:00:00.000Z",
        },
      ],
      createdAt: "2026-06-01T09:00:00.000Z",
    },
  ],
  activityLog: generateSampleActivityLog(),
};

/**
 * Genuinely empty starting state for a brand-new user: no projects, tasks,
 * tickets, backlog, or trackers, and onboarding not yet completed. This is
 * what `loadData()` falls back to when there's no saved localStorage data.
 */
export const EMPTY_DATA: DigestData = {
  projects: [],
  tickets: [],
  tasks: [],
  backlog: [],
  notes: [],
  meetings: [],
  connectedTrackers: [],
  profile: {
    name: "",
    designation: "",
    avatarInitials: "",
    links: { linkedin: "", dribbble: "", portfolio: "" },
  },
  onboardingComplete: false,
  phases: DEFAULT_PHASES.map((p) => ({ ...p })),
  ticketTypes: [...DEFAULT_TICKET_TYPES],
  ticketFieldDefs: Object.fromEntries(
    Object.entries(DEFAULT_TICKET_FIELD_DEFS).map(([type, defs]) => [type, defs.map((d) => ({ ...d, options: [...d.options] }))])
  ),
  resources: [],
  roadmapItems: [],
  snippets: [],
  snippetCategories: [...DEFAULT_SNIPPET_CATEGORIES],
  marketSignals: [],
  watchlistSymbols: [...DEFAULT_WATCHLIST_SYMBOLS],
  customers: [],
  activityLog: [],
};
