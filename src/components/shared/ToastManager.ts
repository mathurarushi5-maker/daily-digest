import { LitElement, html, css } from "lit";
import { customElement, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import { store, type ToastDetail } from "../../store/store.js";
import { toastSubtleStyle } from "../../utils/format.js";

interface ToastEntry extends ToastDetail {
  id: string;
}

/**
 * Renders confirmation toasts whenever the store emits a `toast` event.
 * Mounted once near the app root.
 */
@customElement("toast-manager")
export class ToastManager extends LitElement {
  @state()
  private toasts: ToastEntry[] = [];

  static override styles = css`
    :host {
      position: fixed;
      inset-block-end: 24px;
      inset-inline-end: 24px;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 8px;
      pointer-events: none;
    }

    sp-toast {
      pointer-events: auto;
    }
  `;

  private handleToast = (event: Event) => {
    const detail = (event as CustomEvent<ToastDetail>).detail;
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.toasts = [...this.toasts, { ...detail, id }];
    setTimeout(() => this.dismiss(id), 4000);
  };

  override connectedCallback(): void {
    super.connectedCallback();
    store.addEventListener("toast", this.handleToast);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    store.removeEventListener("toast", this.handleToast);
  }

  private dismiss(id: string): void {
    this.toasts = this.toasts.filter((t) => t.id !== id);
  }

  override render() {
    return html`
      ${repeat(
        this.toasts,
        (t) => t.id,
        (t) => html`
          <sp-toast
            open
            variant=${t.variant}
            style=${toastSubtleStyle(t.variant)}
            @close=${() => this.dismiss(t.id)}
          >
            ${t.message}
          </sp-toast>
        `
      )}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "toast-manager": ToastManager;
  }
}
