import { html, css } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-settings.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-chevron-up.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-chevron-down.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import { StoreConnectedElement } from "./StoreConnectedElement.js";
import { store } from "../../store/store.js";
import type { CustomFieldType } from "../../types.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const FIELD_TYPES: CustomFieldType[] = ["text", "number", "select"];

/**
 * Dialog for defining ticket types (e.g. Task, Bug, Story) and, per type, the
 * extra custom fields tickets of that type should track (e.g. Severity on a
 * Bug, Story points on a Story). Lets any workflow — not just Jira-style
 * design tickets — model the fields it actually needs.
 */
@customElement("manage-ticket-types-dialog")
export class ManageTicketTypesDialog extends StoreConnectedElement {
  @property({ type: Boolean, attribute: "hide-trigger", reflect: true })
  hideTrigger = false;

  @query("overlay-trigger")
  private trigger?: OverlayTriggerLike;

  static override styles = css`
    :host([hide-trigger]) sp-button[slot="trigger"] {
      position: absolute;
      visibility: hidden;
      pointer-events: none;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 12px;
      width: 320px;
      max-width: 100%;
    }

    @media (min-width: 560px) {
      form {
        width: 460px;
      }
    }

    .hint {
      margin: 0 0 4px;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .type-block {
      border: 1px solid var(--dd-border);
      border-radius: 12px;
      padding: 10px;
    }

    .type-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .type-row sp-textfield {
      flex: 1;
      min-width: 0;
      font-weight: 600;
    }

    .reorder {
      display: flex;
      flex-direction: column;
    }

    .fields-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin: 10px 0 8px 28px;
    }

    .field-row {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .field-row sp-textfield {
      flex: 1;
      min-width: 0;
    }

    .field-row sp-picker {
      width: 110px;
      flex-shrink: 0;
    }

    .field-row .options-field {
      flex: 1.4;
    }

    .add-field-row {
      margin-left: 28px;
    }

    .add-row {
      margin-top: 4px;
    }

    .empty-fields {
      margin: 6px 0 4px 28px;
      font-size: 12px;
      color: var(--dd-text-muted);
    }
  `;

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  /** Opens the dialog programmatically (e.g. from an external settings button). */
  openDialog(): void {
    if (this.trigger) this.trigger.open = "click";
  }

  private handleTypeNameInput(index: number, event: Event): void {
    store.renameTicketType(index, (event.target as HTMLInputElement).value);
  }

  private handleFieldLabelInput(typeName: string, fieldId: string, event: Event): void {
    store.updateTicketField(typeName, fieldId, { label: (event.target as HTMLInputElement).value });
  }

  private handleFieldTypeChange(typeName: string, fieldId: string, event: Event): void {
    const value = (event.target as HTMLElement & { value: CustomFieldType }).value;
    store.updateTicketField(typeName, fieldId, {
      fieldType: value,
      options: value === "select" ? ["Option 1"] : [],
    });
  }

  private handleFieldOptionsInput(typeName: string, fieldId: string, event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const options = raw
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);
    store.updateTicketField(typeName, fieldId, { options });
  }

  override render() {
    const types = store.data.ticketTypes;
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" variant="secondary" treatment="outline">
          <sp-icon-settings slot="icon"></sp-icon-settings>
          Manage ticket types
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
          <sp-dialog dismissable size="m">
            <h2 slot="heading">Manage ticket types</h2>
            <form @submit=${(e: Event) => e.preventDefault()}>
              <p class="hint">
                Define the kinds of tickets this workspace tracks, and any extra fields
                each type should capture (e.g. Severity on a Bug, Story points on a Story).
              </p>
              ${repeat(
                types,
                (type, i) => `${i}-${type}`,
                (type, i) => {
                  const fields = store.data.ticketFieldDefs[type] ?? [];
                  return html`
                    <div class="type-block">
                      <div class="type-row">
                        <span class="reorder">
                          <sp-action-button
                            quiet
                            size="s"
                            label=${`Move "${type}" up`}
                            ?disabled=${i === 0}
                            @click=${() => store.reorderTicketType(i, -1)}
                          >
                            <sp-icon-chevron-up slot="icon"></sp-icon-chevron-up>
                          </sp-action-button>
                          <sp-action-button
                            quiet
                            size="s"
                            label=${`Move "${type}" down`}
                            ?disabled=${i === types.length - 1}
                            @click=${() => store.reorderTicketType(i, 1)}
                          >
                            <sp-icon-chevron-down slot="icon"></sp-icon-chevron-down>
                          </sp-action-button>
                        </span>
                        <sp-textfield
                          size="s"
                          aria-label=${`Ticket type ${i + 1} name`}
                          .value=${type}
                          @change=${(e: Event) => this.handleTypeNameInput(i, e)}
                        ></sp-textfield>
                        <sp-action-button
                          quiet
                          size="s"
                          label=${`Remove "${type}"`}
                          ?disabled=${types.length <= 1}
                          @click=${() => store.removeTicketType(i)}
                        >
                          <sp-icon-delete slot="icon"></sp-icon-delete>
                        </sp-action-button>
                      </div>

                      ${fields.length === 0
                        ? html`<p class="empty-fields">No custom fields for this type yet.</p>`
                        : html`
                            <div class="fields-list">
                              ${repeat(
                                fields,
                                (f) => f.id,
                                (f) => html`
                                  <div class="field-row">
                                    <sp-textfield
                                      size="s"
                                      aria-label=${`Field label for ${f.label}`}
                                      .value=${f.label}
                                      @change=${(e: Event) => this.handleFieldLabelInput(type, f.id, e)}
                                    ></sp-textfield>
                                    <sp-picker
                                      size="s"
                                      aria-label=${`Field type for ${f.label}`}
                                      value=${f.fieldType}
                                      @change=${(e: Event) => this.handleFieldTypeChange(type, f.id, e)}
                                    >
                                      ${FIELD_TYPES.map(
                                        (ft) => html`<sp-menu-item value=${ft}>${ft}</sp-menu-item>`
                                      )}
                                    </sp-picker>
                                    ${f.fieldType === "select"
                                      ? html`
                                          <sp-textfield
                                            class="options-field"
                                            size="s"
                                            placeholder="Comma-separated options"
                                            aria-label=${`Options for ${f.label}`}
                                            .value=${f.options.join(", ")}
                                            @change=${(e: Event) =>
                                              this.handleFieldOptionsInput(type, f.id, e)}
                                          ></sp-textfield>
                                        `
                                      : ""}
                                    <sp-action-button
                                      quiet
                                      size="s"
                                      label=${`Remove field "${f.label}"`}
                                      @click=${() => store.removeTicketField(type, f.id)}
                                    >
                                      <sp-icon-delete slot="icon"></sp-icon-delete>
                                    </sp-action-button>
                                  </div>
                                `
                              )}
                            </div>
                          `}
                      <sp-button
                        class="add-field-row"
                        size="s"
                        variant="secondary"
                        treatment="outline"
                        @click=${() => store.addTicketField(type, "New field", "text")}
                      >
                        <sp-icon-add slot="icon"></sp-icon-add>
                        Add field
                      </sp-button>
                    </div>
                  `;
                }
              )}
              <sp-button
                class="add-row"
                size="s"
                variant="secondary"
                treatment="outline"
                @click=${() => store.addTicketType("New type")}
              >
                <sp-icon-add slot="icon"></sp-icon-add>
                Add ticket type
              </sp-button>
            </form>
            <sp-button slot="button" variant="accent" @click=${this.close}>Done</sp-button>
          </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "manage-ticket-types-dialog": ManageTicketTypesDialog;
  }
}
