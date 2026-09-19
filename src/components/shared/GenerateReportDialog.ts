import { html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-close.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-download.js";
import { StoreConnectedElement } from "./StoreConnectedElement.js";
import { store } from "../../store/store.js";
import {
  REPORT_PERIOD_TYPE_LABELS,
  getReportPeriodOptions,
  type ReportPeriodOption,
  type ReportPeriodType,
} from "../../utils/reportPeriods.js";
import { generateReportPdf } from "../../utils/generateReport.js";
import { generateReportPptx } from "../../utils/generateReportPptx.js";

const PERIOD_TYPES: ReportPeriodType[] = ["monthly", "quarterly", "halfYearly", "yearly"];
type ReportFormat = "pdf" | "pptx";

/**
 * Centered modal for generating a one-click PDF review report for a chosen
 * period (monthly/quarterly/half-yearly/yearly), with optional highlights.
 * Controlled from outside via the `open` boolean property (same pattern as
 * MeetingsPanel / EditProfileDialog).
 */
@customElement("generate-report-dialog")
export class GenerateReportDialog extends StoreConnectedElement {
  @property({ type: Boolean, reflect: true })
  open = false;

  @state()
  private periodType: ReportPeriodType = "monthly";

  @state()
  private periodOptions: ReportPeriodOption[] = getReportPeriodOptions(this.periodType);

  @state()
  private selectedPeriodValue = this.periodOptions[0]?.value ?? "";

  @state()
  private achievements = "";

  @state()
  private format: ReportFormat = "pdf";

  @state()
  private generating = false;

  static override styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 400;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      box-sizing: border-box;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.15s ease;
    }

    :host([open]) {
      pointer-events: auto;
      opacity: 1;
    }

    .backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 42, 28, 0.4);
    }

    .card {
      position: relative;
      width: 100%;
      max-width: 460px;
      max-height: 85vh;
      overflow-y: auto;
      background: var(--dd-card, #fff);
      border-radius: 20px;
      padding: 28px 24px 20px;
      box-sizing: border-box;
      box-shadow: 0 30px 60px rgba(0, 0, 0, 0.3);
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 6px;
    }

    h2 {
      margin: 0;
      font-size: 18px;
    }

    .subtitle {
      margin: 0 0 18px;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 16px;
    }

    sp-picker,
    sp-textfield {
      width: 100%;
      box-sizing: border-box;
    }

    .period-row {
      display: flex;
      gap: 10px;
    }

    .period-row > .field {
      flex: 1;
      min-width: 0;
    }

    .hint {
      margin: 0;
      font-size: 11.5px;
      color: var(--dd-text-muted);
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 8px;
    }
  `;

  private close(): void {
    this.dispatchEvent(new CustomEvent("close-panel", { bubbles: true, composed: true }));
  }

  private handleBackdropClick(): void {
    this.close();
  }

  private handlePeriodTypeChange(e: Event): void {
    const value = (e.target as HTMLElement & { value: string }).value as ReportPeriodType;
    this.periodType = value;
    this.periodOptions = getReportPeriodOptions(value);
    this.selectedPeriodValue = this.periodOptions[0]?.value ?? "";
  }

  private handlePeriodChange(e: Event): void {
    this.selectedPeriodValue = (e.target as HTMLElement & { value: string }).value;
  }

  private handleFormatChange(event: Event): void {
    const group = event.target as HTMLElement & { selected: string[] };
    const value = group.selected?.[0] as ReportFormat | undefined;
    if (value) this.format = value;
  }

  private handleGenerate(): void {
    const period = this.periodOptions.find((p) => p.value === this.selectedPeriodValue);
    if (!period) return;
    this.generating = true;
    const reportOptions = {
      period,
      periodType: this.periodType,
      periodTypeLabel: REPORT_PERIOD_TYPE_LABELS[this.periodType],
      achievements: this.achievements,
    };
    // Defer slightly so the "Generating…" state paints before the export build begins.
    window.setTimeout(async () => {
      try {
        if (this.format === "pptx") {
          await generateReportPptx(reportOptions);
          store.toast(`Slide deck generated for ${period.label}.`, "positive");
        } else {
          await generateReportPdf(reportOptions);
          store.toast(`Report generated for ${period.label}.`, "positive");
        }
        this.close();
      } catch {
        store.toast("Couldn't generate the report. Please try again.", "negative");
      } finally {
        this.generating = false;
      }
    }, 30);
  }

  override render() {
    return html`
      <div class="backdrop" @click=${this.handleBackdropClick}></div>
      <div class="card" role="dialog" aria-modal="true" aria-label="Generate review report">
        <div class="card-header">
          <h2>Generate review report</h2>
          <sp-action-button quiet size="s" label="Close" @click=${this.close}>
            <sp-icon-close slot="icon"></sp-icon-close>
          </sp-action-button>
        </div>
        <p class="subtitle">
          Create a summary of your projects, delivery, and reviews to share with your manager
          or leadership.
        </p>

        <div class="field">
          <sp-field-label for="report-format">Format</sp-field-label>
          <sp-action-group
            id="report-format"
            label="Report format"
            selects="single"
            @change=${this.handleFormatChange}
          >
            <sp-action-button value="pdf" ?selected=${this.format === "pdf"}>PDF</sp-action-button>
            <sp-action-button value="pptx" ?selected=${this.format === "pptx"}>
              PPT (editable)
            </sp-action-button>
          </sp-action-group>
          <p class="hint">
            ${this.format === "pptx"
              ? "A short, chart-first slide deck you can edit before presenting."
              : "A polished document with KPI highlights, charts, and project rows."}
          </p>
        </div>

        <div class="period-row">
          <div class="field">
            <sp-field-label for="report-period-type">Cadence</sp-field-label>
            <sp-picker
              id="report-period-type"
              .value=${this.periodType}
              @change=${this.handlePeriodTypeChange}
            >
              ${PERIOD_TYPES.map(
                (type) => html`<sp-menu-item value=${type}>${REPORT_PERIOD_TYPE_LABELS[type]}</sp-menu-item>`
              )}
            </sp-picker>
          </div>

          <div class="field">
            <sp-field-label for="report-period">Period</sp-field-label>
            <sp-picker
              id="report-period"
              .value=${this.selectedPeriodValue}
              @change=${this.handlePeriodChange}
            >
              ${this.periodOptions.map(
                (p) => html`<sp-menu-item value=${p.value}>${p.label}</sp-menu-item>`
              )}
            </sp-picker>
          </div>
        </div>

        <div class="field">
          <sp-field-label for="report-achievements">Key achievements (optional)</sp-field-label>
          <sp-textfield
            id="report-achievements"
            multiline
            grows
            placeholder="One highlight per line, e.g. Shipped Aurora checkout redesign, ahead of schedule"
            .value=${this.achievements}
            @input=${(e: Event) => (this.achievements = (e.target as HTMLTextAreaElement).value)}
          ></sp-textfield>
          <p class="hint">Each line becomes a bullet point in the report.</p>
        </div>

        <div class="actions">
          <sp-button variant="secondary" quiet @click=${this.close}>Cancel</sp-button>
          <sp-button
            variant="accent"
            ?pending=${this.generating}
            ?disabled=${!this.selectedPeriodValue}
            @click=${this.handleGenerate}
          >
            <sp-icon-download slot="icon"></sp-icon-download>
            Generate ${this.format === "pptx" ? "PPT" : "PDF"}
          </sp-button>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "generate-report-dialog": GenerateReportDialog;
  }
}
