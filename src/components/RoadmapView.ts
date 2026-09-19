import { html, css } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-file-text.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-document.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-link.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-file.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-attach.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-edit.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { formatDate, formatDateTime, statusSubtleStyle, resourceTypeSubtleStyle } from "../utils/format.js";
import "./shared/ProjectDrawer.js";
import "./shared/Avatar.js";
import "./shared/AddResourceDialog.js";
import "./shared/AddRoadmapItemDialog.js";
import type { AddRoadmapItemDialog } from "./shared/AddRoadmapItemDialog.js";
import type { Resource, ResourceType, RoadmapItem } from "../types.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_SPAN_DAYS = 3;

interface MonthMarker {
  label: string;
  offsetPct: number;
  widthPct: number;
}

function resourceIcon(type: ResourceType) {
  switch (type) {
    case "PRD":
      return html`<sp-icon-file-text></sp-icon-file-text>`;
    case "Document":
      return html`<sp-icon-document></sp-icon-document>`;
    case "Link":
      return html`<sp-icon-link></sp-icon-link>`;
    case "File":
      return html`<sp-icon-file></sp-icon-file>`;
    default:
      return html`<sp-icon-attach></sp-icon-attach>`;
  }
}

/** Lightweight horizontal roadmap: manually-entered milestones/phases, each
 *  spanning a start → end date and optionally linked to a project. */
