import { LitElement, html, css } from "lit";
import { customElement, query, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import "./DatePicker.js";
import { store } from "../../store/store.js";
import type { LinkType } from "../../types.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

interface DraftLink {
  type: LinkType;
  url: string;
}

const LINK_TYPES: LinkType[] = ["Jira ticket", "PRD", "Wiki", "Other"];

/** Dialog + trigger button for creating a new design project. */
@customElement("add-project-dialog")
export class AddProjectDialog extends LitElement {
  @state()
  private name = "";

  @state()
  private description = "";

  @state()
  private designLead = "";

  @state()
  private dueDate = "";

  @state()
  private links: DraftLink[] = [];

  @query("overlay-trigger")
  private trigger?: OverlayTriggerLike;

  static override styles = css`
    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      width: 100%;
      box-sizing: border-box;
    }

    sp-textfield {
      width: 100%;
      box-sizing: border-box;
    }

    .link-row {
      display: flex;
      gap: 8px;
      align-items: center;
      width: 100%;
    }

    .link-row sp-picker {
      width: 140px;
      flex-shrink: 0;
    }

    .link-row sp-textfield {
      flex: 1;
      width: auto;
    }

    .add-link-button {
      align-self: flex-start;
    }
  `;

  private get valid(): boolean {
    return this.name.trim().length > 0 && this.designLead.trim().length > 0;
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  private reset(): void {
    this.name = "";
    this.description = "";
    this.designLead = "";
    this.dueDate = "";
    this.links = [];
  }

  private addLinkRow(): void {
    this.links = [...this.links, { type: "Jira ticket", url: "" }];
  }

  private updateLinkType(index: number, type: LinkType): void {
    this.links = this.links.map((link, i) => (i === index ? { ...link, type } : link));
  }

  private updateLinkUrl(index: number, url: string): void {
    this.links = this.links.map((link, i) => (i === index ? { ...link, url } : link));
  }

  private removeLinkRow(index: number): void {
    this.links = this.links.filter((_, i) => i !== index);
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid) return;
    store.addProject({
      name: this.name.trim(),
      description: this.description.trim() || "No description yet.",
      designLead: this.designLead.trim(),
      dueDate: this.dueDate || new Date().toISOString().slice(0, 10),
      links: this.links.filter((link) => link.url.trim()),
    });
    this.reset();
    this.close();
  }

  override render() {
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" variant="accent">
          <sp-icon-add slot="icon"></sp-icon-add>
          New project
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
        <sp-dialog dismissable size="m">
          <h2 slot="heading">Create new project</h2>
          <form @submit=${this.handleSubmit}>
            <sp-field-label for="proj-name" required>Project name</sp-field-label>
            <sp-textfield
              id="proj-name"
              placeholder="e.g. Beacon settings redesign"
              .value=${this.name}
              @input=${(e: Event) => (this.name = (e.target as HTMLInputElement).value)}
            ></sp-textfield>

            <sp-field-label for="proj-desc">Description</sp-field-label>
            <sp-textfield
              id="proj-desc"
              multiline
              grows
              placeholder="What is this project about?"
              .value=${this.description}
              @input=${(e: Event) =>
                (this.description = (e.target as HTMLInputElement).value)}
            ></sp-textfield>

            <sp-field-label for="proj-lead" required>Design lead</sp-field-label>
            <sp-textfield
              id="proj-lead"
              placeholder="e.g. Priya Nair"
              .value=${this.designLead}
              @input=${(e: Event) =>
                (this.designLead = (e.target as HTMLInputElement).value)}
            ></sp-textfield>

            <sp-field-label for="proj-due">Due date</sp-field-label>
            <date-picker
              field-id="proj-due"
              label="Due date"
              .value=${this.dueDate}
              @change=${(e: CustomEvent<{ value: string }>) => (this.dueDate = e.detail.value)}
            ></date-picker>

            <sp-field-label>Jira ticket / PRD / Wiki links</sp-field-label>
            ${this.links.map(
              (link, index) => html`
                <div class="link-row">
                  <sp-picker
                    size="m"
                    value=${link.type}
                    @change=${(e: Event) =>
                      this.updateLinkType(index, (e.target as HTMLElement & { value: LinkType }).value)}
                  >
                    ${LINK_TYPES.map((t) => html`<sp-menu-item value=${t}>${t}</sp-menu-item>`)}
                  </sp-picker>
                  <sp-textfield
                    placeholder="https://…"
                    aria-label=${`${link.type} link URL`}
                    .value=${link.url}
                    @input=${(e: Event) =>
                      this.updateLinkUrl(index, (e.target as HTMLInputElement).value)}
                  ></sp-textfield>
                  <sp-action-button
                    quiet
                    size="m"
                    label="Remove link"
                    @click=${() => this.removeLinkRow(index)}
                  >
                    <sp-icon-delete slot="icon"></sp-icon-delete>
                  </sp-action-button>
                </div>
              `
            )}
            <sp-button
              class="add-link-button"
              size="s"
              variant="secondary"
              treatment="outline"
              @click=${this.addLinkRow}
            >
              <sp-icon-add slot="icon"></sp-icon-add>
              Add link
            </sp-button>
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
            Create project
          </sp-button>
        </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-project-dialog": AddProjectDialog;
  }
}

