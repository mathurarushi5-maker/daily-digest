import { html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { TICKET_COLUMNS, formatDate, prioritySubtleStyle, roleSubtleStyle } from "../utils/format.js";
import "./shared/Avatar.js";
import "./shared/AddTicketDialog.js";
import "./shared/ManageTicketTypesDialog.js";
import "./shared/TicketDrawer.js";
import type { Ticket, TicketStatus } from "../types.js";

@customElement("tickets-view")
export class TicketsView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

  @state()
  private draggingId: string | null = null;

  @state()
  private selectedTicketId: string | null = null;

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

    h1 {
      margin: 0;
      font-size: 22px;
    }

    .header p {
      margin: 4px 0 0;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .header-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .board {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      align-items: start;
    }

    @media (max-width: 1100px) {
      .board {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 640px) {
      .board {
        grid-template-columns: 1fr;
      }
    }

    .column {
      background: var(--dd-column-bg);
      border-radius: 18px;
      padding: 14px;
      min-height: 120px;
      box-sizing: border-box;
    }

    .column.drag-over {
      outline: 2px dashed var(--dd-accent);
      outline-offset: -4px;
    }

    .column-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      padding: 0 4px;
    }

    .column-header h2 {
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin: 0;
      color: var(--dd-text-muted);
    }

    .count {
      font-size: 12px;
      color: var(--dd-text-muted);
      background: var(--dd-card);
      border-radius: 999px;
      padding: 2px 8px;
    }

    .card-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .ticket-card {
      background: var(--dd-card);
      border: 1px solid var(--dd-border);
      border-radius: 14px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      cursor: grab;
    }

    .ticket-card[aria-grabbed="true"] {
      opacity: 0.5;
    }

    .ticket-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .ticket-key {
      font-size: 12px;
      font-weight: 700;
      color: var(--dd-accent);
    }

    .ticket-title {
      font-size: 13.5px;
      margin: 0;
      line-height: 1.3;
    }

    .ticket-project {
      font-size: 12px;
      color: var(--dd-text-muted);
    }

    .ticket-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .ticket-assignee {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--dd-text-muted);
    }

    .move-picker {
      width: 100%;
    }

    .empty {
      font-size: 12px;
      color: var(--dd-text-muted);
      padding: 8px 4px;
    }
  `;

  private matches(ticket: Ticket): boolean {
    if (!this.searchQuery.trim()) return true;
    const q = this.searchQuery.trim().toLowerCase();
    const project = store.getProject(ticket.projectId);
    return (
      ticket.title.toLowerCase().includes(q) ||
      ticket.key.toLowerCase().includes(q) ||
      ticket.assignee.toLowerCase().includes(q) ||
      !!project?.name.toLowerCase().includes(q)
    );
  }

  private handleDragStart(id: string, event: DragEvent): void {
    this.draggingId = id;
    event.dataTransfer?.setData("text/plain", id);
  }

  private handleDragEnd(): void {
    this.draggingId = null;
  }

  private handleDrop(status: TicketStatus, event: DragEvent): void {
    event.preventDefault();
    const id = event.dataTransfer?.getData("text/plain") || this.draggingId;
    if (id) store.moveTicket(id, status);
    this.draggingId = null;
  }

  override render() {
    const tickets = store.data.tickets.filter((t) => this.matches(t));

    return html`
      <div class="header">
        <div>
          <h1>Kanban board</h1>
          <p>Move tickets through your workflow from to do to done.</p>
        </div>
        <div class="header-actions">
          <manage-ticket-types-dialog></manage-ticket-types-dialog>
          <add-ticket-dialog></add-ticket-dialog>
        </div>
      </div>
      <div class="board">
        ${TICKET_COLUMNS.map((status) => {
          const columnTickets = tickets.filter((t) => t.status === status);
          return html`
            <div
              class="column"
              @dragover=${(e: DragEvent) => e.preventDefault()}
              @drop=${(e: DragEvent) => this.handleDrop(status, e)}
            >
              <div class="column-header">
                <h2>${status}</h2>
                <span class="count">${columnTickets.length}</span>
              </div>
              <div class="card-list">
                ${columnTickets.length === 0
                  ? html`<p class="empty">No tickets</p>`
                  : repeat(
                      columnTickets,
                      (t) => t.id,
                      (t) => this.renderTicket(t)
                    )}
              </div>
            </div>
          `;
        })}
      </div>

      ${this.selectedTicketId
        ? html`
            <ticket-drawer
              .ticketId=${this.selectedTicketId}
              open
              @close-drawer=${() => (this.selectedTicketId = null)}
            ></ticket-drawer>
          `
        : ""}
    `;
  }

  private renderTicket(ticket: Ticket) {
    const project = store.getProject(ticket.projectId);
    return html`
      <div
        class="ticket-card"
        draggable="true"
        role="button"
        tabindex="0"
        aria-grabbed=${this.draggingId === ticket.id}
        aria-label=${`Open ${ticket.key}: ${ticket.title}`}
        @dragstart=${(e: DragEvent) => this.handleDragStart(ticket.id, e)}
        @dragend=${this.handleDragEnd}
        @click=${() => (this.selectedTicketId = ticket.id)}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.selectedTicketId = ticket.id;
          }
        }}
      >
        <div class="ticket-top">
          <span class="ticket-key">${ticket.key}</span>
          <sp-badge size="s" variant="neutral" style=${roleSubtleStyle(ticket.role)}>${ticket.role}</sp-badge>
          <sp-badge size="s" variant="neutral" style=${prioritySubtleStyle(ticket.priority)}>${ticket.priority}</sp-badge>
        </div>
        <p class="ticket-title">${ticket.title}</p>
        ${project ? html`<span class="ticket-project">${project.name}</span>` : ""}
        <div class="ticket-footer">
          <span class="ticket-assignee">
            <dd-avatar name=${ticket.assignee} size="20px"></dd-avatar>
            ${ticket.assignee}
          </span>
          <span>${formatDate(ticket.dueDate)}</span>
        </div>
        <sp-picker
          class="move-picker"
          size="s"
          quiet
          label=${`Move ${ticket.key}`}
          value=${ticket.status}
          @click=${(e: Event) => e.stopPropagation()}
          @change=${(e: Event) =>
            store.moveTicket(ticket.id, (e.target as HTMLSelectElement).value as TicketStatus)}
        >
          ${TICKET_COLUMNS.map((s) => html`<sp-menu-item value=${s}>${s}</sp-menu-item>`)}
        </sp-picker>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "tickets-view": TicketsView;
  }
}
