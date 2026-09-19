import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import { store } from "../../store/store.js";
import type { BacklogCategory } from "../../types.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const CATEGORIES: BacklogCategory[] = ["Design debt", "Research", "Idea", "Future work"];

/** Dialog + trigger button for adding a backlog item. */
@customElement("add-backlog-dialog")
export class AddBacklogDialog extends LitElement {
  /** Hides the built-in trigger button while keeping it functional, so an external
   *  element (e.g. an empty-state CTA) can call `openDialog()` instead. */
  @property({ type: Boolean, attribute: "hide-trigger", reflect: true })
  hideTrigger = false;

  @state()
  private title = "";

  @state()
  private category: BacklogCategory = "Idea";

  @state()
  private projectId = "";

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
      padding: 2px 3px;
      box-sizing: border-box;
    }

    @media (min-width: 560px) {
      form {
        width: 400px;
      }
    }

    sp-textfield,
    sp-picker {
      width: 100%;
      box-sizing: border-box;
    }

    :host([hide-trigger]) sp-button[slot="trigger"] {
      position: absolute;
      visibility: hidden;
      pointer-events: none;
    }
  `;

  private get valid(): boolean {
    return this.title.trim().length > 0;
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  /** Opens the dialog programmatically (e.g. from an empty-state call-to-action elsewhere). */
  openDialog(): void {
    if (this.trigger) this.trigger.open = "click";
  }

  private reset(): void {
    this.title = "";
    this.category = "Idea";
    this.projectId = "";
    this.notes = "";
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid) return;
    store.addBacklogItem({
      title: this.title.trim(),
      category: this.category,
      projectId: this.projectId || null,
      notes: this.notes.trim(),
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
          Add to backlog
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
        <sp-dialog dismissable size="m">
          <h2 slot="heading">Add backlog item</h2>
          <form @submit=${this.handleSubmit}>
            <sp-field-label for="bl-title" required>Title</sp-field-label>
            <sp-textfield
              id="bl-title"
              placeholder="e.g. Research competitor onboarding flows"
              .value=${this.title}
              @input=${(e: Event) => (this.title = (e.target as HTMLInputElement).value)}
            ></sp-textfield>

            <sp-field-label for="bl-category">Category</sp-field-label>
            <sp-picker
              id="bl-category"
              label="Category"
              value=${this.category}
              @change=${(e: Event) =>
                (this.category = (e.target as HTMLSelectElement).value as BacklogCategory)}
            >
              ${repeat(
                CATEGORIES,
                (c) => c,
                (c) => html`<sp-menu-item value=${c}>${c}</sp-menu-item>`
              )}
            </sp-picker>

            <sp-field-label for="bl-project">Related project</sp-field-label>
            <sp-picker
              id="bl-project"
              label="Related project"
              placeholder="None"
              value=${this.projectId}
              @change=${(e: Event) => (this.projectId = (e.target as HTMLSelectElement).value)}
            >
              <sp-menu-item value="">None</sp-menu-item>
              ${repeat(
                projects,
                (p) => p.id,
                (p) => html`<sp-menu-item value=${p.id}>${p.name}</sp-menu-item>`
              )}
            </sp-picker>

            <sp-field-label for="bl-notes">Notes</sp-field-label>
            <sp-textfield
              id="bl-notes"
              multiline
              grows
              placeholder="Any context worth capturing"
              .value=${this.notes}
              @input=${(e: Event) => (this.notes = (e.target as HTMLInputElement).value)}
            ></sp-textfield>
          </form>
          <sp-button
            slot="button"
            variant="secondary"
            treatment="outline"
            @click=${this.close}
          >
            Cancel
          </sp-button>
          <sp-button
            slot="button"
            variant="accent"
            ?disabled=${!this.valid}
            @click=${this.handleSubmit}
          >
            Add item
          </sp-button>
        </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-backlog-dialog": AddBacklogDialog;
  }
}
