import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import { store } from "../../store/store.js";
import type { ResourceType } from "../../types.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const RESOURCE_TYPES: ResourceType[] = ["PRD", "Document", "Link", "File", "Other"];

/** Dialog + trigger button for saving a workspace-wide PRD, document, link, or file. */
@customElement("add-resource-dialog")
export class AddResourceDialog extends LitElement {
  @property({ type: Boolean, attribute: "hide-trigger", reflect: true })
  hideTrigger = false;

  @state()
  private resourceTitle = "";

  @state()
  private resourceType: ResourceType = "PRD";

  @state()
  private url = "";

  @state()
  private projectId = "";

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
      gap: 16px;
      width: 300px;
      max-width: 100%;
      box-sizing: border-box;
    }

    @media (min-width: 560px) {
      form {
        width: 400px;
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
    sp-picker {
      width: 100%;
      box-sizing: border-box;
    }
  `;

  private get valid(): boolean {
    return this.resourceTitle.trim().length > 0 && this.url.trim().length > 0;
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  /** Opens the dialog programmatically (e.g. from an empty-state call-to-action). */
  openDialog(): void {
    if (this.trigger) this.trigger.open = "click";
  }

  private reset(): void {
    this.resourceTitle = "";
    this.resourceType = "PRD";
    this.url = "";
    this.projectId = "";
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid) return;
    store.addResource({
      title: this.resourceTitle.trim(),
      type: this.resourceType,
      url: this.url.trim(),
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
          Add resource
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
          <sp-dialog dismissable size="m">
            <h2 slot="heading">Add a resource</h2>
            <form @submit=${this.handleSubmit}>
              <sp-field-label for="resource-title" required>Title</sp-field-label>
              <sp-textfield
                id="resource-title"
                placeholder="e.g. Aurora Wallet – PRD"
                .value=${this.resourceTitle}
                @input=${(e: Event) => (this.resourceTitle = (e.target as HTMLInputElement).value)}
              ></sp-textfield>

              <div class="row">
                <div>
                  <sp-field-label for="resource-type">Type</sp-field-label>
                  <sp-picker
                    id="resource-type"
                    label="Type"
                    value=${this.resourceType}
                    @change=${(e: Event) =>
                      (this.resourceType = (e.target as HTMLSelectElement).value as ResourceType)}
                  >
                    ${RESOURCE_TYPES.map((t) => html`<sp-menu-item value=${t}>${t}</sp-menu-item>`)}
                  </sp-picker>
                </div>
                <div>
                  <sp-field-label for="resource-project">Project (optional)</sp-field-label>
                  <sp-picker
                    id="resource-project"
                    label="Project"
                    placeholder="None"
                    value=${this.projectId}
                    @change=${(e: Event) => (this.projectId = (e.target as HTMLSelectElement).value)}
                  >
                    ${repeat(
                      projects,
                      (p) => p.id,
                      (p) => html`<sp-menu-item value=${p.id}>${p.name}</sp-menu-item>`
                    )}
                  </sp-picker>
                </div>
              </div>

              <sp-field-label for="resource-url" required>Link or file URL</sp-field-label>
              <sp-textfield
                id="resource-url"
                placeholder="https://…"
                .value=${this.url}
                @input=${(e: Event) => (this.url = (e.target as HTMLInputElement).value)}
              ></sp-textfield>
            </form>
            <sp-button slot="button" variant="secondary" treatment="outline" @click=${this.close}>
              Cancel
            </sp-button>
            <sp-button slot="button" variant="accent" ?disabled=${!this.valid} @click=${this.handleSubmit}>
              Add resource
            </sp-button>
          </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-resource-dialog": AddResourceDialog;
  }
}
