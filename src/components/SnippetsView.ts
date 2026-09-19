import { html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-copy.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-pin-on.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-pin-off.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-drag-handle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-edit.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { labelSubtleStyle } from "../utils/format.js";
import "./shared/AddSnippetDialog.js";
import type { AddSnippetDialog } from "./shared/AddSnippetDialog.js";
import type { Snippet } from "../types.js";

/** Personal clipboard manager: reusable text blocks (email openers, agenda
 *  templates, canned replies, saved queries…) that can be copied with one
 *  click, pinned to the top, and reordered by drag-and-drop. */
@customElement("snippets-view")
export class SnippetsView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

  @state()
  private copiedId: string | null = null;

  @state()
  private draggingId: string | null = null;

  @query("add-snippet-dialog")
  private dialogEl?: AddSnippetDialog;

  private copiedTimeout?: ReturnType<typeof setTimeout>;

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

    .section-label {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--dd-text-muted);
      margin: 0 0 10px;
    }

    .section + .section {
      margin-top: 24px;
    }

    .list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .snippet-card {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: var(--dd-card);
      border-radius: 16px;
      padding: 14px 16px;
      border: 1px solid transparent;
    }

    .snippet-card.dragging {
      opacity: 0.5;
    }

    .snippet-card.pinned {
      border-color: var(--dd-accent);
    }

    .drag-handle {
      cursor: grab;
      color: var(--dd-text-muted);
      flex-shrink: 0;
      margin-top: 6px;
      touch-action: none;
    }

    .snippet-body {
      flex: 1;
      min-width: 0;
    }

    .snippet-label {
      font-size: 14px;
      font-weight: 700;
      margin: 0 0 4px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .category-badge {
      flex-shrink: 0;
    }

    .snippet-content {
      font-size: 12.5px;
      color: var(--dd-text-muted);
      white-space: pre-wrap;
      margin: 0;
      max-height: 4.5em;
      overflow: hidden;
      text-overflow: ellipsis;
      font-family: inherit;
    }

    .snippet-actions {
      display: flex;
      gap: 2px;
      flex-shrink: 0;
      align-items: flex-start;
    }

    .copy-btn[data-copied="true"] {
      color: var(--dd-accent);
    }

    .empty {
      font-size: 13px;
      color: var(--dd-text-muted);
      padding: 24px 0;
      text-align: center;
      background: var(--dd-card);
      border-radius: 20px;
    }
  `;

  private matchesSnippetQuery(s: Snippet): boolean {
    if (!this.searchQuery.trim()) return true;
    const q = this.searchQuery.trim().toLowerCase();
    return (
      s.label.toLowerCase().includes(q) ||
      s.content.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
    );
  }

  private async copy(snippet: Snippet): Promise<void> {
    try {
      await navigator.clipboard.writeText(snippet.content);
    } catch {
      // Fallback for environments without Clipboard API permissions.
      const textarea = document.createElement("textarea");
      textarea.value = snippet.content;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    this.copiedId = snippet.id;
    store.toast(`Copied "${snippet.label}" to clipboard`, "positive");
    if (this.copiedTimeout) clearTimeout(this.copiedTimeout);
    this.copiedTimeout = setTimeout(() => (this.copiedId = null), 1600);
  }

  private editSnippet(snippet: Snippet): void {
    this.dialogEl?.openForEdit(snippet);
  }

  private handleDragStart(id: string, event: DragEvent): void {
    this.draggingId = id;
    event.dataTransfer?.setData("text/plain", id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
  }

  private handleDragEnd(): void {
    this.draggingId = null;
  }

  private handleDrop(targetId: string, event: DragEvent): void {
    event.preventDefault();
    const id = event.dataTransfer?.getData("text/plain") || this.draggingId;
    if (id) store.reorderSnippet(id, targetId);
    this.draggingId = null;
  }

  private renderSnippet(s: Snippet) {
    return html`
      <div
        class="snippet-card ${s.pinned ? "pinned" : ""} ${this.draggingId === s.id ? "dragging" : ""}"
        @dragover=${(e: DragEvent) => e.preventDefault()}
        @drop=${(e: DragEvent) => this.handleDrop(s.id, e)}
      >
        <span
          class="drag-handle"
          draggable="true"
          role="button"
          aria-label=${`Drag to reorder ${s.label}`}
          @dragstart=${(e: DragEvent) => this.handleDragStart(s.id, e)}
          @dragend=${this.handleDragEnd}
        >
          <sp-icon-drag-handle></sp-icon-drag-handle>
        </span>
        <div class="snippet-body">
          <p class="snippet-label">
            ${s.label}
            <sp-badge class="category-badge" size="s" variant="neutral" style=${labelSubtleStyle(s.category)}>${s.category}</sp-badge>
          </p>
          <p class="snippet-content">${s.content}</p>
        </div>
        <div class="snippet-actions">
          <sp-action-button
            quiet
            size="s"
            class="copy-btn"
            data-copied=${this.copiedId === s.id}
            label=${this.copiedId === s.id ? "Copied" : `Copy ${s.label}`}
            @click=${() => this.copy(s)}
          >
            <sp-icon-copy slot="icon"></sp-icon-copy>
          </sp-action-button>
          <sp-action-button
            quiet
            size="s"
            toggles
            ?selected=${s.pinned}
            label=${s.pinned ? `Unpin ${s.label}` : `Pin ${s.label}`}
            @click=${() => store.togglePinSnippet(s.id)}
          >
            ${s.pinned
              ? html`<sp-icon-pin-on slot="icon"></sp-icon-pin-on>`
              : html`<sp-icon-pin-off slot="icon"></sp-icon-pin-off>`}
          </sp-action-button>
          <sp-action-button quiet size="s" label=${`Edit ${s.label}`} @click=${() => this.editSnippet(s)}>
            <sp-icon-edit slot="icon"></sp-icon-edit>
          </sp-action-button>
          <sp-action-button
            quiet
            size="s"
            label=${`Delete ${s.label}`}
            @click=${() => store.removeSnippet(s.id)}
          >
            <sp-icon-delete slot="icon"></sp-icon-delete>
          </sp-action-button>
        </div>
      </div>
    `;
  }

  override render() {
    const all = store.data.snippets.filter((s) => this.matchesSnippetQuery(s));
    const pinned = all.filter((s) => s.pinned).sort((a, b) => a.order - b.order);
    const rest = all.filter((s) => !s.pinned).sort((a, b) => a.order - b.order);

    return html`
      <div class="header">
        <div>
          <h1>Snippets</h1>
          <p>Reusable text blocks you type repeatedly — copy them with one click.</p>
        </div>
        <add-snippet-dialog></add-snippet-dialog>
      </div>

      ${all.length === 0
        ? html`<p class="empty">No snippets yet. Add one above to build your personal library.</p>`
        : html`
            ${pinned.length > 0
              ? html`
                  <div class="section">
                    <p class="section-label">Pinned</p>
                    <div class="list">
                      ${repeat(
                        pinned,
                        (s) => s.id,
                        (s) => this.renderSnippet(s)
                      )}
                    </div>
                  </div>
                `
              : ""}
            <div class="section">
              ${pinned.length > 0 ? html`<p class="section-label">All snippets</p>` : ""}
              <div class="list">
                ${rest.length === 0 && pinned.length > 0
                  ? html`<p class="empty">Nothing else here yet.</p>`
                  : repeat(
                      rest,
                      (s) => s.id,
                      (s) => this.renderSnippet(s)
                    )}
              </div>
            </div>
          `}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "snippets-view": SnippetsView;
  }
}
