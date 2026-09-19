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

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

/**
 * Dialog for defining the project stages ("phases") this workspace tracks.
 * Phases are fully user-configurable (name, order, and the progress % a
 * project jumps to when set to that phase) so the app isn't locked to a
 * design-specific workflow.
 */
@customElement("manage-phases-dialog")
export class ManagePhasesDialog extends StoreConnectedElement {
  /** Hides the built-in trigger button while keeping it functional, so an external
   *  element can call `openDialog()` instead. */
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
      gap: 8px;
      width: 320px;
      max-width: 100%;
    }

    @media (min-width: 560px) {
      form {
        width: 420px;
      }
    }

    .hint {
      margin: 0 0 4px;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .row sp-textfield {
      flex: 1;
      min-width: 0;
    }

    .row sp-number-field {
      width: 92px;
      flex-shrink: 0;
    }

    .reorder {
      display: flex;
      flex-direction: column;
    }

    .add-row {
      margin-top: 4px;
    }
  `;

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  /** Opens the dialog programmatically (e.g. from an external settings button). */
  openDialog(): void {
    if (this.trigger) this.trigger.open = "click";
  }

  private handleNameInput(index: number, event: Event): void {
    store.renamePhase(index, (event.target as HTMLInputElement).value);
  }

  private handleProgressInput(index: number, event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const value = raw.trim() === "" ? null : Number(raw);
    store.updatePhaseProgress(index, value === null || Number.isNaN(value) ? null : value);
  }

  private handleAddPhase(): void {
    store.addPhase("New phase");
  }

  override render() {
    const phases = store.data.phases;
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" variant="secondary" treatment="outline">
          <sp-icon-settings slot="icon"></sp-icon-settings>
          Manage phases
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
          <sp-dialog dismissable size="m">
            <h2 slot="heading">Manage phases</h2>
            <form @submit=${(e: Event) => e.preventDefault()}>
              <p class="hint">
                Define the stages projects move through. Set a progress % to have a
                project's progress bar jump to that value when it's set to this phase, or
                leave it blank for stages (like "Launched") that shouldn't change progress.
              </p>
              ${repeat(
                phases,
                (p, i) => `${i}-${p.name}`,
                (p, i) => html`
                  <div class="row">
                    <span class="reorder">
                      <sp-action-button
                        quiet
                        size="s"
                        label=${`Move "${p.name}" up`}
                        ?disabled=${i === 0}
                        @click=${() => store.reorderPhase(i, -1)}
                      >
                        <sp-icon-chevron-up slot="icon"></sp-icon-chevron-up>
                      </sp-action-button>
                      <sp-action-button
                        quiet
                        size="s"
                        label=${`Move "${p.name}" down`}
                        ?disabled=${i === phases.length - 1}
                        @click=${() => store.reorderPhase(i, 1)}
                      >
                        <sp-icon-chevron-down slot="icon"></sp-icon-chevron-down>
                      </sp-action-button>
                    </span>
                    <sp-textfield
                      size="s"
                      aria-label=${`Phase ${i + 1} name`}
                      .value=${p.name}
                      @change=${(e: Event) => this.handleNameInput(i, e)}
                    ></sp-textfield>
                    <sp-number-field
                      size="s"
                      aria-label=${`Phase ${i + 1} progress percent`}
                      placeholder="—"
                      min="0"
                      max="100"
                      .value=${p.progress ?? undefined}
                      @change=${(e: Event) => this.handleProgressInput(i, e)}
                    ></sp-number-field>
                    <sp-action-button
                      quiet
                      size="s"
                      label=${`Remove "${p.name}"`}
                      ?disabled=${phases.length <= 1}
                      @click=${() => store.removePhase(i)}
                    >
                      <sp-icon-delete slot="icon"></sp-icon-delete>
                    </sp-action-button>
                  </div>
                `
              )}
              <sp-button
                class="add-row"
                size="s"
                variant="secondary"
                treatment="outline"
                @click=${this.handleAddPhase}
              >
                <sp-icon-add slot="icon"></sp-icon-add>
                Add phase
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
    "manage-phases-dialog": ManagePhasesDialog;
  }
}
