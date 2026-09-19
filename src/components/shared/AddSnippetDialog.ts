import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import { store } from "../../store/store.js";
import type { Snippet } from "../../types.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const NEW_CATEGORY_VALUE = "__new__";

/** Dialog + trigger button for adding or editing a reusable text snippet. */
@customElement("add-snippet-dialog")
export class AddSnippetDialog extends LitElement {
  @property({ type: Boolean, attribute: "hide-trigger", reflect: true })
  hideTrigger = false;

  @state()
  private editingId: string | null = null;

  @state()
  private label = "";

  @state()
  private content = "";

  @state()
  private category = store.data.snippetCategories[0] ?? "";

  @state()
  private showNewCategoryInput = false;

  @state()
  private newCategoryName = "";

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

    sp-textfield,
    sp-picker {
      width: 100%;
      box-sizing: border-box;
    }

    .new-category-row {
      display: flex;
      gap: 8px;
      align-items: flex-end;
    }

    .new-category-row sp-textfield {
      flex: 1;
    }
  `;

  private get valid(): boolean {
    return (
      this.label.trim().length > 0 &&
      this.content.trim().length > 0 &&
      this.category.trim().length > 0 &&
      !this.showNewCategoryInput
    );
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  private reset(): void {
    this.editingId = null;
    this.label = "";
    this.content = "";
    this.category = store.data.snippetCategories[0] ?? "";
    this.showNewCategoryInput = false;
    this.newCategoryName = "";
  }

  /** Opens the dialog to create a new snippet. */
  openDialog(): void {
    this.reset();
    if (this.trigger) this.trigger.open = "click";
  }

  /** Opens the dialog pre-filled to edit an existing snippet. */
  openForEdit(snippet: Snippet): void {
    this.editingId = snippet.id;
    this.label = snippet.label;
    this.content = snippet.content;
    this.category = snippet.category || store.data.snippetCategories[0] || "";
    this.showNewCategoryInput = false;
    this.newCategoryName = "";
    if (this.trigger) this.trigger.open = "click";
  }

  private handleCategoryChange(e: Event): void {
    const value = (e.target as HTMLSelectElement).value;
    if (value === NEW_CATEGORY_VALUE) {
      this.showNewCategoryInput = true;
      this.newCategoryName = "";
    } else {
      this.category = value;
    }
  }

  private confirmNewCategory(): void {
    const name = store.addSnippetCategory(this.newCategoryName);
    if (name) this.category = name;
    this.showNewCategoryInput = false;
    this.newCategoryName = "";
  }

  private cancelNewCategory(): void {
    this.showNewCategoryInput = false;
    this.newCategoryName = "";
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid) return;
    if (this.editingId) {
      store.updateSnippet(this.editingId, {
        label: this.label.trim(),
        content: this.content.trim(),
        category: this.category,
      });
    } else {
      store.addSnippet({ label: this.label.trim(), content: this.content.trim(), category: this.category });
    }
    this.reset();
    this.close();
  }

  override render() {
    const isEditing = !!this.editingId;
    const categories = store.data.snippetCategories;
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" variant="secondary" treatment="outline">
          <sp-icon-add slot="icon"></sp-icon-add>
          Add snippet
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
          <sp-dialog dismissable size="m">
            <h2 slot="heading">${isEditing ? "Edit snippet" : "Add a snippet"}</h2>
            <form @submit=${this.handleSubmit}>
              <sp-field-label for="snip-label" required>Label</sp-field-label>
              <sp-textfield
                id="snip-label"
                placeholder="e.g. Sync recap opener"
                .value=${this.label}
                @input=${(e: Event) => (this.label = (e.target as HTMLInputElement).value)}
              ></sp-textfield>

              <sp-field-label for="snip-category" required>Category</sp-field-label>
              <sp-picker
                id="snip-category"
                label="Category"
                value=${this.category}
                @change=${this.handleCategoryChange}
              >
                ${categories.map((c) => html`<sp-menu-item value=${c}>${c}</sp-menu-item>`)}
                <sp-menu-divider></sp-menu-divider>
                <sp-menu-item value=${NEW_CATEGORY_VALUE}>New category…</sp-menu-item>
              </sp-picker>
              ${this.showNewCategoryInput
                ? html`
                    <div class="new-category-row">
                      <sp-textfield
                        placeholder="New category name"
                        .value=${this.newCategoryName}
                        @input=${(e: Event) => (this.newCategoryName = (e.target as HTMLInputElement).value)}
                        @keydown=${(e: KeyboardEvent) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            this.confirmNewCategory();
                          }
                        }}
                      ></sp-textfield>
                      <sp-button
                        variant="secondary"
                        treatment="outline"
                        ?disabled=${!this.newCategoryName.trim()}
                        @click=${this.confirmNewCategory}
                      >
                        Add
                      </sp-button>
                      <sp-button variant="secondary" treatment="outline" @click=${this.cancelNewCategory}>
                        Cancel
                      </sp-button>
                    </div>
                  `
                : ""}

              <sp-field-label for="snip-content" required>Text</sp-field-label>
              <sp-textfield
                id="snip-content"
                multiline
                grows
                placeholder="The text you want to copy and paste repeatedly…"
                .value=${this.content}
                @input=${(e: Event) => (this.content = (e.target as HTMLInputElement).value)}
              ></sp-textfield>
            </form>
            <sp-button slot="button" variant="secondary" treatment="outline" @click=${this.close}>
              Cancel
            </sp-button>
            <sp-button slot="button" variant="accent" ?disabled=${!this.valid} @click=${this.handleSubmit}>
              ${isEditing ? "Save changes" : "Add snippet"}
            </sp-button>
          </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-snippet-dialog": AddSnippetDialog;
  }
}

