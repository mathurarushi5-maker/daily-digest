import { html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-edit.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-link.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { marketSignalCategorySubtleStyle } from "../utils/format.js";
import "./shared/StockWatchlist.js";
import "./shared/AddMarketSignalDialog.js";
import type { AddMarketSignalDialog } from "./shared/AddMarketSignalDialog.js";
import type { MarketSignal, MarketSignalCategory } from "../types.js";

type CategoryFilter = "All" | MarketSignalCategory;

const CATEGORIES: CategoryFilter[] = ["All", "Competitor", "Market", "Product Gap", "Industry"];

/** Competitor intel: a manually-curated stream of market signals (competitor
 *  moves, industry news, market data, product gaps) plus a live stock
 *  watchlist, so observations don't get lost in bookmarks or Slack threads. */
@customElement("competitor-intel-view")
export class CompetitorIntelView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

  @state()
  private categoryFilter: CategoryFilter = "All";

  @query("add-market-signal-dialog")
  private dialogEl?: AddMarketSignalDialog;

  static override styles = css`
    :host {
      display: block;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      gap: 12px;
      flex-wrap: wrap;
    }

    .header h1 {
      margin: 0 0 4px;
      font-size: 22px;
    }

    .header p {
      margin: 0;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .filters {
      margin-bottom: 16px;
      flex-wrap: wrap;
    }

    .list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .signal-card {
      background: var(--dd-card);
      border-radius: 16px;
      padding: 16px 18px;
    }

    .signal-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    }

    .signal-headline {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin: 0 0 6px;
      font-size: 15px;
      font-weight: 700;
    }

    .signal-summary {
      margin: 0 0 10px;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .signal-meta {
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
      font-size: 12px;
      color: var(--dd-text-muted);
    }

    .signal-meta sp-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .signal-actions {
      display: flex;
      gap: 2px;
      flex-shrink: 0;
    }

    .empty {
      font-size: 13px;
      color: var(--dd-text-muted);
      padding: 24px 0;
      text-align: center;
      background: var(--dd-card);
      border-radius: 20px;
    }
  `;

  private matchesQuery(signal: MarketSignal): boolean {
    if (this.categoryFilter !== "All" && signal.category !== this.categoryFilter) return false;
    if (!this.searchQuery.trim()) return true;
    const q = this.searchQuery.trim().toLowerCase();
    return (
      signal.headline.toLowerCase().includes(q) ||
      signal.summary.toLowerCase().includes(q) ||
      signal.category.toLowerCase().includes(q)
    );
  }

  private handleFilterChange(event: Event): void {
    const group = event.target as HTMLElement & { selected: string[] };
    const value = group.selected?.[0] as CategoryFilter | undefined;
    if (value) this.categoryFilter = value;
  }

  private editSignal(signal: MarketSignal): void {
    this.dialogEl?.openForEdit(signal);
  }

  private renderSignal(signal: MarketSignal) {
    return html`
      <div class="signal-card">
        <div class="signal-top">
          <p class="signal-headline">
            ${signal.headline}
            <sp-badge size="s" variant="neutral" style=${marketSignalCategorySubtleStyle(signal.category)}>${signal.category}</sp-badge>
          </p>
          <div class="signal-actions">
            <sp-action-button quiet size="s" label=${`Edit ${signal.headline}`} @click=${() => this.editSignal(signal)}>
              <sp-icon-edit slot="icon"></sp-icon-edit>
            </sp-action-button>
            <sp-action-button
              quiet
              size="s"
              label=${`Delete ${signal.headline}`}
              @click=${() => store.removeMarketSignal(signal.id)}
            >
              <sp-icon-delete slot="icon"></sp-icon-delete>
            </sp-action-button>
          </div>
        </div>
        <p class="signal-summary">${signal.summary}</p>
        <div class="signal-meta">
          <span>${signal.date}</span>
          ${signal.sourceLink
            ? html`
                <sp-link href=${signal.sourceLink} target="_blank" rel="noopener noreferrer">
                  <sp-icon-link></sp-icon-link>
                  Source
                </sp-link>
              `
            : ""}
        </div>
      </div>
    `;
  }

  override render() {
    const signals = store.data.marketSignals.filter((s) => this.matchesQuery(s));

    return html`
      <div class="header">
        <div>
          <h1>Market watch</h1>
          <p>Analyst reports, competitor moves, and market signals you're tracking.</p>
        </div>
        <add-market-signal-dialog></add-market-signal-dialog>
      </div>

      <stock-watchlist></stock-watchlist>

      <sp-action-group
        class="filters"
        label="Filter by category"
        compact
        selects="single"
        size="s"
        @change=${this.handleFilterChange}
      >
        ${CATEGORIES.map(
          (c) => html`<sp-action-button size="s" value=${c} ?selected=${this.categoryFilter === c}>${c}</sp-action-button>`
        )}
      </sp-action-group>

      ${signals.length === 0
        ? html`<p class="empty">No signals yet. Add one above to start tracking your competitive landscape.</p>`
        : html`
            <div class="list">
              ${repeat(
                signals,
                (s) => s.id,
                (s) => this.renderSignal(s)
              )}
            </div>
          `}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "competitor-intel-view": CompetitorIntelView;
  }
}
