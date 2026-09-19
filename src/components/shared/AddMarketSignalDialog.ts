import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import { store } from "../../store/store.js";
import type { MarketSignal, MarketSignalCategory } from "../../types.js";
import "./DatePicker.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const CATEGORIES: MarketSignalCategory[] = ["Competitor", "Market", "Product Gap", "Industry"];

/** Dialog + trigger button for adding or editing a Competitor intel market signal. */
@customElement("add-market-signal-dialog")
export class AddMarketSignalDialog extends LitElement {
  @property({ type: Boolean, attribute: "hide-trigger", reflect: true })
  hideTrigger = false;

  @state()
  private editingId: string | null = null;

  @state()
  private headline = "";

  @state()
  private category: MarketSignalCategory = "Competitor";

  @state()
  private summary = "";

  @state()
  private sourceLink = "";

  @state()
  private date = new Date().toISOString().slice(0, 10);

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
    sp-picker,
    date-picker {
      width: 100%;
      box-sizing: border-box;
    }
  `;

  private get valid(): boolean {
    return this.headline.trim().length > 0 && this.summary.trim().length > 0 && this.date.trim().length > 0;
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  private reset(): void {
    this.editingId = null;
    this.headline = "";
    this.category = "Competitor";
    this.summary = "";
    this.sourceLink = "";
    this.date = new Date().toISOString().slice(0, 10);
  }

  /** Opens the dialog to add a new market signal. */
  openDialog(): void {
    this.reset();
    if (this.trigger) this.trigger.open = "click";
  }

  /** Opens the dialog pre-filled to edit an existing market signal. */
  openForEdit(signal: MarketSignal): void {
    this.editingId = signal.id;
    this.headline = signal.headline;
    this.category = signal.category;
    this.summary = signal.summary;
    this.sourceLink = signal.sourceLink;
    this.date = signal.date;
    if (this.trigger) this.trigger.open = "click";
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid) return;
    const payload = {
      headline: this.headline.trim(),
      category: this.category,
      summary: this.summary.trim(),
      sourceLink: this.sourceLink.trim(),
      date: this.date,
    };
    if (this.editingId) {
      store.updateMarketSignal(this.editingId, payload);
    } else {
      store.addMarketSignal(payload);
    }
    this.reset();
    this.close();
  }

  override render() {
    const isEditing = !!this.editingId;
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" variant="secondary" treatment="outline">
          <sp-icon-add slot="icon"></sp-icon-add>
          Add signal
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
          <sp-dialog dismissable size="m">
            <h2 slot="heading">${isEditing ? "Edit signal" : "Add a market signal"}</h2>
            <form @submit=${this.handleSubmit}>
              <sp-field-label for="sig-headline" required>Headline</sp-field-label>
              <sp-textfield
                id="sig-headline"
                placeholder="e.g. Figma ships first-party AI prototyping mode"
                .value=${this.headline}
                @input=${(e: Event) => (this.headline = (e.target as HTMLInputElement).value)}
              ></sp-textfield>

              <sp-field-label for="sig-category" required>Category</sp-field-label>
              <sp-picker
                id="sig-category"
                label="Category"
                value=${this.category}
                @change=${(e: Event) => (this.category = (e.target as HTMLSelectElement).value as MarketSignalCategory)}
              >
                ${CATEGORIES.map((c) => html`<sp-menu-item value=${c}>${c}</sp-menu-item>`)}
              </sp-picker>

              <sp-field-label for="sig-summary" required>Summary</sp-field-label>
              <sp-textfield
                id="sig-summary"
                multiline
                grows
                placeholder="A brief description of what happened and why it matters…"
                .value=${this.summary}
                @input=${(e: Event) => (this.summary = (e.target as HTMLInputElement).value)}
              ></sp-textfield>

              <sp-field-label for="sig-source">Source link</sp-field-label>
              <sp-textfield
                id="sig-source"
                type="url"
                placeholder="https://…"
                .value=${this.sourceLink}
                @input=${(e: Event) => (this.sourceLink = (e.target as HTMLInputElement).value)}
              ></sp-textfield>

              <sp-field-label for="sig-date" required>Date</sp-field-label>
              <date-picker
                field-id="sig-date"
                label="Date"
                .value=${this.date}
                @change=${(e: CustomEvent<{ value: string }>) => (this.date = e.detail.value)}
              ></date-picker>
            </form>
            <sp-button slot="button" variant="secondary" treatment="outline" @click=${this.close}>
              Cancel
            </sp-button>
            <sp-button slot="button" variant="accent" ?disabled=${!this.valid} @click=${this.handleSubmit}>
              ${isEditing ? "Save changes" : "Add signal"}
            </sp-button>
          </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-market-signal-dialog": AddMarketSignalDialog;
  }
}
