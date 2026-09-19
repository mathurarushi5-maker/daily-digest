import { LitElement } from "lit";
import { store } from "../../store/store.js";

/**
 * Base class that re-renders whenever the shared store emits a `change` event.
 * Extend this for any view that reads from `store.data`.
 */
export class StoreConnectedElement extends LitElement {
  private handleStoreChange = () => this.requestUpdate();

  override connectedCallback(): void {
    super.connectedCallback();
    store.addEventListener("change", this.handleStoreChange);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    store.removeEventListener("change", this.handleStoreChange);
  }
}
