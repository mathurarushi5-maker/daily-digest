import { html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-calendar.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-briefcase.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add-circle.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { formatDate, getEffectiveStatus, statusSubtleStyle } from "../utils/format.js";
import "./shared/AddProjectDialog.js";
import type { AddProjectDialog } from "./shared/AddProjectDialog.js";
import "./shared/ProjectDrawer.js";
import "./shared/ManagePhasesDialog.js";
import type { Project } from "../types.js";

@customElement("projects-view")
export class ProjectsView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

  @state()
  private selectedProjectId: string | null = null;

  @query("add-project-dialog")
  private addProjectDialogEl?: AddProjectDialog;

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

    .header p {
      margin: 4px 0 0;
      font-size: 13px;
      color: var(--dd-text-muted);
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

    .create-card {
      border: 1.5px dashed var(--dd-accent);
      background: rgba(255, 255, 255, 0.9);
      align-items: center;
      justify-content: center;
      gap: 10px;
      color: var(--dd-accent);
      min-height: 180px;
    }

    .create-card:hover,
    .create-card:focus-visible {
      border-color: var(--dd-accent);
      background: rgba(255, 255, 255, 1);
      box-shadow: 0 8px 24px rgba(15, 43, 30, 0.12);
    }

    .create-card sp-icon-add-circle {
      width: 28px;
      height: 28px;
      color: var(--dd-accent);
    }

    .create-card span {
      font-size: 14px;
      font-weight: 700;
      color: var(--dd-text);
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

    .people-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
      font-size: 12.5px;
      color: var(--dd-text-muted);
    }

    .people-row strong {
      font-weight: 600;
      color: var(--dd-text);
      margin-right: 4px;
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

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 10px;
      padding: 48px 24px;
      border: 1px dashed var(--dd-border);
      border-radius: 20px;
      background: var(--dd-card);
    }

    .empty-state sp-icon-briefcase {
      width: 32px;
      height: 32px;
      color: var(--dd-accent);
      margin-bottom: 4px;
    }

    .empty-state h2 {
      margin: 0;
      font-size: 17px;
    }

    .empty-state p {
      margin: 0 0 6px;
      font-size: 13.5px;
      color: var(--dd-text-muted);
      max-width: 360px;
    }
  `;

  private matches(project: Project): boolean {
    if (!this.searchQuery.trim()) return true;
    const q = this.searchQuery.trim().toLowerCase();
    return (
      project.name.toLowerCase().includes(q) ||
      project.designLead.toLowerCase().includes(q) ||
      project.pmName.toLowerCase().includes(q) ||
      project.engineerName.toLowerCase().includes(q) ||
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
    const hasAnyProjects = store.data.projects.length > 0;

    return html`
      <div class="header">
        <div>
          <h1>Projects</h1>
          <p>Track design leads, phases, due dates, and progress for every project.</p>
        </div>
        <add-project-dialog hide-trigger></add-project-dialog>
        <manage-phases-dialog></manage-phases-dialog>
      </div>
      ${projects.length === 0
        ? hasAnyProjects
          ? html`<p class="empty">No projects match your search.</p>`
          : html`
              <div class="empty-state">
                <sp-icon-briefcase></sp-icon-briefcase>
                <h2>No projects yet</h2>
                <p>
                  Create your first project to start tracking progress, design phases,
                  tasks, and Jira tickets in one place.
                </p>
                <sp-button variant="accent" @click=${() => this.addProjectDialogEl?.openDialog()}>
                  Create your first project
                </sp-button>
              </div>
            `
        : html`
            <div class="grid">
              <button
                class="card create-card"
                @click=${() => this.addProjectDialogEl?.openDialog()}
              >
                <sp-icon-add-circle></sp-icon-add-circle>
                <span>Add project</span>
              </button>
              ${repeat(
                projects,
                (p) => p.id,
                (p) => {
                  const effectiveStatus = getEffectiveStatus(p);
                  return html`
                  <button
                    class="card"
                    @click=${() => this.openDrawer(p.id)}
                    aria-haspopup="dialog"
                  >
                    <div class="card-top">
                      <h2>${p.name}</h2>
                      <sp-badge size="s" variant="neutral" style=${statusSubtleStyle(effectiveStatus)}>${effectiveStatus}</sp-badge>
                    </div>
                    <p class="description">${p.description}</p>
                    <div class="people-row">
                      <span><strong>Design</strong> ${p.designLead || "—"}</span>
                      <span><strong>PM</strong> ${p.pmName || "—"}</span>
                      <span><strong>Eng</strong> ${p.engineerName || "—"}</span>
                    </div>
                    <div class="meta-row">
                      <span class="due">
                        <sp-icon-calendar size="s"></sp-icon-calendar>
                        Due ${formatDate(p.dueDate)}
                      </span>
                      <span>${p.phase}</span>
                    </div>
                    <div class="progress-row">
                      <sp-progress-bar
                        size="s"
                        side-label
                        progress=${p.progress}
                        label="Progress"
                      ></sp-progress-bar>
                    </div>
                  </button>
                `;
                }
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
