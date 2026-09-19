import { html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-calendar.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-user-group.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add-circle.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { formatDate, customerTypeSubtleStyle, onboardingStageSubtleStyle } from "../utils/format.js";
import "./shared/AddCustomerDialog.js";
import type { AddCustomerDialog } from "./shared/AddCustomerDialog.js";
import "./shared/CustomerDrawer.js";
import type { Customer } from "../types.js";

@customElement("customers-view")
export class CustomersView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

  @state()
  private selectedCustomerId: string | null = null;

  @query("add-customer-dialog")
  private addCustomerDialogEl?: AddCustomerDialog;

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

    .badges {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: flex-end;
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

    .renewal {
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

    .empty-state sp-icon-user-group {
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

  private matchesQuery(customer: Customer): boolean {
    if (!this.searchQuery.trim()) return true;
    const q = this.searchQuery.trim().toLowerCase();
    return (
      customer.name.toLowerCase().includes(q) ||
      customer.owner.toLowerCase().includes(q) ||
      customer.type.toLowerCase().includes(q) ||
      customer.stage.toLowerCase().includes(q)
    );
  }

  private openDrawer(id: string): void {
    this.selectedCustomerId = id;
  }

  private closeDrawer(): void {
    this.selectedCustomerId = null;
  }

  override render() {
    const customers = store.data.customers.filter((c) => this.matchesQuery(c));
    const hasAnyCustomers = store.data.customers.length > 0;

    return html`
      <div class="header">
        <div>
          <h1>Clients tracker</h1>
          <p>Track onboarding progress, asks, challenges, and history for every account.</p>
        </div>
        <add-customer-dialog hide-trigger></add-customer-dialog>
      </div>
      ${customers.length === 0
        ? hasAnyCustomers
          ? html`<p class="empty">No customers match your search.</p>`
          : html`
              <div class="empty-state">
                <sp-icon-user-group></sp-icon-user-group>
                <h2>No customers yet</h2>
                <p>
                  Add a client, stakeholder, or beta user to start tracking their onboarding,
                  asks, challenges, and history in one place.
                </p>
                <sp-button variant="accent" @click=${() => this.addCustomerDialogEl?.openDialog()}>
                  Add your first customer
                </sp-button>
              </div>
            `
        : html`
            <div class="grid">
              <button class="card create-card" @click=${() => this.addCustomerDialogEl?.openDialog()}>
                <sp-icon-add-circle></sp-icon-add-circle>
                <span>Add customer</span>
              </button>
              ${repeat(
                customers,
                (c) => c.id,
                (c) => html`
                  <button class="card" @click=${() => this.openDrawer(c.id)} aria-haspopup="dialog">
                    <div class="card-top">
                      <h2>${c.name}</h2>
                      <div class="badges">
                        <sp-badge size="s" variant="neutral" style=${customerTypeSubtleStyle(c.type)}
                          >${c.type}</sp-badge
                        >
                      </div>
                    </div>
                    <div class="people-row">
                      <span><strong>Owner</strong> ${c.owner || "—"}</span>
                    </div>
                    <div class="meta-row">
                      <span class="renewal">
                        <sp-icon-calendar size="s"></sp-icon-calendar>
                        ${c.renewalDate ? html`Renews ${formatDate(c.renewalDate)}` : "No renewal date"}
                      </span>
                      <sp-badge size="s" variant="neutral" style=${onboardingStageSubtleStyle(c.stage)}
                        >${c.stage}</sp-badge
                      >
                    </div>
                    <div class="progress-row">
                      <sp-progress-bar
                        size="s"
                        side-label
                        progress=${c.progress}
                        label="Onboarding"
                      ></sp-progress-bar>
                    </div>
                  </button>
                `
              )}
            </div>
          `}
      <customer-drawer
        ?open=${!!this.selectedCustomerId}
        .customerId=${this.selectedCustomerId}
        @close-drawer=${this.closeDrawer}
      ></customer-drawer>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "customers-view": CustomersView;
  }
}
