import { html, css } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-folder-move-to.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-layers.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add-circle.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { formatDate, categorySubtleStyle } from "../utils/format.js";
import "./shared/AddBacklogDialog.js";
import type { AddBacklogDialog } from "./shared/AddBacklogDialog.js";
import type { BacklogItem } from "../types.js";

@customElement("backlog-view")
export class BacklogView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

  @query("add-backlog-dialog")
  private addBacklogDialogEl?: AddBacklogDialog;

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

    .list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .item {
      background: var(--dd-card);
      border: 1px solid var(--dd-border);
      border-radius: 16px;
      padding: 14px 18px;
      display: flex;
      align-items: flex-start;
      gap: 14px;
      flex-wrap: wrap;
    }

    .add-backlog-card {
      background: var(--dd-card);
      border: 1px dashed var(--dd-border);
      border-radius: 16px;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      color: var(--dd-text-muted);
      font-size: 14.5px;
      font-weight: 600;
      cursor: pointer;
    }

    .add-backlog-card:hover,
    .add-backlog-card:focus-visible {
      border-color: var(--dd-accent);
      color: var(--dd-accent);
    }

    .add-backlog-card sp-icon-add-circle {
      width: 20px;
      height: 20px;
      color: var(--dd-accent);
    }

    .item-main {
      flex: 1;
      min-width: 200px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .item-title {
      font-size: 14.5px;
      font-weight: 600;
    }

    .item-notes {
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .item-meta {
      font-size: 12px;
      color: var(--dd-text-muted);
    }

    .actions {
      display: flex;
      gap: 6px;
      align-items: center;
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

    .empty-state sp-icon-layers {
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

  private matches(item: BacklogItem): boolean {
    if (!this.searchQuery.trim()) return true;
    const q = this.searchQuery.trim().toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q)
    );
  }

  override render() {
    const items = store.data.backlog.filter((b) => this.matches(b));
    const hasAnyItems = store.data.backlog.length > 0;

    return html`
      <div class="header">
        <div>
          <h1>Backlog</h1>
          <p>Store future work, design debt, research, and ideas for later.</p>
        </div>
        <add-backlog-dialog hide-trigger></add-backlog-dialog>
      </div>
      ${items.length === 0
        ? hasAnyItems
          ? html`<p class="empty">No backlog items match your search.</p>`
          : html`
              <div class="empty-state">
                <sp-icon-layers></sp-icon-layers>
                <h2>Backlog is empty</h2>
                <p>Capture design debt, research, and future ideas here, then move them to your tasks when you're ready.</p>
                <sp-button variant="accent" @click=${() => this.addBacklogDialogEl?.openDialog()}>
                  Add a backlog item
                </sp-button>
              </div>
            `
        : html`
            <div class="list">
              <button
                class="add-backlog-card"
                @click=${() => this.addBacklogDialogEl?.openDialog()}
              >
                <sp-icon-add-circle></sp-icon-add-circle>
                <span>Add to backlog</span>
              </button>
              ${repeat(
                items,
                (b) => b.id,
                (b) => {
                  const project = store.getProject(b.projectId);
                  return html`
                    <div class="item">
                      <div class="item-main">
                        <span class="item-title">${b.title}</span>
                        ${b.notes ? html`<span class="item-notes">${b.notes}</span>` : ""}
                        <span class="item-meta">
                          Added ${formatDate(b.addedAt)}${project ? ` · ${project.name}` : ""}
                        </span>
                      </div>
                      <sp-badge size="s" variant="neutral" style=${categorySubtleStyle(b.category)}>
                        ${b.category}
                      </sp-badge>
                      <div class="actions">
                        <sp-action-button
                          size="s"
                          quiet
                          label=${`Move "${b.title}" to tasks`}
                          @click=${() => store.promoteBacklogItem(b.id)}
                        >
                          <sp-icon-folder-move-to slot="icon"></sp-icon-folder-move-to>
                          Move to tasks
                        </sp-action-button>
                        <sp-action-button
                          size="s"
                          quiet
                          label=${`Remove "${b.title}" from backlog`}
                          @click=${() => store.removeBacklogItem(b.id)}
                        >
                          <sp-icon-delete slot="icon"></sp-icon-delete>
                        </sp-action-button>
                      </div>
                    </div>
                  `;
                }
              )}
            </div>
          `}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "backlog-view": BacklogView;
  }
}
