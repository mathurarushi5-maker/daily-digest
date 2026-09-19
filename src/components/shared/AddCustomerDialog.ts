import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import { store } from "../../store/store.js";
import type { CustomerType } from "../../types.js";
import "./DatePicker.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const CUSTOMER_TYPES: CustomerType[] = ["Client", "Stakeholder", "Beta user"];

/** Dialog + trigger button for adding a new tracked customer/account. Onboarding
 *  stage and progress start at sensible defaults and are then
 *  fine-tuned inline from the customer's detail drawer. */
@customElement("add-customer-dialog")
export class AddCustomerDialog extends LitElement {
  @property({ type: Boolean, attribute: "hide-trigger", reflect: true })
  hideTrigger = false;

  @state()
  private name = "";

  @state()
  private type: CustomerType = "Client";

  @state()
  private owner = "";

  @state()
  private contactEmail = "";

  @state()
  private renewalDate = "";

  @state()
  private projectId = "";

  @query("overlay-trigger")
  private trigger?: OverlayTriggerLike;

  static override styles = css`
    :host([hide-trigger]) sp-button[slot="trigger"] {
      position: absolute;
      left: -9999px;
      top: -9999px;
      visibility: hidden;
      opacity: 0;
      pointer-events: none;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      width: 300px;
      max-width: 100%;
      box-sizing: border-box;
    }

    @media (min-width: 560px) {
      form {
        width: 440px;
      }
    }

    .row {
      display: flex;
      gap: 12px;
    }

    .row > * {
      flex: 1;
    }

    sp-textfield,
    sp-picker,
    date-picker {
      width: 100%;
      box-sizing: border-box;
    }
  `;

  private get valid(): boolean {
    return this.name.trim().length > 0 && this.owner.trim().length > 0;
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  private reset(): void {
    this.name = "";
    this.type = "Client";
    this.owner = "";
    this.contactEmail = "";
    this.renewalDate = "";
    this.projectId = "";
  }

  /** Opens the dialog to add a new customer. */
  openDialog(): void {
    this.reset();
    if (this.trigger) this.trigger.open = "click";
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid) return;
    store.addCustomer({
      name: this.name.trim(),
      type: this.type,
      owner: this.owner.trim(),
      contactEmail: this.contactEmail.trim(),
      renewalDate: this.renewalDate,
      projectId: this.projectId || null,
    });
    this.reset();
    this.close();
  }

  override render() {
    const projects = store.data.projects;
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" variant="secondary" treatment="outline">
          <sp-icon-add slot="icon"></sp-icon-add>
          New customer
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
          <sp-dialog dismissable size="m">
            <h2 slot="heading">Add a customer</h2>
            <form @submit=${this.handleSubmit}>
              <sp-field-label for="cust-name" required>Name</sp-field-label>
              <sp-textfield
                id="cust-name"
                placeholder="e.g. Northwind Logistics"
                .value=${this.name}
                @input=${(e: Event) => (this.name = (e.target as HTMLInputElement).value)}
              ></sp-textfield>

              <div class="row">
                <div>
                  <sp-field-label for="cust-type" required>Type</sp-field-label>
                  <sp-picker
                    id="cust-type"
                    label="Type"
                    value=${this.type}
                    @change=${(e: Event) => (this.type = (e.target as HTMLSelectElement).value as CustomerType)}
                  >
                    ${CUSTOMER_TYPES.map((t) => html`<sp-menu-item value=${t}>${t}</sp-menu-item>`)}
                  </sp-picker>
                </div>
                <div>
                  <sp-field-label for="cust-owner" required>Owner</sp-field-label>
                  <sp-textfield
                    id="cust-owner"
                    placeholder="e.g. Priya Shah"
                    .value=${this.owner}
                    @input=${(e: Event) => (this.owner = (e.target as HTMLInputElement).value)}
                  ></sp-textfield>
                </div>
              </div>

              <sp-field-label for="cust-email">Contact email</sp-field-label>
              <sp-textfield
                id="cust-email"
                type="email"
                placeholder="name@example.com"
                .value=${this.contactEmail}
                @input=${(e: Event) => (this.contactEmail = (e.target as HTMLInputElement).value)}
              ></sp-textfield>

              <div class="row">
                <div>
                  <sp-field-label for="cust-renewal">Renewal / next check-in</sp-field-label>
                  <date-picker
                    field-id="cust-renewal"
                    label="Renewal / next check-in"
                    .value=${this.renewalDate}
                    @change=${(e: CustomEvent<{ value: string }>) => (this.renewalDate = e.detail.value)}
                  ></date-picker>
                </div>
                <div>
                  <sp-field-label for="cust-project">Linked project</sp-field-label>
                  <sp-picker
                    id="cust-project"
                    label="Linked project"
                    value=${this.projectId}
                    @change=${(e: Event) => (this.projectId = (e.target as HTMLSelectElement).value)}
                  >
                    <sp-menu-item value="">None</sp-menu-item>
                    ${projects.map((p) => html`<sp-menu-item value=${p.id}>${p.name}</sp-menu-item>`)}
                  </sp-picker>
                </div>
              </div>
            </form>
            <sp-button slot="button" variant="secondary" treatment="outline" @click=${this.close}>
              Cancel
            </sp-button>
            <sp-button slot="button" variant="accent" ?disabled=${!this.valid} @click=${this.handleSubmit}>
              Add customer
            </sp-button>
          </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-customer-dialog": AddCustomerDialog;
  }
}
