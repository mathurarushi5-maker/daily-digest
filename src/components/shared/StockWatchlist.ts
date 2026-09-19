import { LitElement, html, css } from "lit";
import { customElement, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-key.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-refresh.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-close.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-info.js";
import { store } from "../../store/store.js";
import { getFinnhubKey, setFinnhubKey, clearFinnhubKey, fetchQuote, type StockQuote } from "../../utils/finnhub.js";

/** Live stock-price watchlist for the Competitor intel page, backed by the
 *  Finnhub quote API. Requires a user-supplied API key (kept in its own
 *  localStorage entry, not the main data blob); shows a setup banner until
 *  one is configured. */
@customElement("stock-watchlist")
export class StockWatchlist extends LitElement {
  @state()
  private apiKey = getFinnhubKey();

  @state()
  private keyInput = "";

  @state()
  private editingKey = false;

  @state()
  private quotes: Record<string, StockQuote> = {};

  @state()
  private errors: Record<string, string> = {};

  @state()
  private loading = false;

  @state()
  private newSymbol = "";

  static override styles = css`
    :host {
      display: block;
      margin-bottom: 20px;
    }

    .setup-notice {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      background: #dde7fb;
      color: #2d539e;
      border-radius: 20px;
      padding: 14px 18px;
      margin-bottom: 12px;
    }

    .setup-notice-text {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      line-height: 1.4;
    }

    .setup-notice-text sp-icon-info {
      flex-shrink: 0;
      color: currentColor;
    }

    .setup-notice sp-button {
      flex-shrink: 0;
    }

    .key-form {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
      margin-top: 8px;
      background: var(--dd-card);
      border-radius: 16px;
      padding: 12px 14px;
    }

    .key-form sp-textfield {
      width: 260px;
      max-width: 100%;
    }

    .panel {
      background: var(--dd-card);
      border-radius: 20px;
      padding: 16px 18px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    .header h3 {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--dd-text-muted);
    }

    .header-actions {
      display: flex;
      gap: 4px;
      align-items: center;
    }

    .row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .quote-card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 2px;
      background: var(--dd-page-bg, rgba(255, 255, 255, 0.6));
      border-radius: 14px;
      padding: 10px 14px;
      min-width: 110px;
    }

    .quote-symbol {
      font-size: 12px;
      font-weight: 700;
      color: var(--dd-text-muted);
    }

    .quote-price {
      font-size: 18px;
      font-weight: 700;
    }

    .quote-change {
      font-size: 12px;
      font-weight: 600;
    }

    .quote-change.up {
      color: var(--spectrum-semantic-positive-color-default, #2d9d78);
    }

    .quote-change.down {
      color: var(--spectrum-semantic-negative-color-default, #d7373f);
    }

    .quote-error {
      font-size: 11px;
      color: var(--dd-text-muted);
    }

    .remove-symbol {
      position: absolute;
      top: 2px;
      right: 2px;
    }

    .add-symbol-row {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .add-symbol-row sp-textfield {
      width: 100px;
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.apiKey) void this.refreshAll();
  }

  private async refreshAll(): Promise<void> {
    if (!this.apiKey) return;
    this.loading = true;
    const nextQuotes: Record<string, StockQuote> = {};
    const nextErrors: Record<string, string> = {};
    await Promise.all(
      store.data.watchlistSymbols.map(async (symbol) => {
        try {
          nextQuotes[symbol] = await fetchQuote(symbol, this.apiKey);
        } catch (err) {
          nextErrors[symbol] = err instanceof Error ? err.message : "Failed to load quote.";
        }
      })
    );
    this.quotes = nextQuotes;
    this.errors = nextErrors;
    this.loading = false;
  }

  private saveKey(): void {
    const trimmed = this.keyInput.trim();
    if (!trimmed) return;
    setFinnhubKey(trimmed);
    this.apiKey = trimmed;
    this.keyInput = "";
    this.editingKey = false;
    store.toast("Connected Finnhub API key", "positive");
    void this.refreshAll();
  }

  private disconnectKey(): void {
    clearFinnhubKey();
    this.apiKey = "";
    this.quotes = {};
    this.errors = {};
    store.toast("Disconnected Finnhub API key", "notice");
  }

  private addSymbol(): void {
    const symbol = this.newSymbol.trim();
    if (!symbol) return;
    store.addWatchlistSymbol(symbol);
    this.newSymbol = "";
    void this.refreshAll();
  }

  private removeSymbol(symbol: string): void {
    store.removeWatchlistSymbol(symbol);
    const rest: Record<string, StockQuote> = {};
    for (const [key, value] of Object.entries(this.quotes)) {
      if (key !== symbol) rest[key] = value;
    }
    this.quotes = rest;
  }

  private renderSetupBanner() {
    return html`
      <div class="setup-notice">
        <div class="setup-notice-text">
          <sp-icon-info></sp-icon-info>
          <span>Connect a Finnhub API key to show live prices for your stock watchlist (Adobe, competitors, etc.).</span>
        </div>
        <sp-button variant="secondary" treatment="outline" size="s" @click=${() => (this.editingKey = true)}>
          <sp-icon-key slot="icon"></sp-icon-key>
          Add API key
        </sp-button>
      </div>
      ${this.editingKey
        ? html`
            <div class="key-form">
              <sp-textfield
                type="password"
                placeholder="Finnhub API key"
                aria-label="Finnhub API key"
                .value=${this.keyInput}
                @input=${(e: Event) => (this.keyInput = (e.target as HTMLInputElement).value)}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === "Enter") this.saveKey();
                }}
              ></sp-textfield>
              <sp-button variant="accent" ?disabled=${!this.keyInput.trim()} @click=${this.saveKey}>
                Save
              </sp-button>
              <sp-button variant="secondary" treatment="outline" @click=${() => (this.editingKey = false)}>
                Cancel
              </sp-button>
            </div>
            <p style="font-size: 11px; color: var(--dd-text-muted); margin: 8px 0 0;">
              Get a free key at
              <a href="https://finnhub.io/register" target="_blank" rel="noopener noreferrer">finnhub.io/register</a>.
              Stored only in this browser.
            </p>
          `
        : ""}
    `;
  }

  private renderQuote(symbol: string) {
    const quote = this.quotes[symbol];
    const error = this.errors[symbol];
    const up = quote ? quote.change >= 0 : true;
    return html`
      <div class="quote-card">
        <sp-action-button
          class="remove-symbol"
          quiet
          size="s"
          label=${`Remove ${symbol} from watchlist`}
          @click=${() => this.removeSymbol(symbol)}
        >
          <sp-icon-close slot="icon"></sp-icon-close>
        </sp-action-button>
        <span class="quote-symbol">${symbol}</span>
        ${quote
          ? html`
              <span class="quote-price">$${quote.price.toFixed(2)}</span>
              <span class="quote-change ${up ? "up" : "down"}">
                ${up ? "+" : ""}${quote.change.toFixed(2)} (${up ? "+" : ""}${quote.percentChange.toFixed(2)}%)
              </span>
            `
          : error
            ? html`<span class="quote-error">${error}</span>`
            : html`<span class="quote-error">Loading…</span>`}
      </div>
    `;
  }

  override render() {
    if (!this.apiKey) return this.renderSetupBanner();

    return html`
      <div class="panel">
        <div class="header">
          <h3>Stock watchlist</h3>
          <div class="header-actions">
            <sp-action-button
              quiet
              size="s"
              label="Refresh quotes"
              ?disabled=${this.loading}
              @click=${() => this.refreshAll()}
            >
              <sp-icon-refresh slot="icon"></sp-icon-refresh>
            </sp-action-button>
            <sp-action-button quiet size="s" label="Disconnect Finnhub API key" @click=${this.disconnectKey}>
              <sp-icon-key slot="icon"></sp-icon-key>
            </sp-action-button>
          </div>
        </div>
        <div class="row">
          ${store.data.watchlistSymbols.map((s) => this.renderQuote(s))}
          <div class="add-symbol-row">
            <sp-textfield
              placeholder="Symbol"
              aria-label="Add ticker symbol"
              .value=${this.newSymbol}
              @input=${(e: Event) => (this.newSymbol = (e.target as HTMLInputElement).value.toUpperCase())}
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === "Enter") this.addSymbol();
              }}
            ></sp-textfield>
            <sp-action-button quiet size="s" label="Add symbol" ?disabled=${!this.newSymbol.trim()} @click=${this.addSymbol}>
              <sp-icon-add slot="icon"></sp-icon-add>
            </sp-action-button>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "stock-watchlist": StockWatchlist;
  }
}
