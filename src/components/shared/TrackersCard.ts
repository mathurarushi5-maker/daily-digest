import { html, css } from "lit";
import { customElement, query } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-more.js";
import { StoreConnectedElement } from "./StoreConnectedElement.js";
import { store, TRACKER_LABELS } from "../../store/store.js";
import type { TrackerId } from "../../types.js";
import { brandIcon } from "./BrandIcons.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const ALL_TRACKERS: TrackerId[] = [
  "figma",
  "jira",
  "slack",
  "notion",
  "github",
  "trello",
  "miro",
  "googleDrive",
];

/** Dashboard card showing connected tool integrations with a manage dialog. */
@customElement("trackers-card")
export class TrackersCard extends StoreConnectedElement {
  @query("overlay-trigger")
  private trigger?: OverlayTriggerLike;

  static override styles = css`
    :host {
      display: flex;
      flex-direction: column;
      justify-content: center;
      height: 100%;
      box-sizing: border-box;
    }

    .header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }

    h2 {
      margin: 0 0 2px;
      font-size: 16px;
    }

    .hint {
      margin: 0;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .stack {
      display: flex;
      align-items: center;
      margin-top: 16px;
    }

    .badge {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: #fff;
      border: 2px solid var(--dd-card, #fff);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 6px;
      box-sizing: border-box;
      margin-left: -10px;
    }

    .badge:first-child {
      margin-left: 0;
    }

    .empty {
      margin: 16px 0 0;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 280px;
    }

    .tracker-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 4px;
      border-radius: 10px;
      cursor: pointer;
    }

    .tracker-row:hover {
      background: var(--dd-bg);
    }

    .tracker-icon {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #fff;
      border: 1px solid var(--dd-border);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      box-sizing: border-box;
      flex-shrink: 0;
    }

    .tracker-name {
      flex: 1;
      font-size: 14px;
    }
  `;

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  override render() {
    const connected = store.data.connectedTrackers;

    return html`
      <div class="header">
        <div>
          <h2>Trackers connected</h2>
          <p class="hint">
            ${connected.length === 0
              ? "No active connections"
              : `${connected.length} active connection${connected.length === 1 ? "" : "s"}`}
          </p>
        </div>
        <overlay-trigger type="modal" receives-focus="auto">
          <sp-action-button slot="trigger" quiet size="s" label="Manage trackers">
            <sp-icon-more slot="icon"></sp-icon-more>
          </sp-action-button>
          <sp-dialog-base slot="click-content" underlay dismissable>
            <sp-dialog dismissable size="s">
              <h2 slot="heading">Manage trackers</h2>
              <form>
                ${repeat(
                  ALL_TRACKERS,
                  (id) => id,
                  (id) => html`
                    <div class="tracker-row">
                      <sp-checkbox
                        ?checked=${connected.includes(id)}
                        @change=${() => store.toggleTracker(id)}
                        aria-label=${`Toggle ${TRACKER_LABELS[id]} connection`}
                      ></sp-checkbox>
                      <span class="tracker-icon">${brandIcon(id)}</span>
                      <span class="tracker-name">${TRACKER_LABELS[id]}</span>
                    </div>
                  `
                )}
              </form>
              <sp-button slot="button" variant="accent" @click=${this.close}>Done</sp-button>
            </sp-dialog>
          </sp-dialog-base>
        </overlay-trigger>
      </div>

      ${connected.length === 0
        ? html`<p class="empty">Connect Figma, Jira, Slack and more from the manage menu.</p>`
        : html`
            <div class="stack">
              ${repeat(
                connected,
                (id) => id,
                (id) => html`<span class="badge" title=${TRACKER_LABELS[id]}>${brandIcon(id)}</span>`
              )}
            </div>
          `}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "trackers-card": TrackersCard;
  }
}
