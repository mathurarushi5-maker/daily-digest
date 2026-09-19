import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import { store } from "../../store/store.js";
import type { CommunicationCadence } from "../../types.js";
import "./DatePicker.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const CADENCES: CommunicationCadence[] = ["Weekly sync", "Biweekly", "Monthly", "Async", "Ad hoc"];

/** Dialog + trigger button for adding a stakeholder to a specific project. */
@customElement("add-stakeholder-dialog")
export class AddStakeholderDialog extends LitElement {
  @property({ type: String })
  projectId = "";

  @state()
  private stakeholderName = "";

  @state()
  private stakeholderRole = "";

  @state()
  private email = "";

  @state()
  private cadence: CommunicationCadence = "Weekly sync";

  @state()
  private lastContactDate = "";

  @state()
  private notes = "";

  @query("overlay-trigger")
  private trigger?: OverlayTriggerLike;

  static override styles = css`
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
        width: 420px;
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
    return this.stakeholderName.trim().length > 0;
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  private reset(): void {
    this.stakeholderName = "";
    this.stakeholderRole = "";
    this.email = "";
    this.cadence = "Weekly sync";
    this.lastContactDate = "";
    this.notes = "";
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid || !this.projectId) return;
    store.addStakeholder(this.projectId, {
      name: this.stakeholderName.trim(),
      role: this.stakeholderRole.trim(),
      email: this.email.trim(),
      cadence: this.cadence,
      lastContactDate: this.lastContactDate,
      notes: this.notes.trim(),
    });
    this.reset();
    this.close();
  }

  override render() {
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" size="s" variant="secondary" treatment="outline">
          <sp-icon-add slot="icon"></sp-icon-add>
          Add stakeholder
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
          <sp-dialog dismissable size="m">
            <h2 slot="heading">Add a stakeholder</h2>
            <form @submit=${this.handleSubmit}>
              <div class="row">
                <div>
                  <sp-field-label for="stakeholder-name" required>Name</sp-field-label>
                  <sp-textfield
                    id="stakeholder-name"
                    placeholder="e.g. Renee Ashford"
                    .value=${this.stakeholderName}
                    @input=${(e: Event) => (this.stakeholderName = (e.target as HTMLInputElement).value)}
                  ></sp-textfield>
                </div>
                <div>
                  <sp-field-label for="stakeholder-role">Role</sp-field-label>
                  <sp-textfield
                    id="stakeholder-role"
                    placeholder="e.g. VP of Product"
                    .value=${this.stakeholderRole}
                    @input=${(e: Event) => (this.stakeholderRole = (e.target as HTMLInputElement).value)}
                  ></sp-textfield>
                </div>
              </div>

              <sp-field-label for="stakeholder-email">Email address</sp-field-label>
              <sp-textfield
                id="stakeholder-email"
                type="email"
                placeholder="name@example.com"
                .value=${this.email}
                @input=${(e: Event) => (this.email = (e.target as HTMLInputElement).value)}
              ></sp-textfield>

              <div class="row">
                <div>
                  <sp-field-label for="stakeholder-cadence">Communication cadence</sp-field-label>
                  <sp-picker
                    id="stakeholder-cadence"
                    label="Cadence"
                    value=${this.cadence}
                    @change=${(e: Event) =>
                      (this.cadence = (e.target as HTMLSelectElement).value as CommunicationCadence)}
                  >
                    ${CADENCES.map((c) => html`<sp-menu-item value=${c}>${c}</sp-menu-item>`)}
                  </sp-picker>
                </div>
                <div>
                  <sp-field-label for="stakeholder-last-contact">Last contact date</sp-field-label>
                  <date-picker
                    id="stakeholder-last-contact"
                    label="Last contact date"
                    .value=${this.lastContactDate}
                    @change=${(e: CustomEvent<{ value: string }>) =>
                      (this.lastContactDate = e.detail.value)}
                  ></date-picker>
                </div>
              </div>

              <sp-field-label for="stakeholder-notes">Notes</sp-field-label>
              <sp-textfield
                id="stakeholder-notes"
                multiline
                grows
                placeholder="What they care about, political considerations, relationship context…"
                .value=${this.notes}
                @input=${(e: Event) => (this.notes = (e.target as HTMLInputElement).value)}
              ></sp-textfield>
            </form>
            <sp-button slot="button" variant="secondary" treatment="outline" @click=${this.close}>
              Cancel
            </sp-button>
            <sp-button slot="button" variant="accent" ?disabled=${!this.valid} @click=${this.handleSubmit}>
              Add stakeholder
            </sp-button>
          </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-stakeholder-dialog": AddStakeholderDialog;
  }
}
