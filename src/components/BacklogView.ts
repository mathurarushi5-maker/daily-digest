import { html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-arrow-up-right.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { formatDate, categorySubtleStyle } from "../utils/format.js";
import "./shared/AddBacklogDialog.js";
import type { BacklogItem } from "../types.js";

@customElement("backlog-view")
export class BacklogView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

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

    return html`
      <div class="header">
        <h1>Backlog</h1>
        <add-backlog-dialog></add-backlog-dialog>
      </div>
      ${items.length === 0
        ? html`<p class="empty">No backlog items match your search.</p>`
        : html`
            <div class="list">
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
                          label=${`Promote "${b.title}" to today's tasks`}
                          @click=${() => store.promoteBacklogItem(b.id)}
                        >
                          <sp-icon-arrow-up-right slot="icon"></sp-icon-arrow-up-right>
                          Promote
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