@customElement("roadmap-view")
export class RoadmapView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

  @state()
  private selectedProjectId: string | null = null;

  @query("add-roadmap-item-dialog")
  private roadmapDialogEl?: AddRoadmapItemDialog;

  static override styles = css`
    :host {
      display: block;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      gap: 12px;
      flex-wrap: wrap;
    }

    .header h1 {
      margin: 0 0 4px;
      font-size: 22px;
    }

    .header p {
      margin: 0;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .card {
      background: var(--dd-card);
      border-radius: 20px;
      padding: 20px;
      overflow-x: auto;
    }

    .timeline {
      min-width: 760px;
    }

    .month-row {
      display: flex;
      position: relative;
      height: 28px;
      margin-bottom: 8px;
      border-bottom: 1px solid var(--dd-border);
    }

    .month-marker {
      position: absolute;
      top: 0;
      height: 100%;
      display: flex;
      align-items: center;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--dd-text-muted);
      border-inline-start: 1px solid var(--dd-border);
      padding-inline-start: 6px;
      box-sizing: border-box;
    }

    .rows {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding-top: 6px;
    }

    .row {
      display: grid;
      grid-template-columns: 180px 1fr auto;
      align-items: center;
      gap: 12px;
    }

    .row-label {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .row-label .name {
      font-size: 13px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .row-actions {
      display: flex;
      gap: 2px;
      flex-shrink: 0;
    }

    .track {
      position: relative;
      height: 34px;
    }

    .bar {
      position: absolute;
      top: 4px;
      height: 26px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      padding: 0 12px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      cursor: pointer;
      border: none;
      text-align: left;
      background: var(--mod-badge-background-color-default, #e2e8f5);
      color: var(--mod-badge-label-icon-color, #37497d);
    }

    .bar:hover,
    .bar:focus-visible {
      filter: brightness(0.96);
      outline: 2px solid var(--dd-accent);
      outline-offset: 2px;
    }

    .legend {
      display: flex;
      gap: 16px;
      margin-top: 18px;
      flex-wrap: wrap;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--dd-text-muted);
    }

    .legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }

    .empty {
      font-size: 13px;
      color: var(--dd-text-muted);
      padding: 24px 0;
      text-align: center;
    }

    .resources-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: 28px 0 12px;
      gap: 12px;
      flex-wrap: wrap;
    }

    .resources-header h2 {
      margin: 0 0 2px;
      font-size: 16px;
    }

    .resources-header p {
      margin: 0;
      font-size: 12.5px;
      color: var(--dd-text-muted);
    }

    .resources-card {
      background: var(--dd-card);
      border-radius: 20px;
      padding: 8px 20px;
    }

    .resource-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--dd-border);
    }

    .resource-row:last-child {
      border-bottom: none;
    }

    .resource-icon {
      flex-shrink: 0;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: var(--dd-bg);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .resource-icon sp-icon-file-text,
    .resource-icon sp-icon-document,
    .resource-icon sp-icon-link,
    .resource-icon sp-icon-file,
    .resource-icon sp-icon-attach {
      color: var(--dd-accent);
    }

    .resource-body {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .resource-title {
      font-size: 13.5px;
      font-weight: 600;
      color: inherit;
      text-decoration: none;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .resource-title:hover {
      text-decoration: underline;
    }

    .resource-meta {
      font-size: 12px;
      color: var(--dd-text-muted);
      display: flex;
      gap: 6px;
      align-items: center;
    }

    .resource-type-badge {
      flex-shrink: 0;
    }
  `;

  private matchesRoadmapQuery(item: RoadmapItem): boolean {
    if (!this.searchQuery.trim()) return true;
    const q = this.searchQuery.trim().toLowerCase();
    const project = store.getProject(item.projectId);
    return item.title.toLowerCase().includes(q) || !!project?.name.toLowerCase().includes(q);
  }

  private matchesResourceQuery(resource: Resource): boolean {
    if (!this.searchQuery.trim()) return true;
    const q = this.searchQuery.trim().toLowerCase();
    const project = store.getProject(resource.projectId);
    return (
      resource.title.toLowerCase().includes(q) ||
      resource.type.toLowerCase().includes(q) ||
      !!project?.name.toLowerCase().includes(q)
    );
  }

  private openProject(id: string): void {
    this.selectedProjectId = id;
  }

  private editItem(item: RoadmapItem): void {
    this.roadmapDialogEl?.openForEdit(item);
  }

  private renderResources() {
    const resources = store.data.resources.filter((r) => this.matchesResourceQuery(r));
    return html`
      <div class="resources-header">
        <div>
          <h2>Resources</h2>
          <p>PRDs, docs, links, and files worth keeping handy.</p>
        </div>
        <add-resource-dialog></add-resource-dialog>
      </div>
      <div class="resources-card">
        ${resources.length === 0
          ? html`<p class="empty">No resources saved yet. Add a PRD, doc, or link above.</p>`
          : repeat(
              resources,
              (r) => r.id,
              (r) => {
                const project = store.getProject(r.projectId);
                return html`
                  <div class="resource-row">
                    <span class="resource-icon">${resourceIcon(r.type)}</span>
                    <div class="resource-body">
                      <a
                        class="resource-title"
                        href=${r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title=${r.title}
                        >${r.title}</a
                      >
                      <span class="resource-meta">
                        ${project ? html`${project.name} &middot; ` : ""}${formatDateTime(r.createdAt)}
                      </span>
                    </div>
                    <sp-badge class="resource-type-badge" size="s" variant="neutral" style=${resourceTypeSubtleStyle(r.type)}>${r.type}</sp-badge>
                    <sp-action-button
                      quiet
                      size="s"
                      label=${`Remove ${r.title}`}
                      @click=${() => store.removeResource(r.id)}
                    >
                      <sp-icon-delete slot="icon"></sp-icon-delete>
                    </sp-action-button>
                  </div>
                `;
              }
            )}
      </div>
    `;
  }

  override render() {
    const items = store.data.roadmapItems.filter((r) => this.matchesRoadmapQuery(r));

    if (items.length === 0) {
      return html`
        <div class="header">
          <div>
            <h1>Roadmap</h1>
            <p>Manually add the milestones and phases of work you want to track over time.</p>
          </div>
          <add-roadmap-item-dialog></add-roadmap-item-dialog>
        </div>
        <div class="card">
          <p class="empty">No roadmap items yet. Add one above to start your timeline.</p>
        </div>
        ${this.renderResources()}
      `;
    }

    const starts = items.map((r) => new Date(r.startDate).getTime());
    const ends = items.map((r) => new Date(r.endDate).getTime());
    let rangeStart = Math.min(...starts);
    let rangeEnd = Math.max(...ends);
    if (rangeEnd - rangeStart < MIN_SPAN_DAYS * DAY_MS) {
      rangeEnd = rangeStart + MIN_SPAN_DAYS * DAY_MS;
    }
    // Pad the range by a few days on each side so bars don't touch the edges.
    const padding = Math.max(DAY_MS * 2, (rangeEnd - rangeStart) * 0.04);
    rangeStart -= padding;
    rangeEnd += padding;
    const totalSpan = rangeEnd - rangeStart;

    const months: MonthMarker[] = [];
    const cursor = new Date(rangeStart);
    cursor.setDate(1);
    while (cursor.getTime() < rangeEnd) {
      const monthStart = Math.max(cursor.getTime(), rangeStart);
      const nextMonth = new Date(cursor);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      const monthEnd = Math.min(nextMonth.getTime(), rangeEnd);
      months.push({
        label: cursor.toLocaleDateString(undefined, { month: "short", year: "numeric" }),
        offsetPct: ((monthStart - rangeStart) / totalSpan) * 100,
        widthPct: ((monthEnd - monthStart) / totalSpan) * 100,
      });
      cursor.setMonth(cursor.getMonth() + 1);
    }

    return html`
      <div class="header">
        <div>
          <h1>Roadmap</h1>
          <p>Manually add the milestones and phases of work you want to track over time.</p>
        </div>
        <add-roadmap-item-dialog></add-roadmap-item-dialog>
      </div>
      <div class="card">
        <div class="timeline">
          <div class="month-row">
            ${months.map(
              (m) => html`
                <span
                  class="month-marker"
                  style="left:${m.offsetPct}%; width:${m.widthPct}%;"
                  >${m.label}</span
                >
              `
            )}
          </div>
          <div class="rows">
            ${repeat(
              items,
              (r) => r.id,
              (r) => {
                const project = store.getProject(r.projectId);
                const start = new Date(r.startDate).getTime();
                const end = new Date(r.endDate).getTime();
                const offsetPct = ((start - rangeStart) / totalSpan) * 100;
                const widthPct = Math.max(((end - start) / totalSpan) * 100, 2);
                return html`
                  <div class="row">
                    <div class="row-label">
                      <dd-avatar name=${project?.designLead ?? r.title}></dd-avatar>
                      <span class="name" title=${r.title}>${r.title}</span>
                    </div>
                    <div class="track">
                      <button
                        class="bar"
                        style="left:${offsetPct}%; width:${widthPct}%; ${statusSubtleStyle(r.status)}"
                        aria-label=${`${r.title}, ${r.status}, ${formatDate(r.startDate)} to ${formatDate(
                          r.endDate
                        )}${project ? `, linked to ${project.name}` : ""}`}
                        @click=${() => (project ? this.openProject(project.id) : this.editItem(r))}
                      >
                        ${r.status}
                      </button>
                    </div>
                    <div class="row-actions">
                      <sp-action-button
                        quiet
                        size="s"
                        label=${`Edit ${r.title}`}
                        @click=${() => this.editItem(r)}
                      >
                        <sp-icon-edit slot="icon"></sp-icon-edit>
                      </sp-action-button>
                      <sp-action-button
                        quiet
                        size="s"
                        label=${`Remove ${r.title}`}
                        @click=${() => store.removeRoadmapItem(r.id)}
                      >
                        <sp-icon-delete slot="icon"></sp-icon-delete>
                      </sp-action-button>
                    </div>
                  </div>
                `;
              }
            )}
          </div>
        </div>
        <div class="legend">
          <span class="legend-item"><span class="legend-dot" style="background:#2f6f4e;"></span>On track</span>
          <span class="legend-item"><span class="legend-dot" style="background:#c8a415;"></span>Delayed</span>
          <span class="legend-item"><span class="legend-dot" style="background:#c0392b;"></span>Overdue</span>
        </div>
      </div>

      ${this.renderResources()}

      ${this.selectedProjectId
        ? html`
            <project-drawer
              .projectId=${this.selectedProjectId}
              open
              @close-drawer=${() => (this.selectedProjectId = null)}
            ></project-drawer>
          `
        : ""}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "roadmap-view": RoadmapView;
  }
}
