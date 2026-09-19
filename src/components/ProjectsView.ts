import { html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-calendar.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { formatDate, statusSubtleStyle } from "../utils/format.js";
import "./shared/AddProjectDialog.js";
import "./shared/ProjectDrawer.js";
import "./shared/Avatar.js";
import type { Project } from "../types.js";

@customElement("projects-view")
export class ProjectsView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

  @state()
  private selectedProjectId: string | null = null;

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
      margin: 0;
      font-size: 22px;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }

    @media (max-width: 1200px) {
      .grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 720px) {
      .grid {
        grid-template-columns: 1fr;
      }
    }

    .card {
      background: var(--dd-card);
      border: 1px solid var(--dd-border);
      border-radius: 20px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      cursor: pointer;
      text-align: left;
      font: inherit;
      color: inherit;
      transition: box-shadow 0.15s ease, transform 0.15s ease;
    }

    .card:hover,
    .card:focus-visible {
      box-shadow: 0 8px 24px rgba(15, 43, 30, 0.12);
      transform: translateY(-2px);
    }

    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
    }

    .card-top h2 {
      margin: 0;
      font-size: 16px;
    }

    .description {
      margin: 0;
      font-size: 13px;
      color: var(--dd-text-muted);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .lead {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--dd-text);
    }

    .due {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .progress-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    sp-progress-bar {
      flex: 1;
    }

    .empty {
      color: var(--dd-text-muted);
      font-size: 14px;
    }
  `;

  private matches(project: Project): boolean {
    if (!this.searchQuery.trim()) return true;
    const q = this.searchQuery.trim().toLowerCase();
    return (
      project.name.toLowerCase().includes(q) ||
      project.designLead.toLowerCase().includes(q) ||
      project.phase.toLowerCase().includes(q)
    );
  }

  private openDrawer(id: string): void {
    this.selectedProjectId = id;
  }

  private closeDrawer(): void {
    this.selectedProjectId = null;
  }

  override render() {
    const projects = store.data.projects.filter((p) => this.matches(p));

    return html`
      <div class="header">
        <h1>Projects</h1>
        <add-project-dialog></add-project-dialog>
      </div>
      ${projects.length === 0
        ? html`<p class="empty">No projects match your search.</p>`
        : html`
            <div class="grid">
              ${repeat(
                projects,
                (p) => p.id,
                (p) => html`
                  <button
                    class="card"
                    @click=${() => this.openDrawer(p.id)}
                    aria-haspopup="dialog"
                  >
                    <div class="card-top">
                      <h2>${p.name}</h2>
                      <sp-badge size="s" variant="neutral" style=${statusSubtleStyle(p.status)}>${p.status}</sp-badge>
                    </div>
                    <p class="description">${p.description}</p>
                    <div class="meta-row">
                      <span class="lead">
                        <dd-avatar name=${p.designLead}></dd-avatar>
                        ${p.designLead}
                      </span>
                      <span>${p.phase}</span>
                    </div>
                    <div class="meta-row">
                      <span class="due">
                        <sp-icon-calendar size="s"></sp-icon-calendar>
                        Due ${formatDate(p.dueDate)}
                      </span>
                    </div>
                    <div class="progress-row">
                      <sp-progress-bar
                        size="s"
                        side-label
                        progress=${p.progress}
                        label=${`${p.progress}%`}
                      ></sp-progress-bar>
                    </div>
                  </button>
                `
              )}
            </div>
          `}
      <project-drawer
        ?open=${!!this.selectedProjectId}
        .projectId=${this.selectedProjectId}
        @close-drawer=${this.closeDrawer}
      ></project-drawer>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "projects-view": ProjectsView;
  }
}
