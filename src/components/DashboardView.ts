import { html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-image.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-briefcase.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-clock.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-star.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-circle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-checkmark-circle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-link-out.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { formatDate, formatHours, prioritySubtleStyle, statusSubtleStyle, statusRingColor } from "../utils/format.js";
import "./shared/StatCard.js";
import "./shared/ProgressSemicircle.js";
import "./shared/ProgressRing.js";
import "./shared/DeliveryChart.js";
import "./shared/AddTaskDialog.js";
import "./shared/TrackersCard.js";

@customElement("dashboard-view")
export class DashboardView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

  static override styles = css`
    :host {
      display: block;
    }

    .cards {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    @media (max-width: 1100px) {
      .cards {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 600px) {
      .cards {
        grid-template-columns: 1fr;
      }
    }

    .grid {
      display: grid;
      grid-template-columns: 1.6fr 1fr;
      gap: 20px;
      align-items: stretch;
    }

    @media (max-width: 1100px) {
      .grid {
        grid-template-columns: 1fr;
      }
    }

    .col {
      display: flex;
      flex-direction: column;
      min-height: 100%;
    }

    .panel-fill {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .panel-fill trackers-card {
      flex: 1;
    }

    .panel {
      background: var(--dd-card);
      border: 1px solid var(--dd-border);
      border-radius: 20px;
      padding: 20px;
      box-sizing: border-box;
    }

    .panel + .panel {
      margin-top: 20px;
    }

    .panel h2 {
      margin: 0 0 16px;
      font-size: 16px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    th {
      text-align: left;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: var(--dd-text-muted);
      padding: 0 10px 10px;
      font-weight: 600;
    }

    td {
      padding: 10px;
      border-top: 1px solid var(--dd-border);
      vertical-align: middle;
    }

    .lead-cell {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .progress-cell {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .link-cell-empty {
      color: var(--dd-text-muted);
      font-size: 13px;
    }

    .table-wrap {
      overflow-x: auto;
    }

    .task-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .task-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 4px;
      border-radius: 10px;
    }

    .task-row:hover {
      background: var(--dd-bg);
    }

    .task-title {
      flex: 1;
      font-size: 14px;
    }

    .completed .task-title {
      text-decoration: line-through;
      color: var(--dd-text-muted);
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      gap: 12px;
      flex-wrap: wrap;
    }

    .panel-header h2 {
      margin: 0;
    }

    .empty {
      font-size: 13px;
      color: var(--dd-text-muted);
    }
  `;

  private matches(text: string): boolean {
    if (!this.searchQuery.trim()) return true;
    return text.toLowerCase().includes(this.searchQuery.trim().toLowerCase());
  }

  override render() {
    const projects = store.data.projects.filter(
      (p) => this.matches(p.name) || this.matches(p.designLead)
    );
    const tasks = store.data.tasks.filter((t) => this.matches(t.title));
    const breakdown = store.progressBreakdown;

    return html`
      <div class="cards">
        <stat-card
          label="Designs live"
          value=${store.designsLiveTotal}
          hint="Across all active projects"
          accent="#2f6f52"
        >
          <sp-icon-image slot="icon"></sp-icon-image>
        </stat-card>
        <stat-card
          label="Projects"
          value=${`${store.activeProjects} active / ${store.totalProjects} total`}
          hint="Design projects tracked"
          accent="#1f6f6f"
        >
          <sp-icon-briefcase slot="icon"></sp-icon-briefcase>
        </stat-card>
        <stat-card
          label="Time spent"
          value=${formatHours(store.hoursLoggedTotal)}
          hint="Logged this week"
          accent="#8a4a2e"
        >
          <sp-icon-clock slot="icon"></sp-icon-clock>
        </stat-card>
        <stat-card
          label="Design reviews"
          value=${`${store.reviewsCompletedTotal} done · ${store.reviewsPendingTotal} pending`}
          hint="Review throughput"
          accent="#6a4a8a"
        >
          <sp-icon-star slot="icon"></sp-icon-star>
        </stat-card>
      </div>

      <div class="grid">
        <div class="col">
          <div class="panel">
            <h2>Project summary</h2>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Design lead</th>
                    <th>Due date</th>
                    <th>Status</th>
                    <th>Progress</th>
                    <th>Link</th>
                  </tr>
                </thead>
                <tbody>
                  ${projects.length === 0
                    ? html`<tr><td colspan="6" class="empty">No projects match your search.</td></tr>`
                    : repeat(
                        projects,
                        (p) => p.id,
                        (p) => html`
                          <tr>
                            <td>${p.name}</td>
                            <td>
                              <span class="lead-cell">
                                ${p.designLead}
                              </span>
                            </td>
                            <td>${formatDate(p.dueDate)}</td>
                            <td><sp-badge size="s" variant="neutral" style=${statusSubtleStyle(p.status)}>${p.status}</sp-badge></td>
                            <td>
                              <span class="progress-cell">
                                <progress-ring
                                  progress=${p.progress}
                                  color=${statusRingColor(p.status)}
                                ></progress-ring>
                              </span>
                            </td>
                            <td>
                              ${p.links.length === 0
                                ? html`<span class="link-cell-empty">—</span>`
                                : p.links.length === 1
                                  ? html`
                                      <sp-link
                                        href=${p.links[0].url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        >${p.links[0].type}</sp-link
                                      >
                                    `
                                  : html`
                                      <sp-action-menu label="Link" size="s">
                                        ${p.links.map(
                                          (link) => html`
                                            <sp-menu-item
                                              @click=${() =>
                                                window.open(link.url, "_blank", "noopener,noreferrer")}
                                              >${link.type}</sp-menu-item
                                            >
                                          `
                                        )}
                                      </sp-action-menu>
                                    `}
                            </td>
                          </tr>
                        `
                      )}
                </tbody>
              </table>
            </div>
          </div>

          <div class="panel">
            <delivery-chart .data=${store.data.deliveries}></delivery-chart>
          </div>
        </div>

        <div class="col">
          <div class="panel">
            <h2>Overall progress</h2>
            <progress-semicircle
              .completed=${breakdown.completed}
              .ongoing=${breakdown.ongoing}
              .atRisk=${breakdown.atRisk}
            ></progress-semicircle>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h2>Today's tasks</h2>
              <add-task-dialog button-label="Add"></add-task-dialog>
            </div>
            <div class="task-list">
              ${tasks.length === 0
                ? html`<p class="empty">No tasks match your search.</p>`
                : repeat(
                    tasks,
                    (t) => t.id,
                    (t) => html`
                      <div class="task-row ${t.completed ? "completed" : ""}">
                        <sp-checkbox
                          ?checked=${t.completed}
                          @change=${() => store.toggleTaskComplete(t.id)}
                          aria-label=${`Mark "${t.title}" complete`}
                        ></sp-checkbox>
                        <span class="task-title">${t.title}</span>
                        ${t.link
                          ? html`
                              <sp-action-button
                                quiet
                                size="s"
                                label="Open linked reference"
                                @click=${() => window.open(t.link!, "_blank", "noopener,noreferrer")}
                              >
                                <sp-icon-link-out slot="icon"></sp-icon-link-out>
                              </sp-action-button>
                            `
                          : ""}
                        <sp-badge size="s" variant="neutral" style=${prioritySubtleStyle(t.priority)}>${t.priority}</sp-badge>
                      </div>
                    `
                  )}
            </div>
          </div>

          <div class="panel panel-fill">
            <trackers-card></trackers-card>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "dashboard-view": DashboardView;
  }
}
